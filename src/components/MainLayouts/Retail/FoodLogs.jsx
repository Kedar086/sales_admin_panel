import React, { useEffect, useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { useSelector } from 'react-redux'
import { GET_MUSIC_EVENTS, GET_RETAIL_LOGS } from '../../../config/events_functions'

export const FoodLogs = () => {
  const [FoodData, setFoodData] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    type: 'Food',
    heading: `
    <b>Total : </b>${PaginationTotalCount}
    <b style="margin-left: 2em;">Clicks :</b> ${FoodData?.filter((item) => (item.event === 'Click') || (item.event === 'click')).length}
    <b style="margin-left: 2em;">Viewall :</b> ${FoodData?.filter((item) => item.event === 'viewall').length}
  `,
    tableData: FoodData,
    spinnerVisible: false,
    titles: ['Id', 'Device Id', 'Name', 'Event', 'Source', 'Destination', 'User Id', 'Sync Type', 'User Interaction Time', 'Device Sync Time', 'User Device'],
    hiddenDataIndexes: ['id'],
    dataIndexes: ['id', 'host_id', 'name', 'event', 'source', 'destination', 'userId', 'sync_type', 'host_entry_time', 'createdAt', 'device_type'],
    paginationDetails: PaginationTotalCount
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
      },
      "type": "food"
    }

    if (loginTypeval === 'partner') {
      body.filter.partnerId = partnerdetails?.partnerid
    }

    if (dataFilters && dataFilters?.selectedDeviceId) {
      body.filter.host_id = dataFilters?.selectedDeviceId
    }

    tabledata["spinnerVisible"] = true
    GET_RETAIL_LOGS(body)
      .then((resp) => {
        console.log(resp)
        if (resp?.status === 200) {
          setFoodData(resp?.data?.data)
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

  const [fullCSVRawData, setFullCSVRawData] = useState([]);

  const handleCSVDownload = () => {
    return new Promise((resolve) => {
      const body = {
        "filter": {
          "startDate": DateRange?.startDate,
          "endDate": DateRange?.endDate,
        },
        "type": "food",
        "csv": true
      }

      if (loginTypeval === 'partner') {
        body.filter.partnerId = partnerdetails?.partnerid
      }

      if (dataFilters && dataFilters?.selectedDeviceId) {
        body.filter.host_id = dataFilters?.selectedDeviceId
      }

      GET_RETAIL_LOGS(body)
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
    <Datatablefile data={tabledata} paginationCallback={paginationObj} onCSVDownload={handleCSVDownload} fullCSVRawData={fullCSVRawData} />
  )
}
