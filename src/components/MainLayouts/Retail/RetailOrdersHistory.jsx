import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { GET_RETAIL_ORDERS } from '../../../config/events_functions'
import { Datatablefile } from '../../../Vendor/Datatablefile'


export const RetailOrdersHistory = () => {
  const [RetailOrders, setRetailOrders] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);
  const [Subject, setSubject] = useState([])
  const [FilteredSubject, setFilteredSubject] = useState([])

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    type: 'Otherlogs',
    heading: `<p class="mb-2"><b>Total : </b>${PaginationTotalCount} </p>
    <span><b>Success : </b>${RetailOrders?.filter(i => i.order_status === "Delivered").length}</span>
    <span class="ml-3"><b>Pending : </b>${RetailOrders?.filter(i => i.order_status === "Pending").length}</span>`,
    tableData: RetailOrders,
    spinnerVisible: false,
    titles: ['Id', 'Name', 'Host', 'Type', 'Category', 'Price', 'Quantity', 'Seat', 'Food Type', 'Sync Type', 'Order', 'Payment', 'Currency', 'Flight', 'User Interaction Time', 'Source', 'Destination', 'Device Sync Time', 'User Device'],
    hiddenDataIndexes: ['id'],
    dataIndexes: ['id', 'name', 'host_id', 'type', 'category', 'price', 'quantity', 'seat_no', 'food_type', 'sync_type', 'order_status', 'payment_status', 'currency', 'flight_no', 'order_at', 'source', 'destination', 'createdAt', 'device_type'],
    paginationDetails: PaginationTotalCount,
    subjects: Subject
  }

  const LoadContent = (pagenum = {
    current: 1,
    pageSize: 20,
  }) => {
    const body = {
      "pageNo": pagenum?.current,
      "pageSize": pagenum?.pageSize,
      "filter": {
        "startDate": DateRange?.startDate,
        "endDate": DateRange?.endDate,
      }
    }

    if (loginTypeval === 'partner') {
      body.filter.partnerId = partnerdetails?.partnerid
    }

    if (dataFilters && dataFilters?.selectedDeviceId) {
      body.filter.host_id = dataFilters?.selectedDeviceId
    }

    tabledata["spinnerVisible"] = true
    GET_RETAIL_ORDERS(body)
      .then((resp) => {
        if (resp?.status === 200) {
          setRetailOrders(resp?.data?.data)
          setSubject(resp?.data?.subjects)
          tabledata["spinnerVisible"] = false

          setPaginationTotalCount(resp?.data?.totaldata)

        }
      })
      .catch((err) => console.log("Data not found Msg :", err))
  }

  useEffect(() => {
    LoadContent()
  }, [DateRange, dataFilters])


  const paginationObj = (data) => {
    setPagination(data); // Wait for the state update to complete
  };

  useEffect(() => {
    if (Object.keys(Pagination).length) {
      LoadContent(Pagination);
    }
  }, [Pagination])


  const FilteredSubjectFunc = (data) => {
    setFilteredSubject(data)
  }

  useEffect(() => {
    if (tabledata["spinnerVisible"] === false && FilteredSubject != null) {
      LoadContent()
    }
  }, [FilteredSubject])

  const [fullCSVRawData, setFullCSVRawData] = useState([]);

  const handleCSVDownload = () => {
    return new Promise((resolve) => {
      const body = {
        "filter": {
          "startDate": DateRange?.startDate,
          "endDate": DateRange?.endDate,
        },
        "csv": true
      }

      if (loginTypeval === 'partner') {
        body.filter.partnerId = partnerdetails?.partnerid
      }

      if (dataFilters && dataFilters?.selectedDeviceId) {
        body.filter.host_id = dataFilters?.selectedDeviceId
      }

      GET_RETAIL_ORDERS(body)
        .then((resp) => {
          if (resp?.status === 200) {
            setFullCSVRawData(resp?.data?.data)
            resolve(resp?.data?.data)
          } else {
            resolve(null)
          }
        })
        .catch((err) => {
          console.log("CSV fetch error:", err)
          resolve(null)
        })
    })
  }

  return (
    <>
      <Datatablefile data={tabledata} paginationCallback={paginationObj} callbackLoadFilteredLogs={FilteredSubjectFunc} onCSVDownload={handleCSVDownload} fullCSVRawData={fullCSVRawData} />
    </>

  )
}
