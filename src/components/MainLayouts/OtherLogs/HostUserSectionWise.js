import React, { useEffect, useState } from 'react'
import { GET_HOST_USERS } from '../../../config/events_functions'
import { useSelector } from 'react-redux'
import { Spinner } from '../../../Vendor/Spinner'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFilm, faTv, faMusic, faGamepad } from '@fortawesome/free-solid-svg-icons'

const HostUserSectionWise = () => {
    const [sectionData, setSectionData] = useState([])
    const [loading, setLoading] = useState(false)
    const DateRange = useSelector((state) => state.filter.DateRange)
    const dataFilters = useSelector((state) => state.filter.FilteredItems)
    const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
    const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

    const sections = [
        { key: 'movie', label: 'Movies', icon: faFilm, color: '#FF7799' },
        { key: 'tvshow', label: 'TV Shows', icon: faTv, color: '#38B6FF' },
        { key: 'music', label: 'Music', icon: faMusic, color: '#FFB45C' },
        { key: 'games', label: 'Games', icon: faGamepad, color: '#5DDB73' }
    ]

    const fetchSectionCounts = async () => {
        setLoading(true)
        
        const promises = sections.map(section => {
            const body = {
                unique_count: true,
                section: section.key,
                filter: {
                    startDate: DateRange?.startDate,
                    endDate: DateRange?.endDate,
                }
            }
            if (loginTypeval === 'partner') {
                body.filter.partnerId = partnerdetails?.partnerid;
            }
            if (dataFilters && dataFilters?.selectedDeviceId) {
                body.filter.host_id = dataFilters?.selectedDeviceId;
            }
            
            return GET_HOST_USERS(body).then(res => ({
                ...section,
                count: res?.data?.data || 0
            })).catch(() => ({
                ...section,
                count: 0
            }))
        })

        const results = await Promise.all(promises)
        setSectionData(results)
        setLoading(false)
    }

    useEffect(() => {
        if (partnerdetails?.partnerid) {
            fetchSectionCounts()
        }
    }, [DateRange, dataFilters, partnerdetails?.partnerid])

    return (
        <div className="card mb-4" style={{ border: 'none', borderRadius: '12px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}>
            <div className="card-header bg-white" style={{ borderRadius: '12px 12px 0 0', borderBottom: '1px solid #f0f0f0' }}>
                <h5 className="mb-0 font-weight-bold" style={{ color: '#2d3436' }}>Unique Users by Content Section</h5>
            </div>
            <div className="card-body">
                {loading ? (
                    <div className="d-flex justify-content-center p-4"><Spinner /></div>
                ) : (
                    <div className="row">
                        {sectionData.map((section) => (
                            <div className="col-md-3 col-sm-6 mb-3" key={section.key}>
                                <div className="text-center p-3 section-box" style={{ background: '#f8f9fa', borderRadius: '12px', height: '100%', border: '1px solid transparent', transition: 'all 0.3s' }}>
                                    <div className="mb-2 icon-container" style={{ color: section.color, fontSize: '28px' }}>
                                        <FontAwesomeIcon icon={section.icon} />
                                    </div>
                                    <div className="label-text" style={{ color: '#636e72', fontSize: '12px', fontWeight: 'bold' }}>{section.label}</div>
                                    <div className="count-value h3 mb-0 font-weight-bold mt-1" style={{ color: '#2d3436' }}>{section.count}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default HostUserSectionWise