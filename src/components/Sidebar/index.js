import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import logo from "../../assets/images/logo_aerohub.png";
import {
  faVideo,
  faTv,
  faMusic,
  faGamepad,
  faCommentDots,
  faMobileScreen,
  faHandshake,
  faHouse,
  faBookOpenReader,
  faXmark,
  // faUsers,
  faRectangleAd,
  faChartSimple,
  faServer,
  faUser,
  faBagShopping,
  faBatteryThreeQuarters,
  faUtensils,
  faCartShopping,
  faBurger,
  faFileImport,
  // faGear,
} from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useLocation } from "react-router-dom";

export const Sidebar = () => {
  const [pageroute, setpageroute] = useState(window.location.pathname);
  const selector = useSelector((state) => state.AuthSlice.userAccess);
  const [userRights, setuserRights] = useState(false);

  const location = useLocation();

  useEffect(() => {
    setpageroute(location.pathname);
  }, [location.pathname]);

  useEffect(() => {
    let parsedData = selector;
    if (typeof selector === "string") {
      parsedData = JSON.parse(selector);
    }
    setuserRights(parsedData?.Leftsidebar);
  }, []);

  return (
    <>
      <aside className="main-sidebar elevation-4 sidebar-modern">
        <FontAwesomeIcon
          icon={faXmark}
          className="closeMark"
          id="closeMark"
          onClick={() => window.toggleBodyClass()}
        />
        {/* <aside className="main-sidebar sidebar-dark-primary elevation-4"> */}

        <Link to="/dashboard/Home" className="brand-link">
          <img
            src={logo}
            alt="Aerohub Logo"
            className="brand-image"
            style={{ opacity: ".8" }}
          />
          {/* <span className="brand-text">Aerohub</span> */}
        </Link>

        <div className="sidebar">
          <div className="sidebar-panel">
            <div className="sidebar-panel-icon">
              <FontAwesomeIcon icon={faChartSimple} />
            </div>
            <div className="nav-item">
              <p className="sidebar-panel-label">Control Hub</p>
              <span className="sidebar-panel-value">Live content control</span>
            </div>
          </div>

          <nav className="mt-2 pb-5">
            <div className="nav-section-title">Main menu</div>
            <ul
              className="nav nav-pills nav-sidebar flex-column sidebar-nav-list"
              data-widget="treeview"
              role="menu"
              data-accordion="false"
            >
              {/* <li className="nav-item menu-open"> */}

              <li className="nav-item">
                <Link
                  to="/dashboard/Home"
                  className={`${pageroute === "/dashboard/Home" ? "active-menu-item" : ""} nav-link`}
                >
                  <FontAwesomeIcon icon={faHouse} />
                  <p> Dashboard </p>
                </Link>
              </li>

              {userRights?.device_listing === "yes" ? (
                <li className="nav-item">
                  <Link
                    to="/dashboard/DeviceListing"
                    className={`${pageroute === "/dashboard/DeviceListing" ? "active-menu-item" : ""} nav-link`}
                  >
                    <FontAwesomeIcon icon={faMobileScreen} />
                    <p>Device Listing</p>
                  </Link>
                </li>
              ) : (
                ""
              )}
              {userRights?.partner_listing === "yes" ? (
                <li className="nav-item">
                  <Link
                    to="/dashboard/PartnerListing"
                    className={`${pageroute === "/dashboard/PartnerListing" ? "active-menu-item" : ""} nav-link`}
                  >
                    <FontAwesomeIcon icon={faHandshake} />
                    <p>Partner Listing</p>
                  </Link>
                </li>
              ) : (
                ""
              )}
              {userRights?.DataContentList === "yes" ? (
                <>
                  <a
                    className="nav-item nav-link dropdown-link position-relative formsMenu"
                    style={{ marginLeft: "-7px" }}
                    data-bs-toggle="collapse"
                    href="#dataContent"
                    role="button"
                    aria-expanded={`${pageroute === "/dashboard/MoviesContent" ||
                      pageroute === "/dashboard/TvshowsContent" ||
                      pageroute === "/dashboard/MusicContent" ||
                      pageroute === "/dashboard/GamesContent"
                      ? true
                      : false
                      }`}
                    aria-controls="dataContent"
                  >
                    <i className="nav-icon fas fa-folder"></i>
                    <p>
                      Data Content
                      <i
                        className="fas fa-angle-left right angleArrow"
                        style={{ top: ".7rem", fontSize: "1.1rem" }}
                      ></i>
                    </p>
                  </a>

                  <div
                    className={`collapse multi-collapse ${pageroute === "/dashboard/MoviesContent" ||
                      pageroute === "/dashboard/TvshowsContent" ||
                      pageroute === "/dashboard/MusicContent" ||
                      pageroute === "/dashboard/GamesContent"
                      ? "yes"
                      : ""
                      }`}
                    id="dataContent"
                  >
                    <ul className="card-body collpaseMenuItem pt-2 list-unstyled">
                      {userRights?.DataContent?.movies === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/MoviesContent"
                            className={`${pageroute === "/dashboard/MoviesContent" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faVideo} />
                            <p>Movies</p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.DataContent?.tvshows === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/TvshowsContent"
                            className={`${pageroute === "/dashboard/TvshowsContent" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faTv} />
                            <p>Tvshows</p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.DataContent?.musics === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/MusicContent"
                            className={`${pageroute === "/dashboard/MusicContent" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faMusic} />
                            <p>Music </p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.DataContent?.games === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/GamesContent"
                            className={`${pageroute === "/dashboard/GamesContent" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faGamepad} />
                            <p>Games</p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                    </ul>
                  </div>
                </>
              ) : (
                ""
              )}

              {/* <li className="nav-item">
                                <Link to="/dashboard/user_connections" className={`${pageroute === '/dashboard/user_connections' ? 'active-menu-item' : ''} nav-link`}>
                                    <FontAwesomeIcon icon={faUsers} />
                                    <p>
                                        Platform Users
                                    </p>
                                </Link>
                            </li> */}

              {userRights?.LogsReport === "yes" ? (
                <>
                  <a
                    className="nav-item nav-link dropdown-link position-relative formsMenu"
                    style={{ marginLeft: "-7px" }}
                    data-bs-toggle="collapse"
                    href="#dataLogs"
                    role="button"
                    aria-expanded={`${pageroute === "/dashboard/AdsLogs" ||
                      pageroute === "/dashboard/MoviesLogs" ||
                      pageroute === "/dashboard/TvshowsLogs" ||
                      pageroute === "/dashboard/MusicLogs" ||
                      pageroute === "/dashboard/GamesLogs" ||
                      pageroute === "/dashboard/otherLogs"
                      ? true
                      : false
                      }`}
                    aria-controls="dataLogs"
                  >
                    <FontAwesomeIcon icon={faChartSimple} className="ml-2" />
                    <p>
                      Data Reports
                      <i
                        className="fas fa-angle-left right angleArrow"
                        style={{ top: ".7rem", fontSize: "1.1rem" }}
                      ></i>
                    </p>
                  </a>

                  <div
                    className={`collapse multi-collapse ${pageroute === "/dashboard/AdsLogs" ||
                      pageroute === "/dashboard/MoviesLogs" ||
                      pageroute === "/dashboard/TvshowsLogs" ||
                      pageroute === "/dashboard/MusicLogs" ||
                      pageroute === "/dashboard/GamesLogs" ||
                      pageroute === "/dashboard/otherLogs" ||
                      pageroute === "/dashboard/mallLogs" ||
                      pageroute === "/dashboard/foodLogs" ||
                      pageroute === "/dashboard/crewLogs"
                      ? "yes show"
                      : ""
                      }`}
                    id="dataLogs"
                  >
                    <ul className="card-body collpaseMenuItem pt-2 list-unstyled">
                      {userRights?.adslogs === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/AdsLogs"
                            className={`${pageroute === "/dashboard/AdsLogs" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faRectangleAd} />
                            <p> Ads </p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.movieslogs === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/MoviesLogs"
                            className={`${pageroute === "/dashboard/MoviesLogs" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faVideo} />
                            <p> Movies </p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.tvShowslogs === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/TvshowsLogs"
                            className={`${pageroute === "/dashboard/TvshowsLogs" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faTv} />
                            <p> TV Shows </p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.musiclogs === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/MusicLogs"
                            className={`${pageroute === "/dashboard/MusicLogs" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faMusic} />
                            <p> Music </p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.gameslogs === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/GamesLogs"
                            className={`${pageroute === "/dashboard/GamesLogs" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faGamepad} />
                            <p>Games </p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}

                      {userRights?.retailTab === "yes" ? (
                        <>
                          <a
                            className="nav-item nav-link dropdown-link position-relative formsMenu"
                            style={{ marginLeft: "-7px" }}
                            data-bs-toggle="collapse"
                            href="#RetailLogs"
                            role="button"
                            aria-expanded={`${pageroute === "/dashboard/mallLogs" ||
                              pageroute === "/dashboard/foodLogs"
                              ? true
                              : false
                              }`}
                            aria-controls="RetailLogs"
                          >
                            <FontAwesomeIcon icon={faCartShopping} className="ml-2" />
                            <p>
                              Retail Logs
                              <i
                                className="fas fa-angle-left right angleArrow"
                                style={{ top: ".7rem", fontSize: "1.1rem" }}
                              ></i>
                            </p>
                          </a>

                          <div
                            className={`collapse multi-collapse ${pageroute === "/dashboard/mallLogs" ||
                              pageroute === "/dashboard/foodLogs"
                              ? "yes show"
                              : ""
                              }`}
                            id="RetailLogs"
                          >
                            <ul className="card-body collpaseMenuItem pt-2 list-unstyled">
                              {userRights?.retail?.mallLogs === "yes" ? (
                                <li className="nav-item">
                                  <Link
                                    to="/dashboard/mallLogs"
                                    className={`${pageroute === "/dashboard/mallLogs" ? "active-menu-item" : ""} nav-link`}
                                  >
                                    <FontAwesomeIcon icon={faBagShopping} />
                                    <p>Mall Logs</p>
                                  </Link>
                                </li>
                              ) : (
                                ""
                              )}
                              {userRights?.retail?.foodLogs === "yes" ? (
                                <li className="nav-item">
                                  <Link
                                    to="/dashboard/foodLogs"
                                    className={`${pageroute === "/dashboard/foodLogs" ? "active-menu-item" : ""} nav-link`}
                                  >
                                    <FontAwesomeIcon icon={faBurger} />
                                    <p>Food Logs</p>
                                  </Link>
                                </li>
                              ) : (
                                ""
                              )}
                            </ul>
                          </div>
                        </>
                      ) : (
                        ""
                      )}

                      {userRights?.otherlogs === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/otherLogs"
                            className={`${pageroute === "/dashboard/otherLogs" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faBookOpenReader} />
                            <p>Others</p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                      {userRights?.otherlogs === "yes" ? (
                        <li className="nav-item">
                          <Link
                            to="/dashboard/CrewLogs"
                            className={`${pageroute === "/dashboard/CrewLogs" ? "active-menu-item" : ""} nav-link`}
                          >
                            <FontAwesomeIcon icon={faUser} />
                            <p> Crew Logs </p>
                          </Link>
                        </li>
                      ) : (
                        ""
                      )}
                    </ul>
                  </div>
                </>
              ) : (
                ""
              )}

              {userRights?.RetailOrders === "yes" ? (
                <li className="nav-item">
                  <Link
                    to="/dashboard/RetailOrders"
                    className={`${pageroute === "/dashboard/RetailOrders" ? "active-menu-item" : ""} nav-link`}
                  >
                    <FontAwesomeIcon icon={faUtensils} />
                    <p>Retail Order History</p>
                  </Link>
                </li>
              ) : (
                ""
              )}

              {userRights?.surveyFeedback === "yes" ? (
                <li className="nav-item">
                  <Link
                    to="/dashboard/SurveyFeedback"
                    className={`${pageroute === "/dashboard/SurveyFeedback" ? "active-menu-item" : ""} nav-link`}
                  >
                    <FontAwesomeIcon icon={faCommentDots} />
                    <p>Survey Feedback</p>
                  </Link>
                </li>
              ) : (
                ""
              )}

              {userRights?.hostReport === "yes" ? (
                <li className="nav-item">
                  <Link
                    to="/dashboard/HostReport"
                    className={`${pageroute === "/dashboard/HostReport" ? "active-menu-item" : ""} nav-link`}
                  >
                    <FontAwesomeIcon icon={faServer} />
                    <p>Host Report</p>
                  </Link>
                </li>
              ) : (
                ""
              )}
              {userRights?.displayAndbatteryReport === "yes" ? (
                <li className="nav-item">
                  <Link
                    to="/dashboard/Display_activity"
                    className={`${pageroute === "/dashboard/Display_activity" ? "active-menu-item" : ""} nav-link`}
                  >
                    <FontAwesomeIcon icon={faBatteryThreeQuarters} />
                    <p>Display & Battery Report</p>
                  </Link>
                </li>
              ) : (
                ""
              )}
               {userRights?.maharajaclub === "yes" ? (
              <li className="nav-item">
                <Link
                  to="/dashboard/maharajaclub-details"
                  className={`${pageroute === "/dashboard/maharajaclub-details" ? "active-menu-item" : ""} nav-link`}
                >
                  <FontAwesomeIcon icon={faUser} />
                  <p>Maharaja Club</p>
                </Link>
              </li>
               ) : (
                ""
              )}
            </ul>
          </nav>
        </div>
      </aside>
    </>
  );
};
