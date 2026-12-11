import React, { useCallback, useEffect, useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { useSelector } from 'react-redux'
import { GET_ADS_EVENTS, GET_ADS_LEADS } from '../../../config/events_functions'

export const AdsLead = () => {
  const [adsData, setadsData] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails= useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    // <b style="margin-left: 2em;">Clicks :</b> ${adsData?.filter((item) => (item.event === 'Click') || (item.event === 'click')).length}
    type: 'ads',
    heading: `
    <b>Total : </b>${PaginationTotalCount}
    `,
    // <b style="margin-left: 2em;">Play :</b> ${adsData?.filter((item) => item.event === 'play').length}
    // <b style="margin-left: 2em;">Viewall :</b> ${adsData?.filter((item) => item.event === 'viewall').length}
    tableData: adsData,
    spinnerVisible: false,
    titles: ['Id', 'Ad Name', 'Device Id', 'Ad Type', 'Form', 'Source', 'Destination', 'User Interaction Time', 'Device Sync Time', 'User Device'],
    hiddenDataIndexes:['id'],
    dataIndexes: ['id', 'ad_name', 'host_id', 'type', 'form_details', 'source', 'destination', 'host_entry_time', 'createdAt', 'device_type'],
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

    if (dataFilters && dataFilters?.selectedDeviceId) {
      body.filter.host_id = dataFilters?.selectedDeviceId
    }

    tabledata["spinnerVisible"] = true
    GET_ADS_LEADS(body)
      .then((resp) => {
        if (resp?.status === 200) {

          let adsData = resp?.data?.data
          const enriched = adsData.map(item => {
            let form_details = {};
            try {
              form_details = JSON.parse(item.form_details || '{}');
            } catch {
              console.warn('Invalid JSON in description', item);
            }
            return {
              ...item,
              mobile: form_details.mobile,
            };
          });


          setadsData(enriched)
          tabledata["spinnerVisible"] = false

          setPaginationTotalCount(resp?.data?.data.length)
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
