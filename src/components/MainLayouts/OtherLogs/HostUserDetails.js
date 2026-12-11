import React, { useEffect, useState } from 'react'
import { Modal, Tag, Card, Row, Col, Empty, Typography, Divider, Tabs } from 'antd'
import { GET_HOST_USERS } from '../../../config/events_functions'
import { Spinner } from '../../../Vendor/Spinner'
import { useSelector } from 'react-redux'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faClock, faPlane, faMobileAlt, faInfoCircle, faRoute } from '@fortawesome/free-solid-svg-icons'

const HostUserDetails = ({ macAddress, onClose }) => {
    const [userDetails, setUserDetails] = useState([])
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('all')
    const DateRange = useSelector((state) => state.filter.DateRange)
    const dataFilters = useSelector((state) => state.filter.FilteredItems)

    useEffect(() => {
        if (macAddress) {
            setLoading(true)
            const body = {
                "user_mac": macAddress,
                "filter": {
                    "startDate": DateRange?.startDate,
                    "endDate": DateRange?.endDate,
                }
            }

            if (dataFilters && dataFilters?.selectedDeviceId) {
                body.filter.host_id = dataFilters?.selectedDeviceId
            }

            GET_HOST_USERS(body).then(res => {
                if (res?.status === 200) {
                    setUserDetails(res?.data?.data || [])
                }
                setLoading(false)
            }).catch(err => {
                console.error(err)
                setLoading(false)
            })
        } else {
            setUserDetails([])
        }
    }, [macAddress])

    const getSummary = () => {
        const counts = { total: 0, play: 0, click: 0, view_all: 0, others: 0, breakdown: {} };
        userDetails.forEach(record => {
            counts.total++;
            const event = record.event?.toLowerCase();
            const subject = record.subject?.toLowerCase() || 'general';

            if (event === 'play') counts.play++;
            else if (event === 'click') counts.click++;
            else if (event === 'view all') counts.view_all++;
            else counts.others++;

            const key = `${subject} ${event}`;
            counts.breakdown[key] = (counts.breakdown[key] || 0) + 1;
        });
        return counts;
    };

    const summary = getSummary();

    const filteredDetails = userDetails.filter(record => {
        if (activeTab === 'all') return true;
        const subject = record.subject?.toLowerCase();
        if (activeTab === 'other') {
            return !['movie', 'tvshow', 'music', 'games'].includes(subject);
        }
        return subject === activeTab;
    });

    const tabItems = [
        { key: 'all', label: 'All Activities' },
        { key: 'movie', label: 'Movies' },
        { key: 'tvshow', label: 'TV Shows' },
        { key: 'music', label: 'Music' },
        { key: 'games', label: 'Games' },
        { key: 'other', label: 'Other' },
    ];

    return (
        <Modal
            title={<span style={{ fontWeight: '700', fontSize: '18px', color: '#2d3436' }}>Detailed User Journey Activity : {macAddress}</span>}
            open={!!macAddress}
            onCancel={onClose}
            footer={null}
            width={1000}
            centered
        >
            <div style={{ minHeight: '400px', padding: '10px' }}>
                {loading ? (
                    <div className="d-flex justify-content-center align-items-center" style={{ height: '400px' }}>
                        <Spinner />
                    </div>
                ) : (
                    <>
                        {userDetails.length === 0 ? (
                            <Empty description={<span>No activity records found for <strong>{macAddress}</strong></span>} />
                        ) : (
                            <div className="journey-content">
                                {/* Summary Section */}
                                <div className="p-3 mb-2" style={{ background: '#f8f9fa', borderRadius: '12px', border: '1px solid #edf2f7' }}>
                                    <div className="row mb-3 text-center">
                                        <div className="col-3">
                                            <div style={{ color: '#636e72', fontSize: '11px', fontWeight: 'bold' }}>TOTAL</div>
                                            <div className="h4 mb-0 font-weight-bold" style={{ color: '#2d3436' }}>{summary.total}</div>
                                        </div>
                                        <div className="col-3 border-left">
                                            <div style={{ color: 'green', fontSize: '11px', fontWeight: 'bold' }}>PLAY</div>
                                            <div className="h4 mb-0 font-weight-bold" style={{ color: '#2d3436' }}>{summary.play}</div>
                                        </div>
                                        <div className="col-3 border-left">
                                            <div style={{ color: '#d97706', fontSize: '11px', fontWeight: 'bold' }}>CLICK</div>
                                            <div className="h4 mb-0 font-weight-bold" style={{ color: '#2d3436' }}>{summary.click}</div>
                                        </div>
                                        <div className="col-3 border-left">
                                            <div style={{ color: '#007bff', fontSize: '11px', fontWeight: 'bold' }}>VIEW ALL</div>
                                            <div className="h4 mb-0 font-weight-bold" style={{ color: '#2d3436' }}>{summary.view_all}</div>
                                        </div>
                                    </div>
                                    <Divider style={{ margin: '12px 0' }} />
                                    <div className="d-flex flex-wrap" style={{ gap: '8px' }}>
                                        {Object.entries(summary.breakdown).map(([label, count]) => (
                                            <Tag key={label} style={{ borderRadius: '6px', border: '1px solid #edf2f7', background: '#fff' }}>
                                                <span style={{ textTransform: 'capitalize' }}>{label}</span> : <strong>{count}</strong>
                                            </Tag>
                                        ))}
                                    </div>
                                </div>

                                <div className="mt-2 mb-1">
                                    <Tabs
                                        activeKey={activeTab}
                                        onChange={setActiveTab}
                                        items={tabItems}
                                        size="middle"
                                        className="custom-tabs"

                                    />
                                </div>

                                <div className="journey-list mt-0" style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                                    {filteredDetails.length === 0 ? (
                                        <Empty className="py-5" description={<span>No activities for <strong>{activeTab}</strong> section</span>} />
                                    ) : (
                                        filteredDetails.map((record, index) => (
                                            <Card
                                                key={record.id || index}
                                                size="small"
                                                className="mb-3"
                                                style={{
                                                    borderRadius: '12px',
                                                    border: '1px solid #edf2f7',
                                                    boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
                                                }}
                                            >
                                                <Row gutter={[16, 16]} align="middle">
                                                    <Col md={18} sm={24}>
                                                        <div className="d-flex align-items-center mb-2 flex-wrap">
                                                            <Tag color="geekblue" style={{ borderRadius: '4px', border: 'none', fontWeight: '600' }}>
                                                                {record.subject?.toUpperCase() || 'GENERAL'}
                                                            </Tag>
                                                            <h6 className="mb-0 ml-2 font-weight-bold" style={{ color: '#2d3436', fontSize: '15px' }}>
                                                                {record.name || 'Name N/A'}
                                                            </h6>
                                                            <Tag
                                                                className="ml-2"
                                                                color={
                                                                    record.event?.toLowerCase() === 'play' ? 'green' :
                                                                        record.event?.toLowerCase() === 'click' ? 'gold' :
                                                                            record.event?.toLowerCase() === 'view all' ? 'blue' : 'default'
                                                                }
                                                                style={{ borderRadius: '4px', fontWeight: '500' }}
                                                            >
                                                                Event: <b>{record.event?.toUpperCase() || 'N/A'}</b>
                                                            </Tag>
                                                            <span className="ml-2 py-0 px-2 bg-light text-muted" style={{ fontSize: '11px', borderRadius: '4px' }}>
                                                                ID: {record.contentId || record.id || 'N/A'}
                                                            </span>
                                                        </div>

                                                        <div className="text-muted mb-2 px-1" style={{ fontSize: '13px', fontStyle: record.description ? 'normal' : 'italic' }}>
                                                            <FontAwesomeIcon icon={faInfoCircle} className="mr-2 text-primary" style={{ opacity: 0.7 }} />
                                                            {record.description || 'No description provided'}
                                                        </div>

                                                        <div className="d-flex flex-wrap mt-2 p-2 bg-white" style={{ gap: '15px', fontSize: '12px', borderRadius: '8px', border: '1px solid #f7fafc' }}>
                                                            <div className="d-flex align-items-center">
                                                                <FontAwesomeIcon icon={faClock} className="mr-2 text-primary" />
                                                                <span>{record.created_at ? new Date(record.created_at).toLocaleString() : '-'}</span>
                                                            </div>
                                                            <div className="d-flex align-items-center border-left pl-3" style={{ borderColor: '#e2e8f0' }}>
                                                                <FontAwesomeIcon icon={faRoute} className="mr-2 text-success" />
                                                                <span>{record.source || '?'} → {record.destination || '?'}</span>
                                                            </div>
                                                            {record.flight_no && (
                                                                <div className="d-flex align-items-center border-left pl-3" style={{ borderColor: '#e2e8f0' }}>
                                                                    <FontAwesomeIcon icon={faPlane} className="mr-2 text-info" />
                                                                    <span>Flight: {record.flight_no}</span>
                                                                </div>
                                                            )}
                                                            {record.device_type && (
                                                                <div className="d-flex align-items-center border-left pl-3" style={{ borderColor: '#e2e8f0' }}>
                                                                    <FontAwesomeIcon icon={faMobileAlt} className="mr-2 text-warning" />
                                                                    <span>{record.device_type}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </Col>
                                                    <Col md={6} sm={24} className="text-md-right text-sm-left mt-sm-2 mt-md-0">
                                                        {record.duration && record?.event == "play" && (
                                                            <div className="mb-2">
                                                                <Tag color="volcano" style={{ fontWeight: '700', borderRadius: '4px', border: 'none' }}>
                                                                    Duration: {record.duration}
                                                                </Tag>
                                                            </div>
                                                        )}
                                                        <div className="mt-1">
                                                            <small className="text-muted d-block" style={{ letterSpacing: '0.5px' }}>
                                                                Host: <strong>{record.host_id}</strong>
                                                            </small>
                                                            <Typography.Text type="secondary" style={{ fontSize: '10px' }} copyable={{ text: record.user_mac }}>
                                                                U-Mac: {record.user_mac?.substring(0, 15)}...
                                                            </Typography.Text>
                                                        </div>
                                                    </Col>
                                                </Row>
                                            </Card>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </Modal>
    )
}

export default HostUserDetails