import React, { useEffect, useState } from 'react';
import { Button, Drawer, Space } from 'antd';
import SelectPicker from './selectPicker';
import { GET_REGISTERED_DEVICES, GET_REGISTERED_PARTNERS } from '../config/device_functions';
import { ToastContainer, toast } from 'react-toastify';
import { useDispatch, useSelector } from 'react-redux';
import { faFilter } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { alldevicesList } from '../Redux/reducers/eventlogSlice';
import { RemoveFilterData, dataFilter } from '../Redux/reducers/filterSlice';


const SidebarDrawer = (props) => {
    const [open, setOpen] = useState(false);
    const [size, setSize] = useState();
    const [Devices, SetDevices] = useState([])
    const [selectedDeviceId, setselectedDeviceId] = useState([])
    const [DefaultSelectedDevice, setDefaultSelectedDevice] = useState([])

    const dataFilters = useSelector((state) => state.filter.FilteredItems)

    const dispatch = useDispatch()

    const showDefaultDrawer = () => {
        setSize('default');
        setOpen(true);
    };

    const onClose = () => {
        setOpen(false);
    };

    const applyFilter = () => {
        let reduxObj = {}
        selectedDeviceId?.length && (reduxObj.selectedDeviceId = selectedDeviceId)
        Object.keys(reduxObj)?.length && dispatch(dataFilter(reduxObj))
        setOpen(false);
    }

    useEffect(() => {
        if (Object.keys(dataFilters).length !== 0) {
            setDefaultSelectedDevice(dataFilters?.selectedDeviceId)
        }
        else {
            setDefaultSelectedDevice([])
        }
    }, [dataFilters])


    // Load device list
    const getDeviceList = (selectorPartnerId = '', loginTypeval) => {
        GET_REGISTERED_DEVICES(selectorPartnerId, loginTypeval)
            .then((resp) => {
                if (resp?.status === 200) {
                    dispatch(alldevicesList(resp?.data?.data))
                    SetDevices(resp?.data?.data)
                }
            })
            .catch((err) => console.log("Something went wrong :", err))
    }

    useEffect(() => {
        getDeviceList(props?.partnerDetails?.partnerid, 'partner')
    }, [open])

    const selectedList = (data) => {
        setselectedDeviceId(data?.selectedValue[0])
    }

    const RemoveFilter = () => {
        dispatch(RemoveFilterData())
    }

    return (
        <>
            <ToastContainer />
            <button className='d-inline-flex align-items-center header-btn btn btn-secondary mr-2' onClick={showDefaultDrawer}>
                <FontAwesomeIcon icon={faFilter} className='mr-2' />
                Filter
            </button>
            {
                Object.keys(dataFilters)?.length !== 0 && <><p className='text-primary mr-2 ' role="button" onClick={RemoveFilter}>Remove Filter </p>
                    {/* <button type="button" class="btn btn-secondary" data-toggle="tooltip" data-placement="bottom" title="Tooltip on bottom fdfdf dfd dfd df dfd dfd">
                        <FontAwesomeIcon icon={faCircleInfo} />
                    </button> */}
                </>

            }
            <Drawer
                title={`Filter`}
                placement="right"
                size={size}
                onClose={onClose}
                open={open}
                closable={false}
                extra={
                    <Space>
                        <Button onClick={onClose}>Cancel</Button>
                        <Button type="primary" onClick={applyFilter} style={{height: '32px'}}>
                            Apply
                        </Button>
                    </Space>
                }>

                {
                    <p><b>Partner Name : </b> {props?.partnerDetails?.partnername}</p>
                }
                {/* {
                    loginTypeval === 'admin' &&
                    <div>
                        <label>Select Partner</label>
                        <SelectPicker
                            data={{ 'selectMenu': partnerList, 'Listtype': 'partner', 'defaultSelected': DefaultSelectedPartner }}
                            callbackOnchange={selectedList} />
                    </div>
                } */}

                <div className='mt-3'>
                    <label>Select Hosts</label>
                    <SelectPicker
                        data={{ 'selectMenu': Devices, 'Listtype': 'device', 'defaultSelected': DefaultSelectedDevice }}
                        callbackOnchange={selectedList}
                    />
                </div>
            </Drawer>
        </>
    );
};
export default SidebarDrawer;