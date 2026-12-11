import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { App } from '../App';
import { Login } from '../pages/auth/Login';
import { Register } from '../pages/auth/Register';
import { Forgotpassword } from '../pages/auth/Forgotpassword';
import { Recoverpassword } from '../pages/auth/Recoverpassword';
import { Device_register } from '../pages/device/Device_register';
import { Partner_register } from '../pages/partner/Partner_register';
import { ProtectedRoute } from '../utils/ProtectedRoute';
import { Dashboard } from '../components/MainLayouts/Dashboard';
import { MoviesLogs } from '../components/MainLayouts/MoviesLogs';
import { GamesLogs } from '../components/MainLayouts/GamesLogs';
import { MusicLogs } from '../components/MainLayouts/MusicLogs';
import { TvshowsLogs } from '../components/MainLayouts/TvshowsLogs';
import { DeviceListing } from '../components/MainLayouts/Listing/DeviceListing';
import { PartnerListing } from '../components/MainLayouts/Listing/PartnerListing';
import { SurveyFeedback } from '../components/MainLayouts/CabinCrewForms/SurveyFeedback';
import { DashboardHome } from '../components/MainLayouts/Dashboard/DashboardHome';
import { useSelector } from 'react-redux';
import { GamesContent } from '../components/MainLayouts/DataContent/GamesContent';
import { MoviesContent } from '../components/MainLayouts/DataContent/MoviesContent';
import { MusicContent } from '../components/MainLayouts/DataContent/MusicContent';
import { TvshowsContent } from '../components/MainLayouts/DataContent/TvshowsContent';
import { OtherLogs } from '../components/MainLayouts/OtherLogs';
import { PlatformUsers } from '../components/MainLayouts/PlatformUsers';
import { AdsLogs } from '../components/MainLayouts/AdsLogs';
import { HostReports } from '../components/MainLayouts/HostReports';
import { UserJourney } from '../components/MainLayouts/UserJourney';
import { GraphsRepresent } from '../components/MainLayouts/GraphsRepresent';
import { RetailsLogs } from '../components/MainLayouts/RetailsLogs';
import { CrewLogs } from '../components/MainLayouts/CrewLogs';
import { Display_activity } from '../components/MainLayouts/DisplayActivity';
import { RetailOrdersHistory } from '../components/MainLayouts/Retail/RetailOrdersHistory';
import { MallLogs } from '../components/MainLayouts/Retail/MallLogs';
import { FoodLogs } from '../components/MainLayouts/Retail/FoodLogs';
import { HostSettings } from '../components/MainLayouts/HostSettings';


export const RoutePath = () => {

  const LoginType = useSelector((state) => state.AuthSlice.loginType)

  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* /////////// Auth Routes ////////////////////////////// */}

          <Route path='/' element={<Login />} />
          <Route path='/auth' element={<App />}>
            <Route path='login' element={<Login />} />
            <Route path="device_register" element={<ProtectedRoute><Device_register /> </ProtectedRoute>} />
            <Route path="partner_register" element={<ProtectedRoute><Partner_register /> </ProtectedRoute>} />

            <Route path="Register" element={<Register />} />
            <Route path="Forgotpassword" element={<Forgotpassword />} />
            <Route path="Recoverpassword" element={<Recoverpassword />} />
          </Route>

          {/* ///////////// Dashboard Routes//////////////// */}
          <Route path="/dashboard" element={<Dashboard />}>

            <Route path='Home' element={<ProtectedRoute><DashboardHome /></ProtectedRoute>} />

            {/* // Analytics panel routes/////////////////////////////////////////////////////////////////// */}
            {
              (LoginType === 'admin' || LoginType === 'partner') ?
                <>
                  <Route path="DeviceListing" element={<ProtectedRoute><DeviceListing /> </ProtectedRoute>} />
                  <Route path="PartnerListing" element={<ProtectedRoute><PartnerListing /> </ProtectedRoute>} />

                  <Route path="SurveyFeedback" element={<ProtectedRoute><SurveyFeedback /> </ProtectedRoute>} />

                  <Route path="AdsLogs" element={<ProtectedRoute><AdsLogs /></ProtectedRoute>} />
                  <Route path="CrewLogs" element={<ProtectedRoute><CrewLogs /></ProtectedRoute>} />
                  <Route path="MoviesLogs" element={<ProtectedRoute><MoviesLogs /></ProtectedRoute>} />
                  <Route path="GamesLogs" element={<ProtectedRoute><GamesLogs /></ProtectedRoute>} />
                  <Route path="MusicLogs" element={<ProtectedRoute><MusicLogs /></ProtectedRoute>} />
                  <Route path="TvshowsLogs" element={<ProtectedRoute><TvshowsLogs /></ProtectedRoute>} />
                  <Route path="otherLogs" element={<ProtectedRoute><OtherLogs /></ProtectedRoute>} />
                  <Route path="mallLogs" element={<ProtectedRoute><MallLogs /></ProtectedRoute>} />
                  <Route path="foodLogs" element={<ProtectedRoute><FoodLogs /></ProtectedRoute>} />
                  <Route path="user_connections" element={<ProtectedRoute><PlatformUsers /></ProtectedRoute>} />
                  <Route path="HostReport" element={<ProtectedRoute><HostReports /></ProtectedRoute>} />
                  <Route path="Display_activity" element={<ProtectedRoute><Display_activity /></ProtectedRoute>} />
                  <Route path="UserJourney" element={<ProtectedRoute><UserJourney /></ProtectedRoute>} />
                  <Route path="GraphAnalysis" element={<ProtectedRoute><GraphsRepresent /></ProtectedRoute>} />
                  <Route path="RetailsLogs" element={<ProtectedRoute><RetailsLogs /></ProtectedRoute>} />
                  <Route path="RetailOrders" element={<ProtectedRoute><RetailOrdersHistory /></ProtectedRoute>} />
                  <Route path="HostSettings" element={<ProtectedRoute><HostSettings /></ProtectedRoute>} />

                  {/* //content to enable disable movies and all */}
                  <Route path="MoviesContent" element={<ProtectedRoute><MoviesContent /></ProtectedRoute>} />
                  <Route path="GamesContent" element={<ProtectedRoute><GamesContent /></ProtectedRoute>} />
                  <Route path="MusicContent" element={<ProtectedRoute><MusicContent /></ProtectedRoute>} />
                  <Route path="TvshowsContent" element={<ProtectedRoute><TvshowsContent /></ProtectedRoute>} />
                </> : ''
            }
          </Route>
        </Routes>
      </BrowserRouter>

    </>
  );
};