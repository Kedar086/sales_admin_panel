import { useEffect, useState } from 'react'
import { GET_HOST_USERS } from '../../../config/events_functions'
import { useSelector } from 'react-redux'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

import { faSearch, faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons'
import { HostUserListSkeleton } from '../Dashboard/DashboardSkeleton'

const HostUserList = ({ onUserSelect }) => {
    const [userList, setUserList] = useState([])
    const [loading, setLoading] = useState(false)
    const [totalCount, setTotalCount] = useState(0)
    const [pageNo, setPageNo] = useState(1)
    const [pageSize] = useState(20)
    const [searchUserMac, setSearchUserMac] = useState('')

    const DateRange = useSelector((state) => state.filter.DateRange)
    const dataFilters = useSelector((state) => state.filter.FilteredItems)
    const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

    const fetchUserList = (page = pageNo) => {
        setLoading(true)
        const body = {
            "unique": true,
            "pageNo": page,
            "pageSize": pageSize,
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
                setUserList(res?.data?.data?.data || [])
                setTotalCount(res?.data?.data?.totalCount || 0)
            }
            else {
                setUserList([])
                setTotalCount(0)
            }
            setLoading(false)
        }).catch(err => {
            console.error(err)
            setUserList([])
            setTotalCount(0)
            setLoading(false)
        })
    }

    useEffect(() => {
        if (partnerdetails?.partnerid) {
            fetchUserList(1)
            setPageNo(1)
        }
    }, [DateRange, dataFilters, partnerdetails?.partnerid])

    useEffect(() => {
        if (partnerdetails?.partnerid) {
            fetchUserList(pageNo)
        }
    }, [pageNo])

    const totalPages = Math.ceil(totalCount / pageSize) || 1
    const startRecord = (pageNo - 1) * pageSize + 1
    const endRecord = Math.min(pageNo * pageSize, totalCount)

    const handleSearchSubmit = (e) => {
        e.preventDefault()
        if (searchUserMac.trim()) {
            onUserSelect(searchUserMac.trim())
        }
    }

    return (
        <div className="card mb-4" style={{ border: 'none', borderRadius: '12px', boxShadow: '0 5px 10px rgba(0, 0, 0, 0.2)' }}>
            <div className="card-header bg-white" style={{ borderRadius: '12px 12px 0 0', borderBottom: '1px solid #f0f0f0' }}>
                <div className="d-flex justify-content-between align-items-center flex-wrap" style={{ gap: '10px' }}>
                    <span className="badge badge-primary ml-2" style={{ fontSize: '12px', verticalAlign: 'middle' }}>
                        Total: {totalCount}
                    </span>
                    <h5 className="mb-0 font-weight-bold my-2" style={{ color: '#2d3436' }}>
                        Users Interaction List
                    </h5>

                    {/* Search Input */}
                    <form onSubmit={handleSearchSubmit} className="d-flex align-items-center" style={{ gap: '8px' }}>
                        <div className="input-group" style={{ maxWidth: '320px' }}>
                            <input
                                type="text"
                                className="form-control form-control-sm"
                                placeholder="Search User Mac..."
                                value={searchUserMac}
                                onChange={(e) => setSearchUserMac(e.target.value)}
                                style={{
                                    borderRadius: '8px 0 0 8px',
                                    border: '1px solid #dfe6e9',
                                    fontSize: '13px',
                                    padding: '6px 12px',
                                    boxShadow: 'none'
                                }}
                            />
                            <div className="input-group-append">
                                <button
                                    type="submit"
                                    className="btn btn-sm btn-primary"
                                    disabled={!searchUserMac.trim()}
                                    style={{
                                        borderRadius: '0 8px 8px 0',
                                        fontSize: '13px',
                                        padding: '5px 14px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '5px'
                                    }}
                                >
                                    <FontAwesomeIcon icon={faSearch} />
                                    Search
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
            <div className="card-body p-0" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {loading ? (
                    <HostUserListSkeleton />
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover mb-0">
                            <thead className="bg-light">
                                <tr>
                                    <th className="px-4" style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "darkturquoise", borderRight: "1px solid #fff" }}>Sr no.</th>
                                    <th style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "darkturquoise", borderRight: "1px solid #fff" }}>User Mac</th>
                                    <th className="text-right px-4" style={{ fontSize: '11px', textTransform: 'uppercase', color: '#fff', letterSpacing: '1px', background: "darkturquoise" }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {userList.length === 0 ? (
                                    <tr>
                                        <td colSpan="3" className="text-center py-4 text-muted">No user activity found for this range</td>
                                    </tr>

                                ) : userList.map((obj, index) => (
                                    <tr key={obj.user_mac || index} style={{ transition: 'all 0.2s' }}>
                                        <td className="px-4 align-middle" style={{ color: '#b2bec3' }}>{(pageNo - 1) * pageSize + index + 1}</td>
                                        <td className="align-middle font-weight-bold" style={{ color: '#2d3436' }}>{obj.user_mac || '-'}</td>
                                        <td className="text-right px-4 align-middle">
                                            <button
                                                className="btn btn-sm btn-outline-primary"
                                                style={{ borderRadius: '6px', fontSize: '12px', transition: 'all 0.3s' }}
                                                onClick={() => onUserSelect(obj.user_mac)}
                                            >
                                                View Journey
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination Footer */}
            {!loading && userList.length > 0 && (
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

export default HostUserList