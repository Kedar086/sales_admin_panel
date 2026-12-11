import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Doughnut } from 'react-chartjs-2';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsisV, faFilm, faTv, faMusic, faGamepad, faBullhorn, faSpinner } from '@fortawesome/free-solid-svg-icons';
import { useSelector } from 'react-redux';
import { GET_TOP_CONTENT_ANALYTICS, GET_TOP_CONTENT } from '../../../config/events_functions';

ChartJS.register(ArcElement, Tooltip, Legend);

// Category Configuration with theme colors
const categoryConfig = {
  movies: {
    id: 'movies',
    apiKey: 'movies',
    name: 'Movies',
    shortName: 'Movies',
    color: '#0084ff',
    bgGlow: 'rgba(0, 132, 255, 0.15)',
    borderColor: '#0084ff',
    icon: faFilm,
  },
  tvshows: {
    id: 'tvshows',
    apiKey: 'tvshows',
    name: 'TV Shows',
    shortName: 'TV Shows',
    color: '#00d2b5',
    bgGlow: 'rgba(0, 210, 181, 0.15)',
    borderColor: '#00d2b5',
    icon: faTv,
  },
  music: {
    id: 'music',
    apiKey: 'music',
    name: 'Music Tracks',
    shortName: 'Music',
    color: '#ec4899',
    bgGlow: 'rgba(236, 72, 153, 0.15)',
    borderColor: '#ec4899',
    icon: faMusic,
  },
  games: {
    id: 'games',
    apiKey: 'games',
    name: 'Interactive Games',
    shortName: 'Games',
    color: '#f59e0b',
    bgGlow: 'rgba(245, 158, 11, 0.15)',
    borderColor: '#f59e0b',
    icon: faGamepad,
  },
  ads: {
    id: 'ads',
    apiKey: 'ads',
    name: 'Advertisements',
    shortName: 'Ads',
    color: '#ef4444',
    bgGlow: 'rgba(239, 68, 68, 0.15)',
    borderColor: '#ef4444',
    icon: faBullhorn,
  },
};

const formatDuration = (seconds) => {
  if (!seconds || isNaN(seconds)) return '-';
  const sec = Number(seconds);
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  if (hrs > 0) return `${hrs} hr ${mins} min`;
  return `${mins} min`;
};

export const MostWatchedContent = () => {
  const [selectedCategory, setSelectedCategory] = useState('movies');
  const [analyticsData, setAnalyticsData] = useState([]);      // from /panelData/topContentAnalytics
  const [topContentList, setTopContentList] = useState([]);    // from /panelData/topContent
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [loadingTopContent, setLoadingTopContent] = useState(true);

  const DateRange = useSelector((state) => state.filter.DateRange);
  const dataFilters = useSelector((state) => state.filter.FilteredItems);
  const loginTypeval = useSelector((state) => state.AuthSlice.loginType);
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails);

  // Helper to construct filter payload
  const buildFilter = useCallback(() => {
    const filter = {
      startDate: DateRange?.startDate,
      endDate: DateRange?.endDate,
    };
    if (dataFilters?.selectedDeviceId) {
      filter.host_id = dataFilters.selectedDeviceId;
    }
    if (loginTypeval === 'partner' && partnerdetails?.partnerid) {
      filter.partnerId = partnerdetails.partnerid;
    }
    return filter;
  }, [DateRange, dataFilters, loginTypeval, partnerdetails]);

  // API 1: /panelData/topContentAnalytics
  const fetchAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    try {
      const body = {
        category: Object.values(categoryConfig).map((c) => c.apiKey),
        pageno: 1,
        pagesize: 25,
        filter: buildFilter(),
      };
      const resp = await GET_TOP_CONTENT_ANALYTICS(body);
      if (resp?.status === 200 && resp?.data) {
        const items = Array.isArray(resp.data?.data)
          ? resp.data.data
          : Array.isArray(resp.data)
          ? resp.data
          : [];
        setAnalyticsData(items);
      } else {
        setAnalyticsData([]);
      }
    } catch (err) {
      console.error('Top Content Analytics error:', err);
      setAnalyticsData([]);
    } finally {
      setLoadingAnalytics(false);
    }
  }, [buildFilter]);

  // API 2: /panelData/topContent (called on active tab click & filter change)
  const fetchTopContent = useCallback(async (catKey) => {
    setLoadingTopContent(true);
    try {
      const targetApiKey = categoryConfig[catKey]?.apiKey || catKey;
      const body = {
        category: [targetApiKey],
        pageno: 1,
        pagesize: 10,
        filter: buildFilter(),
      };
      const resp = await GET_TOP_CONTENT(body);
      if (resp?.status === 200 && resp?.data) {
        const items = Array.isArray(resp.data?.data)
          ? resp.data.data
          : Array.isArray(resp.data)
          ? resp.data
          : [];
        setTopContentList(items);
      } else {
        setTopContentList([]);
      }
    } catch (err) {
      console.error('Top Content list error:', err);
      setTopContentList([]);
    } finally {
      setLoadingTopContent(false);
    }
  }, [buildFilter]);

  // Initial fetch and on filter/date range updates
  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Fetch top 10 content whenever active category or filters change
  useEffect(() => {
    fetchTopContent(selectedCategory);
  }, [selectedCategory, fetchTopContent]);

  const activeConf = categoryConfig[selectedCategory] || categoryConfig.movies;
  const catKeys = Object.keys(categoryConfig);

  // Helper to extract play count per category from API 1 data
  const getCategoryCount = useCallback(
    (catKey) => {
      if (!analyticsData || !Array.isArray(analyticsData)) return 0;
      const apiKey = categoryConfig[catKey]?.apiKey || catKey;
      const found = analyticsData.find(
        (item) => item?.category?.toLowerCase() === apiKey.toLowerCase()
      );
      return Number(found?.play_count ?? found?.total_played ?? 0);
    },
    [analyticsData]
  );

  const totalAllPlays = useMemo(() => {
    return catKeys.reduce((sum, key) => sum + getCategoryCount(key), 0);
  }, [catKeys, getCategoryCount]);

  const activeCount = getCategoryCount(selectedCategory);
  const activePercentage = totalAllPlays > 0 ? Math.round((activeCount / totalAllPlays) * 100) : 0;

  // Donut chart dataset built from API 1 play counts
  const hasData = totalAllPlays > 0;
  const chartCounts = hasData ? catKeys.map((k) => getCategoryCount(k)) : [1];
  const chartColors = hasData ? catKeys.map((k) => categoryConfig[k].color) : ['#334155'];

  const doughnutData = {
    labels: hasData ? catKeys.map((k) => categoryConfig[k].shortName) : ['No Data'],
    datasets: [
      {
        data: chartCounts,
        backgroundColor: chartColors,
        borderColor: '#131927',
        borderWidth: 3,
        hoverOffset: hasData ? 6 : 0,
      },
    ],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '74%',
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: '#334155',
        borderWidth: 1,
        callbacks: {
          label: (context) => {
            if (!hasData) return ' No data available';
            const value = context.raw || 0;
            const pct = totalAllPlays > 0 ? Math.round((value / totalAllPlays) * 100) : 0;
            return ` ${context.label}: ${value.toLocaleString()} plays (${pct}%)`;
          },
        },
      },
    },
  };

  // Build ranked top 10 list from API 2 data
  const topList = useMemo(() => {
    return (topContentList || []).slice(0, 10).map((item, idx) => {
      let dur = item.duration;
      if (!dur && item.duration_seconds) {
        dur = formatDuration(item.duration_seconds);
      }
      return {
        rank: idx + 1,
        title: (item.name || item.title || item.contentTitle || 'Unknown').toUpperCase(),
        clicks: item.click_count != null || item.clicks != null ? parseInt(item.click_count ?? item.clicks ?? 0, 10).toLocaleString() : null,
        plays: parseInt(item.play_count ?? item.played_count ?? item.total_played ?? 0, 10).toLocaleString(),
        duration: dur || '-',
      };
    });
  }, [topContentList]);

  const showClicks = useMemo(() => {
    return topList.some((item) => item.clicks !== null && item.clicks !== undefined);
  }, [topList]);

  const handleTabClick = (catKey) => {
    if (catKey === selectedCategory) return;
    setSelectedCategory(catKey);
  };

  return (
    <div className="most-watched-container my-4">
      {/* Top Banner Label */}
      <div className="d-flex align-items-center justify-content-between mb-3 px-1">
        <h6 className="text-uppercase font-weight-bold tracking-wider text-muted mb-0" style={{ fontSize: '12px', letterSpacing: '1px' }}>
          ANALYTICS HUB &bull; CONTENT DISTRIBUTION
        </h6>
      </div>

      {/* Main Dark UI Box */}
      <div className="dark-analytics-card">
        <div className="row g-0">
          {/* Left Column: Donut Chart + Interactive Category Bullets */}
          <div className="col-lg-6 col-12 p-4 border-right-dark">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="widget-header-title">
                Media Content Overview
              </h5>
              {totalAllPlays > 0 && (
                <span className="text-muted" style={{ fontSize: '12px', fontWeight: 600 }}>
                  Total: <strong className="text-white">{totalAllPlays.toLocaleString()}</strong> plays
                </span>
              )}
            </div>

            {/* Donut Chart with Centered Overlay */}
            <div className="chart-center-wrapper">
              <div style={{ width: '220px', height: '220px', position: 'relative' }}>
                {loadingAnalytics ? (
                  <div className="d-flex align-items-center justify-content-center" style={{ width: '220px', height: '220px' }}>
                    <FontAwesomeIcon icon={faSpinner} spin style={{ fontSize: '2rem', color: activeConf.color }} />
                  </div>
                ) : (
                  <Doughnut data={doughnutData} options={doughnutOptions} />
                )}

                {/* Center Percentage Display */}
                {!loadingAnalytics && (
                  <div className="doughnut-center-info">
                    <span className="center-percentage">{activePercentage}%</span>
                    <span className="center-label">{activeConf.shortName}</span>
                    {hasData && (
                      <span style={{ fontSize: '11px', color: '#64748b', marginTop: '2px', fontWeight: 600 }}>
                        {activeCount.toLocaleString()} plays
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Interactive Category Bullet / Pill Buttons */}
            <div className="category-pills-row mt-4">
              {catKeys.map((catKey) => {
                const cat = categoryConfig[catKey];
                const isActive = selectedCategory === catKey;
                const count = getCategoryCount(catKey);
                return (
                  <button
                    key={catKey}
                    type="button"
                    className={`category-pill-btn ${isActive ? 'active' : ''}`}
                    style={{
                      borderColor: isActive ? cat.color : 'rgba(255, 255, 255, 0.15)',
                      backgroundColor: isActive ? cat.bgGlow : 'rgba(255, 255, 255, 0.04)',
                      boxShadow: isActive ? `0 0 12px ${cat.color}40` : 'none',
                    }}
                    onClick={() => handleTabClick(catKey)}
                  >
                    <span className="pill-dot" style={{ backgroundColor: cat.color }}></span>
                    <span className="pill-text" style={{ color: isActive ? '#ffffff' : '#94a3b8' }}>
                      {cat.shortName}
                    </span>
                    {count > 0 && (
                      <span
                        className="badge badge-pill ml-1"
                        style={{
                          fontSize: '10px',
                          backgroundColor: isActive ? cat.color : 'rgba(255, 255, 255, 0.12)',
                          color: isActive ? '#0f172a' : '#94a3b8',
                          fontWeight: 700,
                        }}
                      >
                        {count.toLocaleString()}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Top 10 List */}
          <div className="col-lg-6 col-12 p-4">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center">
                <h5 className="widget-header-title mb-0">
                  TOP 10 {activeConf.name.toUpperCase()}
                </h5>
                <span
                  className="badge ml-2"
                  style={{
                    backgroundColor: activeConf.bgGlow,
                    color: activeConf.color,
                    border: `1px solid ${activeConf.borderColor}50`,
                    fontSize: '11px',
                    fontWeight: 700,
                  }}
                >
                  {activeConf.shortName}
                </span>
              </div>
              <FontAwesomeIcon icon={faEllipsisV} className="text-secondary cursor-pointer" />
            </div>

            {/* Top 10 Table */}
            <div className="top-10-table-wrapper">
              {loadingTopContent ? (
                <div className="d-flex align-items-center justify-content-center py-5">
                  <FontAwesomeIcon icon={faSpinner} spin style={{ fontSize: '1.5rem', color: activeConf.color }} />
                  <span className="ml-3 text-muted" style={{ fontSize: '13px' }}>
                    Loading top {activeConf.name}...
                  </span>
                </div>
              ) : topList.length === 0 ? (
                <div className="d-flex align-items-center justify-content-center py-5">
                  <span className="text-muted" style={{ fontSize: '13px' }}>
                    No data available for {activeConf.name} in the selected range.
                  </span>
                </div>
              ) : (
                <table className="table dark-top-table mb-0">
                  <thead>
                    <tr>
                      <th style={{ width: '45px' }}>#</th>
                      <th>Title</th>
                      <th className="text-right">Duration</th>
                      {showClicks && <th className="text-right">Total Clicks</th>}
                      <th className="text-right">Total Plays</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topList.map((item) => (
                      <tr key={item.rank} className="top-table-row">
                        {/* Rank Badge */}
                        <td className="align-middle">
                          <span className="rank-badge" style={{ backgroundColor: activeConf.color }}>
                            {item.rank}
                          </span>
                        </td>

                        {/* Title */}
                        <td className="align-middle title-cell" title={item.title}>
                          <span className="item-title-text">{item.title}</span>
                        </td>

                        {/* Duration */}
                        <td className="align-middle text-right">
                          <span className="item-type-text">{item.duration}</span>
                        </td>

                        {/* Total Clicks (if present in dataset) */}
                        {showClicks && (
                          <td className="align-middle text-right">
                            <span className="item-views-text">{item.clicks || 0}</span>
                          </td>
                        )}

                        {/* Total Plays */}
                        <td className="align-middle text-right">
                          <span className="item-views-text">{item.plays}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
