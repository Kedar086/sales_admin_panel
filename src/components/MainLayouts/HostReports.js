import React, { useEffect, useState } from 'react';
import { Table, Tag } from 'antd';
import { GET_HOSTLASTSYNC } from '../../config/events_functions';
import { useSelector } from 'react-redux';
import { convertTimeZone } from '../../helper';

export const HostReports = () => {
  const [rawData, setRawData] = useState({ totaldevice: [], details: {} });
  const [loading, setLoading] = useState(false);
  const SelectedTimeZone = useSelector((state) => state.filter.SelectedTimeZone)

  useEffect(() => {
    setLoading(true);
    GET_HOSTLASTSYNC({})
      .then(resp => {
        if (resp.status === 200) {
          setRawData(resp.data.data);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  // Build the table data: one row per deviceID
  const tableData = rawData?.totaldevice?.map(deviceID => {
    const info = rawData?.details[deviceID] || {};
    return {
      key: deviceID,
      hostId: deviceID,
      lastSync: info.created_at ? convertTimeZone(info.created_at, SelectedTimeZone) : 0,
      partnerId: info.partner_id || 0,
      sync_type: info.sync_type,
      last7DSynced:
        info.created_at &&
          (Date.now() - new Date(info.created_at).getTime() < 7 * 24 * 60 * 60 * 1000)
          ? 'Synced'
          : 'Not Synced',
      last24Synced: info.created_at && (Date.now() - new Date(info.created_at).getTime() < 86400000) ? 'Synced' : 'Not Synced'
    };
  });

  const columns = [
    {
      title: 'Host ID',
      dataIndex: 'hostId',
      key: 'hostId',
      width: 150
    },
    {
      title: 'Last Sync',
      dataIndex: 'lastSync',
      key: 'lastSync',
      width: 150
      // render: ts => ts === '—' ? 'No data' : new Date(ts).toLocaleString()
    },
    {
      title: 'Sync Type',
      dataIndex: 'sync_type',
      key: 'sync_type',
      width: 150
    },
    {
      title: 'Devices Synced (Last 7 Days)',
      dataIndex: 'last7DSynced',
      key: 'last7DSynced',
      width: 150,
      render: (status) => (
        <Tag color={status === 'Synced' ? 'green' : 'red'}>
          {status}
        </Tag>
      )
    },
    {
      title: 'Devices Synced (Last 24hr)',
      dataIndex: 'last24Synced',
      key: 'last24Synced',
      width: 150,
      render: (status) => (
        <Tag color={status === 'Synced' ? 'green' : 'red'}>
          {status}
        </Tag>
      )
    }
  ];

  return (
    <>
      <div className="content-wrapper">
        <div className='mx-3'>
          <Table
            loading={loading}
            columns={columns}
            dataSource={tableData}
            pagination={false}
          />
        </div>
      </div>

    </>
  );
};
