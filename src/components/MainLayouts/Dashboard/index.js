import React, { useEffect } from 'react'
import { Header } from '../../Header'
import { Sidebar } from '../../Sidebar'
import { Footer } from '../../Footer'
import { Outlet, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import '../../../assets/scss/main.css';

export const Dashboard = () => {
    const isAuthenticated = useSelector((state) => state.AuthSlice.isLogin);
    const loginData = useSelector((state) => state.AuthSlice.loginData)

    const history = useLocation()

    useEffect(() => {
    //   const body = document.body;
    //   body.classList.add('sidebar-mini', 'layout-fixed', 'sidebar-closed', 'sidebar-collapse');

    //   const sidebarMenu = document.getElementsByClassName('sidebar')[0]
    //   sidebarMenu.classList.add('os-host', 'os-theme-light', 'os-host-resize-disabled', 'os-host-scrollbar-horizontal-hidden', 'os-host-transition', 'os-host-overflow', 'os-host-overflow-y')


    }, [history]);
  
    return (
        <>
            <React.Fragment>
                                <>
                                    {isAuthenticated && <Header />}
                                    {isAuthenticated && <Sidebar />}
                                    <Outlet />
                                    {isAuthenticated && <Footer />}
                                </>
            </React.Fragment>
        </>
    )
}
