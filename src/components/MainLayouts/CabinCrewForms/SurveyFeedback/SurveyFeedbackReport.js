import React, { useEffect, useState } from 'react'
import { Datatablefile } from '../../../../Vendor/Datatablefile'
import { GET_SURVEYFEEDBACK_EVENTS } from '../../../../config/form_functions'
import { useSelector } from 'react-redux'

export const SurveyFeedbackReport = () => {
  const [FeedbackData, setFeedbackData] = useState([])
  const [Pagination, setPagination] = useState({});
  const [PaginationTotalCount, setPaginationTotalCount] = useState(0);

  const DateRange = useSelector((state) => state.filter.DateRange)
  const dataFilters = useSelector((state) => state.filter.FilteredItems)

  const loginTypeval = useSelector((state) => state.AuthSlice.loginType)
  const partnerdetails = useSelector((state) => state.AuthSlice.partnerdetails)

  const tabledata = {
    type: 'survey feedback',
    heading: `<b>Total : </b>${PaginationTotalCount}`,
    tableData: FeedbackData,
    spinnerVisible: false,
    titles: ['Id', 'Flight No', 'Device Id', 'Source', 'Destination', 'Mobile', 'Email', 'Rating', 'Other', 'Feedback', 'User Interaction Time', 'Device Sync Time'],
    hiddenDataIndexes:['id'],
    dataIndexes: ['id', 'flight_number', 'host_id', 'departure_city', 'arrival_city', 'phone', 'mail', 'points', 'ratings', 'passenger_information', 'host_entry_time', 'createdAt'],
    paginationDetails: PaginationTotalCount
  }

  // Only condition for garuda IFE
  if (partnerdetails?.partnerid == "AEROAERO202505135713") {
    tabledata.dataIndexes = ['id', 'flight_number', 'host_id', 'departure_city', 'arrival_city', 'phone', 'mail', 'points', 'points', 'host_entry_time', 'createdAt']
  }

  // Condition for myanmar IFE
  if (partnerdetails?.partnerid == "AEROMYAN20260112829D") {
    tabledata.titles = ['Id', 'Flight No', 'Device Id', 'Source', 'Destination', 'Mobile', 'Email', 'Passenger Info', 'Avg Rating', 'Ratings Detail', 'Suggestions', 'User Interaction Time', 'Device Sync Time'];
    tabledata.dataIndexes = ['id', 'flight_number', 'host_id', 'departure_city', 'arrival_city', 'phone', 'mail', 'passenger_information', 'avg_rating', 'ratings', 'ratings', 'host_entry_time', 'createdAt'];
  }

  // Condition for Air India Vista Stream
  if (partnerdetails?.partnerid == "AEROAIR20260619D484") {
    tabledata.titles = ['Id', 'Flight No', 'Device Id', 'Source', 'Destination','Age Group', 'Avg Rating', 'Ratings Detail', 'Vista Interest', 'Suggestions', 'User Interaction Time', 'Device Sync Time'];
    tabledata.dataIndexes = ['id', 'flight_number', 'host_id', 'departure_city', 'arrival_city', 'passenger_information', 'avg_rating', 'ratings', 'ratings', 'ratings', 'host_entry_time', 'createdAt'];
  }

  // Condition for aeronomad IFE
  if (partnerdetails?.partnerid == "AEROAERO2025120426FB") {
    tabledata.titles = ['Id', 'Flight No', 'Device Id', 'Source', 'Destination', 'Passenger Info', 'Avg Rating', 'Ratings Detail', 'Enjoyed Sections', 'What Could Improve', 'Fly Again', 'Recommendation Stars', 'Best Part of Journey', 'Trip Purpose', 'Suggestions', 'User Interaction Time', 'Device Sync Time'];
    tabledata.dataIndexes = ['id', 'flight_number', 'host_id', 'departure_city', 'arrival_city', 'passenger_information', 'avg_rating', 'ratings', 'ratings', 'ratings', 'ratings', 'ratings', 'ratings', 'ratings', 'ratings', 'host_entry_time', 'createdAt'];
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
    GET_SURVEYFEEDBACK_EVENTS(body)
      .then((resp) => {
        if (resp?.status === 200) {
          setFeedbackData(resp?.data?.data)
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
        filter: {
          startDate: DateRange?.startDate,
          endDate: DateRange?.endDate,
        },
        csv: true,
      };

      if (loginTypeval === "partner") {
        body.filter.partnerId = partnerdetails?.partnerid;
      }

      if (dataFilters && dataFilters?.selectedDeviceId) {
        body.filter.host_id = dataFilters?.selectedDeviceId;
      }

      GET_SURVEYFEEDBACK_EVENTS(body)
        .then((resp) => {
          if (resp?.status === 200) {
            setFullCSVRawData(resp?.data?.data);
            resolve(resp?.data?.data);
          } else {
            resolve(null);
          }
        })
        .catch((err) => {
          console.log("CSV fetch error:", err);
          resolve(null);
        });
    });
  };

  return (
    <>
      <div className="">
        <Datatablefile
          data={tabledata}
          paginationCallback={paginationObj}
          onCSVDownload={handleCSVDownload}
          fullCSVRawData={fullCSVRawData}
        />
      </div>
    </>
  );
}