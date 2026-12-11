import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { GET_HOST_DETAILS } from '../../../config/events_functions'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

import { HostDetailsSkeleton } from '../Dashboard/DashboardSkeleton'
import {
    faServer, faWifi, faThermometerHalf,
    faClock, faPlane, faUsers, faBatteryHalf, faSync,
    faChevronDown, faChevronUp, faBolt
} from '@fortawesome/free-solid-svg-icons'

const statusColor = (val) => (val ? '#22c55e' : '#ef4444')
const statusLabel = (val) => (val ? 'Online' : 'Offline')

const BatteryCard = ({ label, info }) => {
    if (!info) return (
        <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', color: '#b2bec3', border: '1px dashed #dee2e6' }}>
            <FontAwesomeIcon icon={faBatteryHalf} className="mr-1" /> {label}: N/A
        </div>
    )
    const pct = info.RelativeStateOfCharge ? parseInt(info.RelativeStateOfCharge) : null
    const barColor = pct >= 60 ? '#22c55e' : pct >= 30 ? '#f59e0b' : '#ef4444'
    return (
        <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '10px 14px', fontSize: '12px', border: '1px solid #e9ecef' }}>
            <div className="font-weight-bold mb-1" style={{ color: '#2d3436', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                <FontAwesomeIcon icon={faBatteryHalf} className="mr-1" style={{ color: barColor }} /> {label}
            </div>
            {pct !== null && (
                <div className="mb-2">
                    <div style={{ height: '6px', background: '#dee2e6', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${pct}%`, height: '100%', background: barColor, borderRadius: '4px', transition: 'width 0.5s' }} />
                    </div>
                    <div className="text-right" style={{ fontSize: '11px', color: barColor, fontWeight: '700', marginTop: '2px' }}>{pct}%</div>
                </div>
            )}
            <div className="d-flex flex-wrap" style={{ gap: '6px' }}>
                {info.Temperature && <span style={chipStyle}><FontAwesomeIcon icon={faThermometerHalf} className="mr-1" />{info.Temperature}</span>}
                {info.RunTimeToEmpty && <span style={chipStyle}><FontAwesomeIcon icon={faClock} className="mr-1" />Runtime: {info.RunTimeToEmpty}</span>}
                {info.CycleCount && <span style={chipStyle}>Cycles: {info.CycleCount}</span>}
                {info.Voltage && <span style={chipStyle}>{(info.Voltage / 1000).toFixed(2)}V</span>}
                {info.Current && <span style={chipStyle}>{info.Current}mA</span>}
                {info.RemainingCapacity && info.FullChargeCapacity && (
                    <span style={chipStyle}>{info.RemainingCapacity}/{info.FullChargeCapacity} mAh</span>
                )}
            </div>
        </div>
    )
}

const chipStyle = {
    background: '#fff',
    border: '1px solid #e9ecef',
    borderRadius: '6px',
    padding: '2px 8px',
    fontSize: '11px',
    color: '#636e72',
    display: 'inline-flex',
    alignItems: 'center'
}

const HostCard = ({ host, index }) => {
    const [expanded, setExpanded] = useState(false)
    const info = host.host_info || {}

    const formatDateTime = (dt) => {
        if (!dt) return '—'
        return new Date(dt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' })
    }

    return (
        <div className="mb-3" style={{ border: '1px solid #e9ecef', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', background: '#fff' }}>
            {/* Header Row */}
            <div
                className="d-flex justify-content-between align-items-center px-3 py-2"
                style={{ background: 'linear-gradient(90deg, #0f2027, #203a43, #2c5364)', cursor: 'pointer', userSelect: 'none' }}
                onClick={() => setExpanded(e => !e)}
            >
                <div className="d-flex align-items-center" style={{ gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center' }}>
                        <FontAwesomeIcon icon={faServer} style={{ color: '#38b6ff', fontSize: '14px' }} />
                    </div>
                    <div>
                        <div className="font-weight-bold" style={{ color: '#fff', fontSize: '14px', letterSpacing: '0.3px' }}>{host.host_id}</div>
                        <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                            <FontAwesomeIcon icon={faPlane} className="mr-1" style={{ fontSize: '10px' }} />
                            {host.boot_source || '—'} → {host.boot_destination || '—'}
                        </div>
                    </div>
                </div>

                <div className="d-flex align-items-center" style={{ gap: '10px' }}>
                    {/* Status Badges */}
                    <span style={{ background: `${statusColor(info.wifi_ready)}18`, border: `1px solid ${statusColor(info.wifi_ready)}44`, color: statusColor(info.wifi_ready), borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: '600' }}>
                        <FontAwesomeIcon icon={faWifi} className="mr-1" />
                        WiFi {statusLabel(info.wifi_ready)}
                    </span>
                    <span style={{ background: `${statusColor(info.internet_status)}18`, border: `1px solid ${statusColor(info.internet_status)}44`, color: statusColor(info.internet_status), borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: '600' }}>
                        <FontAwesomeIcon icon={faBolt} className="mr-1" />
                        Net {statusLabel(info.internet_status)}
                    </span>
                    {info.connected_users !== undefined && (
                        <span style={{ background: 'rgba(56,182,255,0.15)', border: '1px solid rgba(56,182,255,0.3)', color: '#38b6ff', borderRadius: '20px', padding: '3px 10px', fontSize: '11px', fontWeight: '600' }}>
                            <FontAwesomeIcon icon={faUsers} className="mr-1" />
                            {info.connected_users} Users
                        </span>
                    )}
                    <FontAwesomeIcon icon={expanded ? faChevronUp : faChevronDown} style={{ color: '#94a3b8', fontSize: '12px' }} />
                </div>
            </div>

            {/* Expanded Detail */}
            {expanded && (
                <div className="p-3" style={{ background: '#fdfeff' }}>
                    {/* Quick Info Row */}
                    <div className="d-flex flex-wrap mb-3" style={{ gap: '8px' }}>
                        {info.temperature && (
                            <div style={{ background: '#fff5f5', border: '1px solid #fecaca', borderRadius: '8px', padding: '8px 14px', textAlign: 'center', minWidth: '90px' }}>
                                <div style={{ fontSize: '18px', fontWeight: '700', color: '#ef4444' }}>{info.temperature}°</div>
                                <div style={{ fontSize: '10px', color: '#636e72', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Temp</div>
                            </div>
                        )}
                        {info.runtime && (
                            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '8px 14px', textAlign: 'center', minWidth: '90px' }}>
                                <div style={{ fontSize: '18px', fontWeight: '700', color: '#16a34a' }}>{info.runtime}</div>
                                <div style={{ fontSize: '10px', color: '#636e72', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Runtime</div>
                            </div>
                        )}
                        {info.connected_users !== undefined && (
                            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '8px 14px', textAlign: 'center', minWidth: '90px' }}>
                                <div style={{ fontSize: '18px', fontWeight: '700', color: '#2563eb' }}>{info.connected_users}</div>
                                <div style={{ fontSize: '10px', color: '#636e72', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Users</div>
                            </div>
                        )}
                    </div>

                    {/* Boot / Poweroff Info */}
                    <div className="row mb-3" style={{ margin: '0 -6px' }}>
                        <div className="col-md-6 mb-2" style={{ padding: '0 6px' }}>
                            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '10px 14px' }}>
                                <div style={{ fontSize: '11px', color: '#16a34a', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                                    ⚡ Last Boot
                                </div>
                                <div style={{ fontSize: '12px', color: '#2d3436', fontWeight: '600', marginBottom: '4px' }}>{formatDateTime(host.last_boot_time)}</div>
                                <div style={{ fontSize: '11px', color: '#636e72', marginBottom: '4px' }}>Latest start after shutdown : {formatDateTime(host.latest_system_boot)}</div>
                                <div style={{ fontSize: '11px', color: '#374151' }}>
                                    <FontAwesomeIcon icon={faPlane} className="mr-1" />
                                    {host.boot_source} → {host.boot_destination}
                                </div>
                            </div>
                        </div>
                        <div className="col-md-6 mb-2" style={{ padding: '0 6px' }}>
                            <div style={{ background: '#fff5f5', border: '1px solid #fecaca', borderRadius: '10px', padding: '10px 14px' }}>
                                <div style={{ fontSize: '11px', color: '#dc2626', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                                    🔴 Last Power Off
                                </div>
                                <div style={{ fontSize: '12px', color: '#2d3436', fontWeight: '600', marginBottom: '4px' }}>{formatDateTime(host.last_poweroff_time)}</div>
                                <div style={{ fontSize: '11px', color: '#636e72', marginBottom: '4px' }}>Last Running Duration  : {host.poweroff_duration}</div>
                                <div style={{ fontSize: '11px', color: '#374151' }}>
                                    <FontAwesomeIcon icon={faPlane} className="mr-1" />
                                    {host.poweroff_source} → {host.poweroff_destination}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Battery Info */}
                    {(host.battery1_info || host.battery2_info) && (
                        <div>
                            <div style={{ fontSize: '11px', fontWeight: '700', color: '#636e72', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                                <FontAwesomeIcon icon={faBatteryHalf} className="mr-1" /> Battery Status
                            </div>
                            <div className="d-flex flex-wrap" style={{ gap: '10px' }}>
                                <div style={{ flex: '1', minWidth: '200px' }}>
                                    <BatteryCard label="Battery 1" info={host.battery1_info} />
                                </div>
                                <div style={{ flex: '1', minWidth: '200px' }}>
                                    <BatteryCard label="Battery 2" info={host.battery2_info} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Last Sync */}
                    {host.activity_syncDatetime && (
                        <div className="mt-2 text-right">
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                                <FontAwesomeIcon icon={faSync} className="mr-1" />
                               Battery Last sync: {formatDateTime(host.activity_syncDatetime)}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

const HostDetails = () => {
    const [hostList, setHostList] = useState([])
    const [loading, setLoading] = useState(false)
    const DateRange = useSelector((state) => state.filter.DateRange)
    const dataFilters = useSelector((state) => state.filter.FilteredItems)
    const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

    const fetchHostDetails = () => {
        setLoading(true)
        const body = {
            filter: {
                startDate: DateRange?.startDate,
                endDate: DateRange?.endDate,
            }
        }
        if (dataFilters?.selectedDeviceId) {
            body.filter.host_id = dataFilters.selectedDeviceId
        }

        GET_HOST_DETAILS(body)
            .then(res => {
                if (res?.status === 200) {
                    setHostList(res?.data?.data || [])
                } else {
                    setHostList([])
                }
                setLoading(false)
            })
            .catch(err => {
                console.error(err)
                setHostList([])
                setLoading(false)
            })
    }

    useEffect(() => {
        if (partnerdetails?.partnerid) {
            fetchHostDetails()
        }
    }, [DateRange, dataFilters, partnerdetails?.partnerid])

    return (
        <div className="card mb-4" style={{ border: 'none', borderRadius: '12px', boxShadow: '0 5px 10px rgba(0,0,0,0.2)' }}>
            <div className="card-header bg-white d-flex justify-content-between align-items-center" style={{ borderRadius: '12px 12px 0 0', borderBottom: '1px solid #f0f0f0', padding: '12px 16px' }}>
                <h5 className="mb-0 font-weight-bold" style={{ color: '#2d3436', fontSize: '15px' }}>
                    <FontAwesomeIcon icon={faServer} className="mr-2" style={{ color: '#38b6ff' }} />
                    Host Device Status
                </h5>
                <span className="badge badge-primary" style={{ fontSize: '12px' }}>
                    {hostList.length} Host{hostList.length !== 1 ? 's' : ''}
                </span>
            </div>
            <div className="card-body" style={{ padding: '14px' }}>
                {loading ? (
                    <HostDetailsSkeleton />
                ) : hostList.length === 0 ? (
                    <div className="text-center py-4 text-muted" style={{ fontSize: '13px' }}>
                        No host data found for the selected range.
                    </div>
                ) : (
                    hostList.map((host, i) => (
                        <HostCard key={host.host_id || i} host={host} index={i} />
                    ))
                )}
            </div>
        </div>
    )
}

export default HostDetails
