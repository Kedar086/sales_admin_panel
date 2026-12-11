import React, { useEffect, useCallback,useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { GET_ALL_LISTED_MOVIES } from '../../../config/content_function'


export const MoviesContent = () => {

  const [moviedata, setmoviedata] = useState([])

  const tabledata = {
    type: 'movies',
    heading: `
  <b>Total Entry : </b>${moviedata?.length}
  <b style="margin-left: 2em;">Active :</b> ${moviedata?.filter((item) => (item.status === "1")).length}
  <b style="margin-left: 2em;">Inactive :</b> ${moviedata?.filter((item) => item.status === "0").length}
  `,
    tableData: moviedata,
    spinnerVisible: false,
    titles: ['Id', 'Name', 'Status', 'Start Date', 'End Date'],
    dataIndexes: ['id', 'title', 'status', 'start_date', 'end_date']
  }


  const reloadResponse = useCallback(() => {
    
    tabledata["spinnerVisible"] = true
    GET_ALL_LISTED_MOVIES()
      .then((resp) => {
        console.log(resp)
        if (resp?.code === 200) {
          setmoviedata(resp?.data)
          tabledata["spinnerVisible"] = false

          // setresStatus(200)
        }
      })
      .catch((err) => console.log("Data not found Msg :", err))

  }, [])

  useEffect(() => {
    reloadResponse()
  }, [])

  return (
    <div className="wrapper dashboard-bg">
      <Datatablefile data={tabledata} reloadDataTable={reloadResponse} />
    </div>
  )
}
