import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Datatablefile } from '../../Vendor/Datatablefile'
import { GET_OTHERS_EVENTS } from '../../config/events_functions'


const formatEventValue = (val) => {
  if (!val) return val;
  return String(val)
    .split('_')
    .map((word) =>
      word
        ? word
            .split(' ')
            .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ''))
            .join(' ')
        : ''
    )
    .join('_');
};

export const OtherLogs = () => {
  const [otherLogsdata, setotherLogsdata] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);
  const [Subject, setSubject] = useState([])
  const [columnFilters, setColumnFilters] = useState({})

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    type: 'otherLogs',
    heading: `
      <div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <h5 class='mb-0 font-weight-bold' style="color: #0d6efd;">Other Logs --</h5> 
          <span class="badge badge-primary" style="font-size: 13px;">Total : ${PaginationTotalCount}</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 15px; font-size: 13px; color: #495057; margin-top: 6px;">
          <span><b>Home Page Visit :</b> ${otherLogsdata?.filter(i => i.subject?.toLowerCase() === "home").length}</span>
          <span><b>Flight Info :</b> ${otherLogsdata?.filter(i => i.subject?.toLowerCase() === "flight_info").length}</span>
          <span><b>Magazines :</b> ${otherLogsdata?.filter(i => i.subject?.toLowerCase() === "magazine").length}</span>
          <span><b>Cityscapes :</b> ${otherLogsdata?.filter(i => i.subject?.toLowerCase() === "cityscape").length}</span>
        </div>
      </div>`,
    tableData: otherLogsdata,
    spinnerVisible: false,
    titles: ['Id','Device Id', 'Flight no','Source', 'Destination', 'Event', 'Event Type', 'Particulars', 'User Id', 'User Mac', 'Duration', 'Sync Type', 'User Interaction Time', 'Device Sync Time', 'User Device', 'Host on&off time'],
    dataIndexes: ['id','host_id','flight_no', 'source', 'destination', 'event', 'name', 'subject', 'userId','user_mac','duration', 'sync_type', 'host_entry_time', 'createdAt', 'device_type', 'host_onOffTime'],
    hiddenDataIndexes:['id','host_onOffTime'],
    paginationDetails: PaginationTotalCount,
    subjects: Subject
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
    GET_OTHERS_EVENTS(body)
      .then((resp) => {
        if (resp?.status === 200) {
          setotherLogsdata(resp?.data?.data)
          setSubject(resp?.data?.subjects)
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

      GET_OTHERS_EVENTS(body)
        .then((resp) => {
          if (resp?.status === 200) {
            const formattedData = resp?.data?.data?.map((item) => ({
              ...item,
              event: formatEventValue(item?.event),
              subject: formatEventValue(item?.subject),
            }));
            setFullCSVRawData(formattedData)
            resolve(formattedData)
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
