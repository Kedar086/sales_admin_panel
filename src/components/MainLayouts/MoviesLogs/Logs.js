import React, { useCallback, useEffect, useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { useSelector } from 'react-redux'
import { GET_MOVIES_EVENTS } from '../../../config/events_functions'

export const Logs = () => {
  const [moviedata, setmoviedata] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);
  const [columnFilters, setColumnFilters] = useState({});

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    type: 'movies',
    heading: `
      <div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <h5 class='mb-0 font-weight-bold' style="color: #0d6efd;">Movies Logs --</h5> 
          <span class="badge badge-primary" style="font-size: 13px;">Total : ${PaginationTotalCount}</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 15px; font-size: 13px; color: #495057; margin-top: 6px;">
          <span><b>Clicks :</b> ${moviedata?.filter((item) => (item.event === 'Click') || (item.event === 'click')).length}</span>
          <span><b>Play :</b> ${moviedata?.filter((item) => item.event === 'play').length}</span>
          <span><b>Viewall :</b> ${moviedata?.filter((item) => item.event === 'viewall').length}</span>
        </div>
      </div>
    `,
    tableData: moviedata,
    spinnerVisible: false,
    titles: ['Id', 'Device Id','Flight no',  'Event',  'Event Type', 'Source', 'Destination', 'Play Duration','User Id' , 'User Mac',  'User Interaction Time','Device Sync Time','Sync Type',  'User Device'],
    hiddenDataIndexes:['id'],
    dataIndexes: ['id', 'host_id','flight_no',  'event',  'name', 'source', 'destination', 'duration','userId' , 'user_mac',  'host_entry_time', 'createdAt','sync_type',  'device_type'],
    paginationDetails: PaginationTotalCount
  }

  const LoadContent = (pagenum = {
    current: 1,
    pageSize: 1000,
  }) => {
    const body = {
      "pageNo": pagenum?.current,
      "pageSize": pagenum?.pageSize,
      "filter": {
        "startDate": DateRange?.startDate,
        "endDate": DateRange?.endDate,
        "where": columnFilters
      }
    }

    if (loginTypeval === 'partner') {
      body.filter.partnerId = partnerdetails?.partnerid
    }


    if (dataFilters && dataFilters?.selectedDeviceId) {
      body.filter.host_id = dataFilters?.selectedDeviceId
    }

    tabledata["spinnerVisible"] = true
    GET_MOVIES_EVENTS(body)
      .then((resp) => {
        if (resp?.status === 200) {
          setmoviedata(resp?.data?.data)
          tabledata["spinnerVisible"] = false

          setPaginationTotalCount(resp?.data?.totaldata)
        }
      })
      .catch((err) => console.log("Data not found Msg :", err))
  }

  useEffect(() => {
    LoadContent()
  }, [DateRange, dataFilters, columnFilters])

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
          "where": columnFilters
        },
        "csv": true
      }

      if (loginTypeval === 'partner') {
        body.filter.partnerId = partnerdetails?.partnerid
      }

      if (dataFilters && dataFilters?.selectedDeviceId) {
        body.filter.host_id = dataFilters?.selectedDeviceId
      }

      GET_MOVIES_EVENTS(body)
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
      <Datatablefile data={tabledata} paginationCallback={paginationObj} callbackLoadFilteredLogs={(filters) => setColumnFilters(filters)} onCSVDownload={handleCSVDownload} fullCSVRawData={fullCSVRawData} />
    </>

  )
}
