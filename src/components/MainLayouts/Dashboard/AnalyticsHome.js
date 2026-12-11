import { useEffect, useState } from 'react'
import { GET_REGISTERED_DEVICES, getLiveContentCount, MaxContentPlayedCount } from '../../../config/device_functions'
// import Pyramid from '../../../Vendor/charts/Pyramid'
import { useDispatch, useSelector } from 'react-redux'
// import { Linechart } from '../../../Vendor/charts/Linechart'
// import PolarAreaChart from '../../../Vendor/charts/PolarAreaChart'
import { faHouseUser, faServer, faUsers, faGaugeHigh, faChartPie } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { alldevicesList } from '../../../Redux/reducers/eventlogSlice'
import { GET_HOMEPAGELOGIN, GET_HOST_USERS } from '../../../config/events_functions'
import './style.css'
import { StatCardsSkeleton } from './DashboardSkeleton'
import HostUserList from '../OtherLogs/HostUserList'
import HostUserDetails from '../OtherLogs/HostUserDetails'
// import HostUserSectionWise from '../OtherLogs/HostUserSectionWise'
import HostDetails from '../OtherLogs/HostDetails'
import FlightWiseDataList from '../OtherLogs/FlightWiseDataList'
import { MostWatchedContent } from './MostWatchedContent'
// import DataInfoDrawer from '../../../Vendor/DataInfoDrawer'


export const AnalyticsHome = () => {
    const dispatch = useDispatch()
    const [PyramidData, SetPyramidData] = useState({})
    // const [MonthWiseCount, SetMonthwiseCount] = useState([])
    const [PartnerHostList, SetPartnerHostList] = useState([])
    const [TotalHomepage, setTotalHomepage] = useState(0)

    // const [selectedYear, setSelectedYear] = useState(2025); 
    const [userCount, SetuserCount] = useState(0)
    const [PolarAreaChartData, SetPolarAreaChartData] = useState([])
    const [selectedUserMac, setSelectedUserMac] = useState(null)
    const [loading, setLoading] = useState(true)


    const DateRange = useSelector((state) => state.filter.DateRange)
    const dataFilters = useSelector((state) => state.filter.FilteredItems)
    const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
    const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)
    // const listofalldevices = useSelector((state) => state.eventlogs.allDeviceList)

    const LoadContent = (pagenum = {
        current: 1,
        pageSize: 20,
    }) => {
        setLoading(true)
        const body = {
            "filter": {
                "startDate": DateRange?.startDate,
                "endDate": DateRange?.endDate,
                // "LinechartYear": selectedYear,
                "LinechartYear": 2026,
            }
        }

        if (loginTypeval === 'partner') {
            body.filter.partnerId = partnerdetails?.partnerid
        }

        if (dataFilters && dataFilters?.selectedDeviceId) {
            body.filter.host_id = dataFilters?.selectedDeviceId
        }


        // API1 call/////////////////////////////
        const p1 = GET_HOST_USERS({
            "unique_count": true,
            "filter": {
                ...(dataFilters && dataFilters?.selectedDeviceId && { "host_id": dataFilters?.selectedDeviceId }),
                "startDate": DateRange?.startDate,
                "endDate": DateRange?.endDate,
            }
        })
            .then((resp) => {
                if (resp?.status === 200) {
                    // SetMonthwiseCount(resp?.data.Monthwise_user)
                    SetuserCount(resp?.data?.data?.[0].TotalUsers)
                }
            })
            .catch((err) => console.log("Data not found Msg :", err))

        // API2 call/////////////////////////////
        const p2 = getLiveContentCount().then((resp) => {
            if (resp?.data?.status === true) { SetPyramidData(resp?.data?.data); }
        }).catch((err) => console.log("Data not found Msg :", err))

        // API3 call/////////////////////////////
        const p3 = MaxContentPlayedCount({
            "filter": {
                "startDate": DateRange?.startDate,
                "endDate": DateRange?.endDate,
            }
        }).then((resp) => {
            if (resp?.data?.status === true) {

                let data = resp?.data?.data
                let LabelsArray = []
                let DataArray = []
                data.forEach(element => {
                    LabelsArray.push(Object.keys(element)[0])
                    DataArray.push(Object.values(element)[0])
                });
                SetPolarAreaChartData({ Labels: LabelsArray, data: DataArray })

            }
        }).catch((err) => console.log("Data not found Msg :", err))

        /// API4 call///////////////
        const p4 = GET_REGISTERED_DEVICES(partnerdetails?.partnerid, 'partner')
            .then((resp) => {
                if (resp?.status === 200) {
                    dispatch(alldevicesList(resp?.data?.data))
                    SetPartnerHostList(resp?.data?.data)
                }
            })
            .catch((err) => console.log("Something went wrong :", err))


        /// API5 call///////////////
        const p5 = GET_HOMEPAGELOGIN(body)
            .then((resp) => {
                if (resp?.status === 200) {
                    setTotalHomepage(resp?.data?.data)
                }
            })
            .catch((err) => console.log("Data not found Msg :", err))

        Promise.allSettled([p1, p2, p3, p4, p5]).finally(() => {
            setLoading(false)
        })
    }

    useEffect(() => {
        if (partnerdetails?.partnerid) {
            LoadContent()
        }
    }, [DateRange, dataFilters, partnerdetails?.partnerid]);

    const PolarAreaData = {
        labels: PolarAreaChartData?.Labels,
        datasets: [{
            label: 'Max Content Played',
            data: PolarAreaChartData?.data,
            backgroundColor: [
                'rgba(91, 105, 235, 0.75)',
                'rgba(56, 182, 255, 0.75)',
                'rgba(255, 180, 92, 0.8)',
                'rgba(93, 219, 179, 0.75)',
                'rgba(255, 119, 153, 0.75)',
            ],
            borderColor: [
                '#5b69eb',
                '#38b6ff',
                '#ffb45c',
                '#5ddb73',
                '#ff7799',
            ],
            borderWidth: 1.5
        }]
    };

    // const uniqueHomepageUsers = TotalHomepage?.length ? new Set(TotalHomepage?.map(i => i.userId)).size : 0

    const statCards = [
        // {
        //     id: 'users',
        //     label: 'Platform Unique Users',
        //     value: userCount ?? 0,
        //     meta: `Range: ${DateRange?.startDate || '--'} to ${DateRange?.endDate || '--'}`,
        //     icon: faUsers,
        //     gradient: 'linear-gradient(135deg, #6B73FF 0%, #000DFF 100%)'
        // },
        {
            id: 'homeLoads',
            label: 'Unique Home Page Loads',
            value: TotalHomepage?.length || 0,
            // meta: `Unique users: ${uniqueHomepageUsers}`,
            icon: faHouseUser,
            gradient: 'linear-gradient(135deg, #FF8F70 0%, #FF3D54 100%)'
        },
        {
            id: 'hosts',
            label: 'Total Hosts',
            value: PartnerHostList?.length || 0,
            meta: 'Registered IFE devices',
            icon: faServer,
            gradient: 'linear-gradient(135deg, #1BCEDF 0%, #2F8BE6 100%)'
        },
        {
            id: 'contentMix',
            label: 'Content Mix',
            value: (PyramidData?.movies || 0) + (PyramidData?.tvshow || 0) + (PyramidData?.music || 0) + (PyramidData?.games || 0),
            meta: 'Live content available - Movies, TV Shows, Music, Games',
            icon: faChartPie,
            gradient: 'linear-gradient(135deg, #7F53AC 0%, #647DEE 100%)'
        }
    ]

    return (
        <div className="container-fluid analytics-home">
            {
                partnerdetails?.partnerid === "" ?
                    <div className='m-auto mt-5 w-50'>
                        <img width={'100%'} height={'100%'} src={require('../../../assets/images/analytics_dash.png')} alt="Analytics" />
                    </div>
                    :
                    <div className="analytics-shell">
                        <div className="analytics-heading">
                            <div className="title">Analytics Overview</div>
                            <div className="range-pill">
                                <FontAwesomeIcon icon={faGaugeHigh} className="mr-1" />
                                {DateRange?.startDate || '--'} to {DateRange?.endDate || '--'}
                            </div>
                        </div>

                        {loading ? (
                            <StatCardsSkeleton />
                        ) : (
                            <div className="stats-grid">
                                {statCards.map((card) => (
                                    <div key={card.id} className="stat-card" style={{ backgroundImage: card.gradient }}>
                                        <div className="icon-wrap">
                                            <FontAwesomeIcon icon={card.icon} />
                                        </div>
                                        <p className='mb-1' style={{ fontSize: "12px", letterSpacing: "0.5px" }}>{card.label}</p>
                                        <h3>{card.value}</h3>
                                        <p>{card.meta}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className='mt-4'>
                            <FlightWiseDataList />
                        </div>
                        <div className='mt-4'>
                            <MostWatchedContent />
                        </div>

                        {/* <div className='mt-4'>
                            <HostDetails />
                        </div> */}

                        <div className='mt-4'>
                            <HostUserList onUserSelect={(id) => setSelectedUserMac(id)} />
                        </div>
                        <HostUserDetails macAddress={selectedUserMac} onClose={() => setSelectedUserMac(null)} />
                        {/* <HostUserSectionWise />

                        {/* <div className="chart-row">
                            <div className="chart-card">
                                <h5>
                                    <FontAwesomeIcon icon={faChartPie} />
                                    Live Content Mix
                                </h5>
                                {
                                    PyramidData?.tvshow > 0 || PyramidData?.movies > 0 ?
                                        <Pyramid data={PyramidData} />
                                        :
                                        <div className="placeholder">
                                            Content distribution will appear here once data is available for the selected range.
                                        </div>
                                }
                            </div>

                            <div className="chart-card">
                                <h5>
                                    <FontAwesomeIcon icon={faGaugeHigh} />
                                    Max Content Played
                                </h5>
                                {
                                    PolarAreaChartData?.data?.length > 0 ?
                                        <PolarAreaChart chartData={PolarAreaData} />
                                        :
                                        <div className="placeholder">
                                            Play count data not available for this range yet.
                                        </div>
                                }
                            </div>
                        </div> */}
                    </div>
            }
        </div>

    )
}
