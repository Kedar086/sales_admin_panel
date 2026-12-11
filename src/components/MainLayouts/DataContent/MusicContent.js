import React, { useEffect,useCallback, useState } from 'react'
import { Datatablefile } from '../../../Vendor/Datatablefile'
import { GET_ALL_LISTED_MUSICS } from '../../../config/content_function'


export const MusicContent = () => {

  const [musicsdata, setmusicsdata] = useState([])

  const tabledata = {
    type: 'Musics',
    heading: `
  <b>Total Entry : </b>${musicsdata?.length}
  <b style="margin-left: 2em;">Active :</b> ${musicsdata?.filter((item) => (item.status === 1)).length}
  <b style="margin-left: 2em;">Inactive :</b> ${musicsdata?.filter((item) => item.status === 0).length}
  `,
    tableData: musicsdata,
    spinnerVisible: false,
    titles: ['Id', 'Name', 'Status', 'Album', 'Start Date', 'End Date'],
    dataIndexes: ['id', 'title', 'status', 'album', 'start_date', 'end_date']
  }


  const reloadResponse = useCallback(() => {
    tabledata["spinnerVisible"] = true
    GET_ALL_LISTED_MUSICS()
      .then((resp) => {
        console.log(resp)
        if (resp?.code === 200) {
          setmusicsdata(resp?.data)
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
