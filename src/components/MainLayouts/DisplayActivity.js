import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { GET_HOST_DISPLAYLOGS } from '../../config/events_functions';
import { Datatablefile } from '../../Vendor/Datatablefile';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { convertTimeZone } from '../../helper';

// Register chart components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

export const Display_activity = () => {
  const [crewData, setcrewData] = useState([]);
  const [batteryGraphData, setBatteryGraphData] = useState([]);
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);

  const DateRange = useSelector((state) => state.filter.DateRange);
  const dataFilters = useSelector((state) => state.filter.FilteredItems);
  const loginTypeval = useSelector((state) => state.AuthSlice.loginType);
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails);
  const SelectedTimeZone = useSelector((state) => state.filter.SelectedTimeZone);

  const tabledata = {
    type: 'BatteryLogs',
    heading: `
      <b>Total : </b>${PaginationTotalCount}
    `,
    tableData: crewData,
    spinnerVisible: false,
    titles: ['ID', 'Device Id','Flight no', 'Source','Destination','Runtime','Battery 1 %','Battery 1 Serial Number' ,'Battery 1 Cycle Count','Battery 2 %','Battery 2 Serial Number' ,'Battery 2 Cycle Count', 'Battery-1 Run time to empty', 'Battery-2 Run time to empty', 'Updated At', 'Sync Type', 'Host On&Off Time'],
    dataIndexes: ['id', 'host_id','flight_no', 'source','destination', 'runtime', 'battery1_percentage','battery1SerialNo' ,'battery1CycleCount','battery2_percentage', 'battery2SerialNo', 'battery2CycleCount', 'remaining1_capacity', 'remaining2_capacity', 'host_entry_time', 'sync_type', 'hostOnOffTime'],
    hiddenDataIndexes: ['id', 'host_onOffTime'],
    paginationDetails: PaginationTotalCount,
  };

  const LoadContent = (pagenum = { current: 1, pageSize: 20 }) => {
    const body = {
      pageNo: pagenum?.current,
      pageSize: pagenum?.pageSize,
      filter: {
        startDate: DateRange?.startDate,
        endDate: DateRange?.endDate,
      }
    };

    if (loginTypeval === 'partner') {
      body.filter.partnerId = partnerdetails?.partnerid;
    }

    if (dataFilters?.selectedDeviceId) {
      body.filter.host_id = dataFilters?.selectedDeviceId;
    }

    tabledata.spinnerVisible = true;

    GET_HOST_DISPLAYLOGS(body)
      .then((resp) => {
        if (resp?.status === 200) {
          const rawData = resp?.data?.data || [];
          const parsed = rawData.map((item, index) => {
            let hostInfo = {};
            let battery1 = {};
            let battery2 = {};

            try {
              hostInfo = item?.host_info || {};
              battery1 = item?.battery1_info || '{}';
              battery2 = item?.battery2_info || '{}';
            } catch (e) {
              console.warn('Invalid JSON in host_info/battery info');
            }

            return {
              id: item.id,
              host_id: item.host_id,
              flight_no: item.flight_no,
              source: item.source,
              destination: item.destination,
              wifiReady: hostInfo?.wifiReady || "NA",
              runtime: hostInfo?.runtime,
              connected_users: hostInfo?.connected_users,
              hostOnOffTime: convertTimeZone(item?.host_onOffTime, 'UTC'),
              battery1_percentage: battery1?.RelativeStateOfCharge
                ? `${battery1.RelativeStateOfCharge}%`
                : '0',
              battery2_percentage: battery2?.RelativeStateOfCharge
                ? `${battery2.RelativeStateOfCharge}%`
                : '0',
              battery1SerialNo: battery1?.SerialNumber,
              battery1CycleCount: battery1?.CycleCount,
              battery2SerialNo: battery2?.SerialNumber,
              battery2CycleCount: battery2?.CycleCount,
              remaining1_capacity: battery1?.RunTimeToEmpty && `${battery1?.RunTimeToEmpty} Min` || '-',
              remaining2_capacity: battery2?.RunTimeToEmpty && `${battery2?.RunTimeToEmpty} Min` || '-',
              battery1temperature: battery1?.Temperature && `${battery1?.Temperature?.replace(' °C', '')}°C` || '-',
              battery2temperature: battery2?.Temperature && `${battery2?.Temperature?.replace(' °C', '')}°C` || '-',
              host_entry_time: convertTimeZone(item?.host_entry_time, SelectedTimeZone),
              sync_type: item?.sync_type,
            };
          });
          setcrewData(parsed);

          const graphPoints = parsed.map(item => ({
            time: new Date(item.host_entry_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            battery1: Number(item.battery1_percentage),
            battery2: Number(item.battery2_percentage),
          })).reverse();

          setBatteryGraphData(graphPoints);
          setPaginationTotalCount(resp?.data?.totaldata);
          tabledata.spinnerVisible = false;
        }
      })
      .catch((err) => console.log("Data not found Msg :", err));
  };

  useEffect(() => {
    LoadContent();
  }, [DateRange, dataFilters]);

  useEffect(() => {
    if (Object.keys(Pagination).length) {
      LoadContent(Pagination);
    }
  }, [Pagination]);

  const paginationObj = (data) => {
    setPagination(data);
  };

  const chartData = {
    labels: batteryGraphData.map((item) => item.time),
    datasets: [
      {
        label: 'Battery 1 %',
        data: batteryGraphData.map((item) => item.battery1),
        fill: false,
        borderColor: 'rgba(255, 99, 132, 1)', // Red
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: 'rgba(255, 99, 132, 1)',
      },
      {
        label: 'Battery 2 %',
        data: batteryGraphData.map((item) => item.battery2),
        fill: false,
        borderColor: 'rgba(54, 162, 235, 1)', // Blue
        tension: 0.3,
        pointRadius: 3,
        pointBackgroundColor: 'rgba(54, 162, 235, 1)',
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: { mode: 'index', intersect: false },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        title: {
          display: true,
          text: 'Battery %',
        },
      },
      x: {
        title: {
          display: true,
          text: 'Time',
        },
      },
    },
  };
  return (
    <>
      <Datatablefile data={tabledata} paginationCallback={paginationObj} />

      {/* <div className="content-wrapper">
        <section className="content dataTableContent">
          <div className="container-fluid">
            <div className="graphs-wrapper">
              <div className="graphs-dashboard">
                <div className="graph-box" style={{ height: "100%" }}>
                  <div style={{ marginTop: '2em' }} >
                    <h4 style={{ textAlign: 'center' }}>Battery % Over Time</h4>
                    <Line data={chartData} options={chartOptions} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div> */}


    </>
  );
};
