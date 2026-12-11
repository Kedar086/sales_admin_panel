import { useEffect, useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { useSelector } from 'react-redux'
import { GET_CREW_LOGS } from '../../../config/events_functions'

export const Logs = () => {
  const [crewData, setcrewData] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    type: 'CrewLogs',
    heading: `<div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <h5 class='mb-0 font-weight-bold' style="color: #0d6efd;">Crew Logs --</h5> 
          <span class="badge badge-primary" style="font-size: 13px;">Total : ${PaginationTotalCount}</span>
        </div>
        <div style="display: flex; flex-wrap: wrap; gap: 15px; font-size: 13px; color: #495057; margin-top: 6px;">
          <span><b>Clicks :</b> ${crewData?.filter((item) => (item.event === 'Click') || (item.event === 'click')).length}</span>
        </div>
      </div>`,
    tableData: crewData,
    spinnerVisible: false,
    titles: ['Id', 'Device Id','Event',  'Action', 'Message', 'User Name', 'Current Flight Number', 'New Flight Number','Sync Type','Updated Time', 'Device Sync Time', 'Device Info'],
    // titles: ['Id', 'Event', 'Device Id', 'Flight no', 'Action', 'Message', 'User Name', 'User Interaction Time', 'Device Sync Time', 'User Device'],
    dataIndexes: ['id','host_id', 'event',  'action_type', 'message', 'username', 'current_flight_no', 'new_flight_no','sync_type','host_entry_time', 'createdAt', 'device_type'],
   hiddenDataIndexes: ['id'],
    // dataIndexes: ['id', 'event', 'host_id', 'flight_number', 'action_type', 'message', 'username', 'host_entry_time', 'createdAt', 'device_type',],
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
      }
    }

    if (loginTypeval === 'partner') {
      body.filter.partnerId = partnerdetails?.partnerid
    }

    if (dataFilters && dataFilters?.selectedDeviceId) {
      body.filter.host_id = dataFilters?.selectedDeviceId
    }

    tabledata["spinnerVisible"] = true
    GET_CREW_LOGS(body)
      .then((resp) => {
        if (resp?.status === 200) {

          let crewData = resp?.data?.data
          const enriched = crewData.map(item => {
            let desc = {};
            try {
              desc = JSON.parse(item.description || '{}');
            } catch {
              console.warn('Invalid JSON in description', item);
            }
            if (typeof desc !== 'object') {
              desc = JSON.parse(desc);
            }
            const username = desc?.username || '';
            const message = desc?.message || '';
            const current_flight_no = desc?.flight_no || desc?.current_flight_no || 'N/A';
            const new_flight_no =  desc?.flight_number ||'N/A';

            return {
              ...item,
              username,
              message,
              current_flight_no,
              new_flight_no
            };
          });
          console.log(enriched,'dadasrhyt')
          setcrewData(enriched)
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
        "csv": true
      }

      if (loginTypeval === 'partner') {
        body.filter.partnerId = partnerdetails?.partnerid
      }

      if (dataFilters && dataFilters?.selectedDeviceId) {
        body.filter.host_id = dataFilters?.selectedDeviceId
      }

      GET_CREW_LOGS(body)
        .then((resp) => {
          if (resp?.status === 200) {
            let rawLogs = resp?.data?.data || [];
            const enriched = rawLogs.map(item => {
              let desc = {};
              try {
                desc = JSON.parse(item.description || '{}');
              } catch {
                console.warn('Invalid JSON in description', item);
              }
              if (typeof desc !== 'object') {
                desc = JSON.parse(desc);
              }
              const username = desc?.username || '';
              const message = desc?.message || '';

              return {
                ...item,
                username,
                message
              };
            });

            setFullCSVRawData(enriched)
            resolve(enriched)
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
      <Datatablefile data={tabledata} paginationCallback={paginationObj} onCSVDownload={handleCSVDownload} fullCSVRawData={fullCSVRawData} />
    </>

  )
}
