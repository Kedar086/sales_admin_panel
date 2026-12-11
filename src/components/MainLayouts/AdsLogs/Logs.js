import React, { useCallback, useEffect, useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { useSelector } from 'react-redux'
import { GET_ADS_EVENTS } from '../../../config/events_functions'

export const Logs = () => {
  const [adsData, setadsData] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    type: 'ads',
    heading: `
      <div style="display: flex;gap: 5px; justify-content: center; align-items: center;">
      <h6 class='mb-0 font-weight-bold' style="color: #0d6efd;">Ads Logs -- </h6>     
      <b>Total : </b>${PaginationTotalCount}
      <b style="margin-left: 1em;">Clicks :</b> ${adsData?.filter((item) => (item.event === 'Click') || (item.event === 'click')).length}
      </div>
    `,
    tableData: adsData,
    spinnerVisible: false,
    titles: ['Id', 'Event', 'Device Id', 'Flight no', 'Event Type', 'Img', 'Type', 'Play-Duration', 'Source', 'Destination', 'User Id', 'User Interaction Time', 'Device Sync Time', 'User Device', 'User Mac_ID'],
    hiddenDataIndexes:['id'],
    dataIndexes: ['id', 'event', 'host_id', 'flight_no', 'name', 'img_url', 'advertise_type', 'duration', 'source', 'destination', 'userId', 'host_entry_time', 'createdAt', 'device_type','user_mac'],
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
    GET_ADS_EVENTS(body)
      .then((resp) => {
        if (resp?.status === 200) {

          let adsData = resp?.data?.data
          const enriched = adsData.map(item => {
            let desc = {};
            try {
              desc = JSON.parse(item.description || '{}');
            } catch {
              console.warn('Invalid JSON in description', item);
            }
            return {
              ...item,
              img_url: desc.url,
              advertise_type: desc.advertise_type
            };
          });


          setadsData(enriched)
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

  return (
    <>
      <Datatablefile data={tabledata} paginationCallback={paginationObj} />
    </>

  )
}
