import React, { useCallback, useEffect, useState } from 'react'
import MyDateRangePicker from '../../Vendor/Rangepicker';
import { useDispatch, useSelector } from 'react-redux';
import { setpartnerDetails, SignoutUser } from '../../Redux/reducers/authSlice';
import SidebarDrawer from '../../Vendor/drawer';
import { faCalendarDays, faInfoCircle } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import moment from 'moment';
import { Link, useLocation } from 'react-router-dom';
import DataInfoDrawer from '../../Vendor/DataInfoDrawer';
import { SignoutUserFilter, updateGlobalTimeZone } from '../../Redux/reducers/filterSlice';
import { Button, Modal, Select } from 'antd';
import { GET_REGISTERED_PARTNERS } from '../../config/device_functions';
import { toast } from 'react-toastify';
import { persistor } from '../../Redux/store';
import { storePartnerList } from '../../Redux/reducers/ListingSlice';

export const Header = (props) => {
    const urlParams = useLocation()
    const dispatch = useDispatch()
    const selector = useSelector((state) => state.AuthSlice.userAccess)
    const loginData = useSelector((state) => state.AuthSlice.loginData)
    const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)
    const dataFilters = useSelector((state) => state.filter.FilteredItems)

    const DateRange = useSelector((state) => state.filter.DateRange)
    const DefaultTimeZone = useSelector((state) => state.filter.SelectedTimeZone)
    const StorePartnerList = useSelector((state) => state.ListingSlice.partners_list)
    const [showDatepicker, setshowDatepicker] = useState(false)
    const [userRights, setuserRights] = useState([])
    const [partnerList, setpartnerList] = useState([])
    const [selectedpartnerdetails, setselectedpartnerdetails] = useState({
        'partnerid': '',
        'partnername': ''
    })
    const [pathname, setpathname] = useState(urlParams?.pathname)
    const [selectedTimeZone, SetselectedTimeZone] = useState(DefaultTimeZone)
    const [ShowTimeZoneModal, setShowTimeZoneModal] = useState(false)
    const [partnerSelectModal, setpartnerSelectModal] = useState(false);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [infoModalOpen, setInfoModalOpen] = useState(false);


    const getSelectedRange = (data) => {
        setshowDatepicker(data)
    };

    const LoadpartnersList = () => {
        GET_REGISTERED_PARTNERS()
            .then((resp) => {
                if (resp?.status === 200) {
                    setpartnerList(resp?.data?.data)
                    dispatch(storePartnerList({ partnerlist: resp?.data?.data }))
                }
                else {
                    toast.error("Partner list not found", {
                        position: "top-right"
                    });
                }
            })
            .catch((err) => console.log("Something went wrong :", err))
    }

    useEffect(() => {
        let parsedData = selector;
        if (typeof (selector) === 'string') {
            parsedData = JSON.parse(selector);
        }
        setuserRights(parsedData?.Header)
        setpathname(urlParams?.pathname)

        if (partnerdetails?.partnerid === "") {
            setpartnerSelectModal(true)
        }
        // if (!StorePartnerList?.length) {
        LoadpartnersList()
        // }
    }, [urlParams?.pathname])


    const Signout = () => {
        // Signout user
        dispatch(SignoutUser())
        dispatch(SignoutUserFilter())
    }

    const getselectedpartner = () => {
        if (selectedpartnerdetails?.partnerid !== '') {
            dispatch(setpartnerDetails(selectedpartnerdetails))
            setpartnerSelectModal(false)
        }
        else {
            toast.error("Partner Id is not valid", {
                position: "top-right"
            });
        }
    };


    const showLoading = () => {
        setOpen(true);
        setLoading(true);
        // Simple loading mock. You should add cleanup logic in real world.
        setTimeout(() => {
            setLoading(false);
        }, 2000);
    };

    const UPDATE_TIME_ZONE = (selectedTime) => {
        dispatch(updateGlobalTimeZone(selectedTime))
    }

    return (
        <>
            <nav className="main-header navbar navbar-expand navbar-white navbar-light" style={{ zIndex: ShowTimeZoneModal ? 1067 : 1 }}>
                <ul className="align-items-center navbar-nav">
                    <li className="nav-item">
                        <a className="nav-link" data-widget="pushmenu" href="#" role="button"><i className="fas fa-bars"></i></a>
                    </li>
                    <li className="nav-item d-none d-sm-inline-block">
                        <h5 className='font-weight-bold m-0 pl-1 pt-1 text-secondary' style={{ textTransform: 'capitalize' }}>
                            {props?.pageName ? props?.pageName : 'Skyview IFE Analytics '}</h5>
                    </li>
                </ul>

                <ul className="navbar-nav ml-auto">

                    <div className='mr-3 mt-2' style={{ display: 'none' }}>
                        <b>Change Time Zone : </b>
                        <a href="#" data-toggle="modal" data-target="#TimeZoneModal" onClick={() => setShowTimeZoneModal(true)}>
                            {loginData?.timezone}
                        </a>
                    </div>


                    {/* // Time zone modal */}
                    <div className="modal fade" id="TimeZoneModal" tabIndex="-1" role="dialog" aria-labelledby="TimeZoneModalLabel" aria-hidden="true">
                        <div className="modal-dialog" role="document">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title" id="TimeZoneModalLabel">Update Time Zone</h5>
                                    <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                        <span aria-hidden="true">&times;</span>
                                    </button>
                                </div>
                                <div className="modal-body">
                                    <h5>Want to display data in another time zone ?</h5>
                                    <select onChange={(e) => SetselectedTimeZone(e.target.value)} value={selectedTimeZone}>
                                        <option value="IST">IST</option>
                                        <option value="GMT">GMT</option>
                                    </select>
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" data-dismiss="modal" onClick={() => setShowTimeZoneModal(true)}>Cancel</button>
                                    {/* <button type="button" className="btn btn-primary" data-dismiss="modal" onClick={handleTimeZoneModalClick}>Apply</button> */}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* <li className="nav-item">
                        <Link to="/dashboard/settings">
                            <i className="fa-cog fas fs-5 mt-2 mx-2 pt-1 text-dark"></i>
                        </Link>
                    </li> */}

                    <li className="nav-item">
                        <a className="nav-link" data-widget="fullscreen" href="#" role="button">
                            <i className="fas fa-expand-arrows-alt"></i>
                        </a>
                    </li>


                    <li className="nav-item navbar-dropdown dropdown-user dropdown ml-2">
                        <a className="nav-link dropdown-toggle hide-arrow p-0" href="#" data-bs-toggle="dropdown" aria-expanded="false">
                            <div className="avatar avatar-online">
                                <img src={require('../../assets/images/profileImage.png')} alt="" className="w-px-40 h-auto rounded-circle" />
                            </div>
                        </a>
                        <ul className="dropdown-menu dropdown-menu-end mt-3 py-2" data-bs-popper="static">
                            <li>
                                <div className="dropdown-item pb-2 mb-1 waves-effect">
                                    <div className="d-flex align-items-center">
                                        <div className="flex-shrink-0 me-2 pe-1">
                                            <div className="avatar avatar-online">
                                                <img src={require('../../assets/images/profileImage.png')} alt="" className="w-px-40 h-auto rounded-circle" />
                                            </div>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h6 className="mb-0">{loginData?.name}</h6>
                                            <small className="text-muted">{loginData?.email}</small>
                                        </div>
                                    </div>
                                </div>
                            </li>
                            {/* <li>
                                <div className="dropdown-divider my-0"></div>
                            </li> */}
                            {/* <li>
                                <div className="dropdown-item waves-effect">
                                    <i className="mdi mdi-account-outline me-1 mdi-20px"></i>
                                    <span className="align-middle">My Profile</span>
                                </div>
                            </li>
                            <li>
                                <div className="dropdown-item waves-effect">
                                    <i className="mdi mdi-cog-outline me-1 mdi-20px"></i>
                                    <span className="align-middle">Settings</span>
                                </div>
                            </li> */}
                            {/* <li>
                                <a className="dropdown-item waves-effect" href="pages-account-settings-billing.html">
                                    <span className="d-flex align-items-center align-middle">
                                        <i className="flex-shrink-0 mdi mdi-credit-card-outline me-1 mdi-20px"></i>
                                        <span className="flex-grow-1 align-middle ms-1">Billing</span>
                                        <span className="flex-shrink-0 badge badge-center rounded-pill bg-danger w-px-20 h-px-20">4</span>
                                    </span>
                                </a>
                            </li> */}
                            <li>
                                <div className="dropdown-divider"></div>
                            </li>
                            {
                                userRights?.Profile?.register_device === "yes" ?
                                    <li>
                                        <Link to="/auth/device_register" className="dropdown-item">
                                            <span>Register a host </span>
                                        </Link>
                                    </li> : ''
                            }
                            {
                                userRights?.Profile?.register_partner === "yes" ?
                                    <>
                                        <li>
                                            <Link to="/auth/partner_register" className="dropdown-item">
                                                <span>Register a partner </span>
                                            </Link>
                                        </li>
                                        <li>
                                            <div className="dropdown-divider my-1"></div>
                                        </li>
                                    </>
                                    : ''}

                            <li>
                                <div className="dropdown-item font-weight-bold text-danger waves-effect cursor-pointer" onClick={Signout}>
                                    <span className="align-middle">Log Out</span>
                                </div>
                            </li>
                        </ul>
                    </li>

                </ul>
            </nav>

            <div className="d-flex mb-2 main-header dashboard-content navbar-white navbar-light text-right justify-content-between">
                <div className='partner-head-block'>
                    {partnerdetails?.partnername &&
                        <>
                            <div className='partnerfilter ml-4 mt-2 text-left'>
                                <p className='mb-0'><b>Time Zone : </b>{DefaultTimeZone}</p>
                                <p className='mb-0'><b>Partner : </b>{partnerdetails?.partnername}</p>
                                {pathname === '/dashboard/Home' && loginData?.type != "partner" && <p className="text-primary mb-0" style={{ cursor: "pointer" }} onClick={() => setpartnerSelectModal(true)}>Change Partner</p>}
                            </div>
                            {/* {
                                (Object.keys(dataFilters).length !== 0) &&
                                <div className='mt-2'>
                                    <p className="text-primary mb-0 " style={{ cursor: "pointer" }} onClick={showLoading}>View Selected Hosts List </p>
                                </div>
                            } */}
                        </>
                    }
                </div>


                <div className='d-flex'>
                    {
                        (Object.keys(dataFilters).length !== 0) &&
                        <div className='mt-2'>
                            <button className='btn bg-primary text-white font-weight-bold btn-mm' onClick={showLoading}>View Selected Hosts List</button>
                        </div>
                    }
                    {
                        pathname !== '/dashboard/PartnerListing' && pathname !== '/dashboard/DeviceListing' ?
                            <div className="mt-2 nav-item flex-fill text-center">
                                <SidebarDrawer partnerDetails={partnerdetails} />
                            </div>
                            : ''
                    }
                    {
                        <div className=" mt-2 mt-sm-0 py-2 pr-1" style={{ "flex": "auto" }}>
                            <MyDateRangePicker picker={getSelectedRange} buttonshowpicker={showDatepicker} />
                            <div className="d-flex align-items-center">
                                <button className='btn btn-secondary header-btn' onClick={() => setshowDatepicker(!showDatepicker)}>
                                    <FontAwesomeIcon icon={faCalendarDays} className="mr-2" /> Select Date Range</button>
                                <FontAwesomeIcon icon={faInfoCircle} className="ml-3 text-secondary"
                                    style={{ cursor: 'pointer', fontSize: '20px' }} onClick={() => setInfoModalOpen(true)} />
                            </div>
                            <p className='pr-4 font-weight-bold mb-0 text-muted'> {DateRange !== '' ? moment(new Date(DateRange?.startDate)).format('DD-MM-YYYY') + '  to  ' + moment(new Date(DateRange?.endDate)).format('DD-MM-YYYY') : ''}</p>
                        </div>
                        // : ''
                    }
                </div>

            </div>

            {/* ************************************************************************************************************************ */}
            {/* //////////////////////////////Modals code below only /////////////////////////////////////////////////////////////////// */}
            <Modal
                title="Select Partner details for reports"
                centered
                closable={false}
                open={partnerSelectModal}
                maskClosable={false}
                footer={[
                    <Button
                        key="ok"
                        type="primary"
                        onClick={() => getselectedpartner()}>
                        Apply
                    </Button>
                ]}
            >
                <p className='mb-1 mt-3 ml-1' style={{ fontSize: "12px" }}>Reports will display only the selected partner</p>
                {partnerList && <Select
                    showSearch
                    placeholder="Select Partner"
                    optionFilterProp="label"
                    value={selectedpartnerdetails.partnerid == "" ? 'Select a partner' : selectedpartnerdetails.partnerid}
                    onChange={(value, option) => {
                        setselectedpartnerdetails({
                            partnerid: value,
                            partnername: option.label
                        });
                    }}
                    options={partnerList?.map((list) => {
                        return {
                            value: list?.partnerId,
                            label: list?.partnerName,
                        }
                    })}
                />}
                <div className='mt-3'>
                    <p className='mb-1 ml-1' style={{ fontSize: "12px" }}>Select Time zone to display DATE TIME Format <b>(Default : IST)</b> </p>
                    <Select
                        showSearch
                        placeholder="Select TimeZone"
                        optionFilterProp="label"
                        value={DefaultTimeZone}
                        onChange={(e) => UPDATE_TIME_ZONE(e)}
                        options={[{
                            value: 'IST',
                            label: 'IST'
                        }, {
                            value: 'UTC',
                            label: 'UTC'
                        }]}
                    />
                </div>
            </Modal>

            <Modal
                title={<p>Filtered Host Lists </p>}
                footer={
                    <Button type="primary" onClick={() => setOpen(false)}>
                        Ok
                    </Button>
                }
                loading={loading}
                open={open}
                onCancel={() => setOpen(false)} >

                <p><b>Partner Name : </b>{partnerdetails?.partnername}</p>
                <p><b>Host Lists  </b></p>
                <ul>
                    {
                        (Object.keys(dataFilters).length !== 0) &&
                        dataFilters?.selectedDeviceId?.map((list) => {
                            return <li key={list}>{list}</li>
                        })
                    }
                </ul>
            </Modal>

            <Modal
                title="Information"
                open={infoModalOpen}
                onCancel={() => setInfoModalOpen(false)}
                footer={[
                    <Button key="ok" type="primary" onClick={() => setInfoModalOpen(false)}>
                        OK
                    </Button>
                ]}
            >
                <p className="mt-3 mb-1" style={{ fontSize: '15px' }}>Date range picker will fetch data on the basis of <b>User_Interaction_Time</b> when the entry is captured in the host.</p>
            </Modal>

        </>
    )
}
