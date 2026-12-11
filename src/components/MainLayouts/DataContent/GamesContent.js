import React, { useCallback, useEffect, useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { GET_ALL_LISTED_GAMES } from '../../../config/content_function'


export const GamesContent = () => {

  const [gamesdata, setgamesdata] = useState([])

  const tabledata = {
    type: 'Games',
    heading: `
  <b>Total Entry : </b>${gamesdata?.length}
  <b style="margin-left: 2em;">Active :</b> ${gamesdata?.filter((item) => (item.status === 1)).length}
  <b style="margin-left: 2em;">Inactive :</b> ${gamesdata?.filter((item) => item.status === 0).length}
  `,
    tableData: gamesdata,
    spinnerVisible: false,
    titles: ['Id', 'Name', 'Status', 'Start Date', 'End Date'],
    dataIndexes: ['id', 'title', 'status', 'start_date', 'end_date']
  }

  const reloadResponse = useCallback(() => {
    tabledata["spinnerVisible"] = true
    GET_ALL_LISTED_GAMES()
      .then((resp) => {
        console.log(resp)
        if (resp?.code === 200) {
          setgamesdata(resp?.data)
          tabledata["spinnerVisible"] = false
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
