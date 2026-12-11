import React, { useEffect, useState } from 'react'
import { GET_MONTHLY_FEEDBACK } from '../../../../config/form_functions'
import { useSelector } from 'react-redux'
import { Table, Card, Col, Row, Spin, Empty } from 'antd'
import {
  SmileOutlined,
  CheckCircleOutlined,
  RocketOutlined,
  TeamOutlined,
  ClearOutlined,
  ClockCircleOutlined,
  CoffeeOutlined,
  HeartOutlined,
} from '@ant-design/icons'

const CARD_CONFIG = [
  { key: 'AverageOverallExperience', label: 'Overall Experience', icon: <SmileOutlined />, color: '#1890ff' },
  { key: 'AverageCheckingExperience', label: 'Check-in Experience', icon: <CheckCircleOutlined />, color: '#52c41a' },
  { key: 'AverageBoardingEfficiency', label: 'Boarding Efficiency', icon: <RocketOutlined />, color: '#722ed1' },
  { key: 'AverageGroundStaffFriendliness', label: 'Ground Staff Friendliness', icon: <TeamOutlined />, color: '#fa8c16' },
  { key: 'AverageAircraftCleanliness', label: 'Aircraft Cleanliness', icon: <ClearOutlined />, color: '#13c2c2' },
  { key: 'AverageMealServiceSpeed', label: 'Meal Service Speed', icon: <ClockCircleOutlined />, color: '#eb2f96' },
  { key: 'AverageMealQuality', label: 'Meal Quality', icon: <CoffeeOutlined />, color: '#faad14' },
  { key: 'AverageCabinCrewCourtesy', label: 'Cabin Crew Courtesy', icon: <HeartOutlined />, color: '#f5222d' },
]

const TABLE_COLUMNS = [
  {
    title: 'Date',
    dataIndex: 'date',
    key: 'date',
    fixed: 'left',
    width: 120,
  },
  { title: 'Overall Experience', dataIndex: 'AverageOverallExperience', key: 'AverageOverallExperience', width: 160 },
  { title: 'Check-in Experience', dataIndex: 'AverageCheckingExperience', key: 'AverageCheckingExperience', width: 160 },
  { title: 'Boarding Efficiency', dataIndex: 'AverageBoardingEfficiency', key: 'AverageBoardingEfficiency', width: 160 },
  { title: 'Ground Staff', dataIndex: 'AverageGroundStaffFriendliness', key: 'AverageGroundStaffFriendliness', width: 150 },
  { title: 'Aircraft Cleanliness', dataIndex: 'AverageAircraftCleanliness', key: 'AverageAircraftCleanliness', width: 160 },
  { title: 'Meal Service Speed', dataIndex: 'AverageMealServiceSpeed', key: 'AverageMealServiceSpeed', width: 160 },
  { title: 'Meal Quality', dataIndex: 'AverageMealQuality', key: 'AverageMealQuality', width: 140 },
  { title: 'Cabin Crew Courtesy', dataIndex: 'AverageCabinCrewCourtesy', key: 'AverageCabinCrewCourtesy', width: 170 },
]

export const FeedbackMonthlyReport = () => {
  const [monthlyAverages, setMonthlyAverages] = useState(null)
  const [dailyAverages, setDailyAverages] = useState([])
  const [loading, setLoading] = useState(false)

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const LoadContent = () => {
    const body = {
      filter: {
        startDate: DateRange?.startDate,
        endDate: DateRange?.endDate,
      },
    }

    if (dataFilters && dataFilters?.selectedDeviceId) {
      body.filter.host_id = dataFilters?.selectedDeviceId
    }

    setLoading(true)
    GET_MONTHLY_FEEDBACK(body)
      .then((resp) => {
        if (resp?.status === 200 && resp?.data?.status) {
          setMonthlyAverages(resp?.data?.data?.monthly_averages || null)
          setDailyAverages(resp?.data?.data?.daily_averages || [])
        }
      })
      .catch((err) => console.log('Monthly feedback fetch error:', err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    LoadContent()
  }, [DateRange, dataFilters])

  const dailyTableData = dailyAverages.map((item, index) => ({
    ...item,
    key: item.date || index,
  }))

  return (
    <div style={{ padding: '16px' }} className='content-wrapper'>
      <Spin spinning={loading}>
        {/* Monthly Average Cards */}
        <h5 style={{ marginBottom: 10, fontWeight: 600 }}>Selected Range Average</h5>
        {monthlyAverages ? (
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            {CARD_CONFIG.map((cfg) => (
              <Col xs={24} sm={12} md={8} lg={6} key={cfg.key}>
                <Card
                  hoverable
                  style={{
                    borderRadius: 10,
                    borderLeft: `4px solid ${cfg.color}`,
                    minHeight: 110,
                  }}
                // ={{ padding: '16px 20px' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div
                      style={{
                        fontSize: 28,
                        color: cfg.color,
                        lineHeight: 1,
                      }}
                    >
                      {cfg.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: '#888', marginBottom: 4 }}>
                        {cfg.label}
                      </div>
                      <div style={{ fontSize: 24, fontWeight: 700, color: '#222' }}>
                        {monthlyAverages[cfg.key] != null
                          ? Number(monthlyAverages[cfg.key]).toFixed(2)
                          : '—'}
                      </div>
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        ) : (
          !loading && <Empty description="No monthly average data" style={{ marginBottom: 24 }} />
        )}

        {/* Daily Averages Table */}
        <h5 style={{ marginBottom: 10, fontWeight: 600 }}>Day Wise Averages</h5>
        <Table
          columns={TABLE_COLUMNS}
          dataSource={dailyTableData}
          pagination={{ pageSize: 100 }}
          bordered
          size="middle"
          scroll={{ x: 1400 }}
          locale={{ emptyText: 'No daily data available' }}
        />
      </Spin>
    </div>
  )
}