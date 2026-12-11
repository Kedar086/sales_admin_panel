import { useEffect, useState } from 'react'
import { getFlightWiseData } from '../../../config/device_functions'
import { useSelector } from 'react-redux'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

import { faChevronLeft, faChevronRight, faPlane } from '@fortawesome/free-solid-svg-icons'
import { FlightWiseTableSkeleton } from '../Dashboard/DashboardSkeleton'

const FlightWiseDataList = () => {
    const [flightList, setFlightList] = useState([])
    const [loading, setLoading] = useState(false)
    const [totalCount, setTotalCount] = useState(0)
    const [pageNo, setPageNo] = useState(1)
    const [pageSize] = useState(10)

    const DateRange = useSelector((state) => state.filter.DateRange)
    const dataFilters = useSelector((state) => state.filter.FilteredItems)
    const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
    const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

    const fetchFlightList = (page = pageNo) => {
        setLoading(true)
        const body = {
            "pageno": page,
            "pagesize": pageSize,
            "filter": {
                "startDate": DateRange?.startDate,
                "endDate": DateRange?.endDate,
            }
        }

        if (loginTypeval === 'partner' && partnerdetails?.partnerid) {
            body.filter.partner_id = partnerdetails?.partnerid
            body.filter.partnerId = partnerdetails?.partnerid
        }

        if (dataFilters && dataFilters?.selectedDeviceId) {
            body.filter.host_id = dataFilters?.selectedDeviceId
        }

        getFlightWiseData(body).then(res => {
            if (res?.status === 200 && res?.data?.status === true) {
                const sortedData = (res?.data?.data || []).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
                setFlightList(sortedData)
                setTotalCount(res?.data?.totaldata || 0)
            } else {
                setFlightList([])
                setTotalCount(0)
            }
            setLoading(false)
        }).catch(err => {
            console.error(err)
            setFlightList([])
            setTotalCount(0)
            setLoading(false)
        })
    }

    useEffect(() => {
        if (partnerdetails?.partnerid) {
            fetchFlightList(1)
            setPageNo(1)
        }
    }, [DateRange, dataFilters, partnerdetails?.partnerid])

    useEffect(() => {
        if (partnerdetails?.partnerid) {
            fetchFlightList(pageNo)
        }
    }, [pageNo])

    const totalPages = Math.ceil(totalCount / pageSize) || 1
    const startRecord = (pageNo - 1) * pageSize + 1
    const endRecord = Math.min(pageNo * pageSize, totalCount)

    const formatDate = (dateStr) => {
        if (!dateStr || dateStr === '--') return '--'
        try {
            const date = new Date(dateStr)
            if (isNaN(date.getTime())) return dateStr
            
            const day = String(date.getUTCDate()).padStart(2, '0')
            const month = String(date.getUTCMonth() + 1).padStart(2, '0')
            const year = String(date.getUTCFullYear()).slice(-2)
            const hours = String(date.getUTCHours()).padStart(2, '0')
            const minutes = String(date.getUTCMinutes()).padStart(2, '0')
            const seconds = String(date.getUTCSeconds()).padStart(2, '0')
            
            return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`
        } catch (e) {
            return dateStr
        }
    }

    const parseFlightData = (records) => {
        if (!records || !records.length) {
            return {
                source: '--',
                destination: '--',
                system_start: '--',
                system_shutdown: '--',
                latest_system_start: '--'
            }
        }

        // Sort records chronologically based on host_entry_time
        const sortedRecords = [...records].sort((a, b) => {
            const timeA = new Date(a.host_entry_time || a.createdAt || 0)
            const timeB = new Date(b.host_entry_time || b.createdAt || 0)
            return timeA - timeB
        })

        // Source, destination, and host_id can be found in any record containing them
        const sourceRecord = sortedRecords.find(r => r.source)
        const destRecord = sortedRecords.find(r => r.destination)
        const hostRecord = sortedRecords.find(r => r.host_id)

        // Filter system events
        const Latest_startEvents = sortedRecords.filter(r => r.event === 'latest_system_start')
        const startEvents = sortedRecords.filter(r => r.event === 'system_start')
        const shutdownEvents = sortedRecords.filter(r => r.event === 'system_shutdown')

        // First system_start
        const system_start = startEvents.length > 0 
            ? (startEvents[0].host_onOffTime || startEvents[0].host_entry_time || startEvents[0].createdAt) 
            : '--'

        // First system_shutdown
        const system_shutdown = shutdownEvents.length > 0 
            ? (shutdownEvents[0].host_onOffTime || shutdownEvents[0].host_entry_time || shutdownEvents[0].createdAt) 
            : '--'

        // Extract duration from system_shutdown
        const duration = shutdownEvents.length > 0 && shutdownEvents[0].duration
            ? shutdownEvents[0].duration
            : '--'

        // Latest system_start (only if more than 1 start event exists)
        const latest_system_start = Latest_startEvents.length > 0 
            ? (Latest_startEvents[Latest_startEvents.length - 1].host_onOffTime || Latest_startEvents[Latest_startEvents.length - 1].host_entry_time || Latest_startEvents[Latest_startEvents.length - 1].createdAt) 
            : '--'

        return {
            source: sourceRecord && sourceRecord.source ? sourceRecord.source.split('|')[0].trim() : '--',
            destination: destRecord && destRecord.destination ? destRecord.destination.split('|')[0].trim() : '--',
            host_id: hostRecord ? hostRecord.host_id : '--',
            system_start,
            system_shutdown,
            duration,
            latest_system_start
        }
    }
    console.log(flightList)

    // Determine if the backend returned all data at once (not paginated on the server side)
    const isServerPaginated = flightList.length <= pageSize;
    const displayedFlights = isServerPaginated 
        ? flightList 
        : flightList.slice((pageNo - 1) * pageSize, pageNo * pageSize);

    return (
        <div className="card mb-5" style={{ border: '1px solid #e2e8f0', borderRadius: '16px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.02)' }}>
            <div className="card-header bg-white" style={{ borderRadius: '16px 16px 0 0', borderBottom: '1px solid #f0f0f0', padding: '18px 24px' }}>
                <div className="d-flex justify-content-between align-items-center flex-wrap" style={{ gap: '15px' }}>
                    <div className="d-flex align-items-center" style={{ gap: '12px' }}>
                        <FontAwesomeIcon icon={faPlane} style={{ color: '#0984e3', fontSize: '20px' }} />
                        <h5 className="mb-0 font-weight-bold" style={{ color: '#1a202c', fontSize: '16px' }}>
                            Flight Wise System Logs
                        </h5>
                    </div>
                    <span className="badge badge-info" style={{ fontSize: '12px', padding: '8px 16px', borderRadius: '20px' }}>
                        Total Flights: {totalCount}
                    </span>
                    <span className="badge badge-info" style={{ fontSize: '12px', padding: '8px 16px', borderRadius: '20px' }}>
                        Total Mac Address: {totalCount}
                    </span>
                </div>
            </div>
            <div className="card-body p-0">
                {loading ? (
                    <FlightWiseTableSkeleton />
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                                    <thead className="bg-light">
                                        <tr>
                                            <th className="px-4" style={{ width: '60px', fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>SNo.</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>Flight No</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>Host ID</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>Date</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>From</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>To</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>System Start</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>System Shutdown</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>Duration</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", borderRight: "1px solid #fff", textAlign: 'center' }}>Unique Mac</th>
                                            <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "#0984e3", textAlign: 'center' }}>Latest System Start</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {flightList.length === 0 ? (
                                            <tr>
                                                <td colSpan="11" className="text-center py-4 text-muted">No flight logs found for this range</td>
                                            </tr>
                                ) : displayedFlights.map((flight, index) => {
                                    const parsed = parseFlightData(flight.records)
                                    return (
                                        <tr key={flight.flight_no || index} style={{ transition: 'all 0.2s' }}>
                                            <td className="px-4 align-middle text-center" style={{ width: '60px', color: '#b2bec3' }}>{(pageNo - 1) * pageSize + index + 1}</td>
                                            <td className="align-middle text-center font-weight-bold" style={{ color: '#2d3436' }}>{flight.flight_no || 'Unknown'}</td>
                                            <td className="align-middle text-center font-weight-bold" style={{ color: '#2d3436' }}>{parsed.host_id}</td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>{flight.date || '--'}</td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>{parsed.source}</td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>{parsed.destination}</td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>
                                                <span className="badge badge-success" style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                                    {formatDate(parsed.system_start)}
                                                </span>
                                            </td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>
                                                <span className="badge badge-danger" style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                                    {formatDate(parsed.system_shutdown)}
                                                </span>
                                            </td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>
                                                {parsed.duration !== '--' ? (
                                                    <span className="badge badge-secondary" style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                                        {parsed.duration}
                                                    </span>
                                                ) : '--'}
                                            </td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>{flight.uniqueMacCount ?? '--'}</td>
                                            <td className="align-middle text-center" style={{ color: '#2d3436' }}>
                                                {parsed.latest_system_start !== '--' ? (
                                                    <span className="badge badge-warning text-white" style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px' }}>
                                                        {formatDate(parsed.latest_system_start)}
                                                    </span>
                                                ) : null}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination Footer */}
            {!loading && flightList.length > 0 && (
                <div className="card-footer bg-white d-flex justify-content-between align-items-center" style={{ borderTop: '1px solid #f0f0f0', borderRadius: '0 0 12px 12px', padding: '10px 20px' }}>
                    <span className="text-muted" style={{ fontSize: '12px' }}>
                        Showing {startRecord} - {endRecord} of {totalCount}
                    </span>
                    <div className="d-flex align-items-center" style={{ gap: '8px' }}>
                        <button
                            className="btn btn-sm btn-outline-secondary"
                            disabled={pageNo <= 1}
                            onClick={() => setPageNo(prev => prev - 1)}
                            style={{ borderRadius: '6px', padding: '4px 10px', fontSize: '12px' }}
                        >
                            <FontAwesomeIcon icon={faChevronLeft} className="mr-1" />
                            Prev
                        </button>
                        <span className="font-weight-bold" style={{ fontSize: '13px', color: '#2d3436', minWidth: '80px', textAlign: 'center' }}>
                            Page {pageNo} / {totalPages}
                        </span>
                        <button
                            className="btn btn-sm btn-outline-secondary"
                            disabled={pageNo >= totalPages}
                            onClick={() => setPageNo(prev => prev + 1)}
                            style={{ borderRadius: '6px', padding: '4px 10px', fontSize: '12px' }}
                        >
                            Next
                            <FontAwesomeIcon icon={faChevronRight} className="ml-1" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default FlightWiseDataList
