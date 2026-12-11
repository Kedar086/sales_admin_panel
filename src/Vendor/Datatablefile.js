import React, { useEffect, useState, useRef } from "react";
import { CSVLink } from "react-csv";
import {
  DatePicker,
  Popconfirm,
  Table,
  Tag,
  Switch,
  Modal,
  Select,
  Input,
  Button,
  Space,
  Checkbox,
  Spin,
} from "antd";
import {
  SearchOutlined,
  ReloadOutlined,
  UpOutlined,
  DownOutlined,
  EnvironmentOutlined,
  LoadingOutlined,
} from "@ant-design/icons";
import { useLocation } from "react-router-dom";
import {
  DELETE_A_DEVICE,
  DELETE_A_PARTNER,
  GET_REGISTERED_PARTNERS,
  UPDATE_A_DEVICE,
} from "../config/device_functions";
import { ToastContainer, toast } from "react-toastify";
import { Spinner } from "./Spinner";
import {
  DELETE_A_CITY,
  UPDATE_A_GAMES,
  UPDATE_A_MOVIE,
  UPDATE_A_MUSIC,
  UPDATE_A_TVSHOWS,
  GET_ALL_LISTED_ROUTE_CITIES,
} from "../config/content_function";
import { MuiltipleSelectPicker } from "./MultipleSelect";
import { convertTimeZone } from "../helper";
import { useSelector } from "react-redux";
import { GET_REPORTS_FILTERS_ITEMS } from "../config/events_functions";

const formatEventValue = (val) => {
  if (!val) return val;
  return String(val)
    .split("_")
    .map((word) =>
      word
        ? word
          .split(" ")
          .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : ""))
          .join(" ")
        : ""
    )
    .join("_");
};

export const Datatablefile = (props) => {
  const { paginationCallback = () => { } } = props;
  const { callbackLoadFilteredLogs = () => { } } = props;
  const { setcallback_EditCity = () => { } } = props;
  const { Option } = Select;
  const urlParams = useLocation();
  const toastRef = useRef(null);

  const SelectedTimeZone = useSelector(
    (state) => state.filter.SelectedTimeZone,
  );
  const StorePartnerList = useSelector(
    (state) => state.ListingSlice.partners_list,
  );
  const DateRange = useSelector((state) => state.filter.DateRange);
  const dataFilters = useSelector((state) => state.filter.FilteredItems);

  const [propsData, setPropsData] = useState([]);
  const [tableData, settableData] = useState();
  const [pathname, setpathname] = useState(urlParams?.pathname);
  const [EditRowData, setEditRowData] = useState([]);
  const [partnerList, setpartnerList] = useState([]);
  const [switchStates, setSwitchStates] = useState({});
  const [modal2Open, setModal2Open] = useState(false);
  const [statusUpdate, setstatusUpdate] = useState("");

  const [viewDetailsModalOpen, setViewDetailsModalOpen] = useState(false);
  const [editContentModalOpen, setEditContentModalOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState(null);

  const [cityList, setCityList] = useState([]);
  const [cityLoading, setCityLoading] = useState(true);

  const [targetRouteOptions, setTargetRouteOptions] = useState({
    incoming_flight: false,
    outgoing_flight: false,
    custom_route: false,
  });

  const [selectedCities, setSelectedCities] = useState({
    incoming_flight: [],
    outgoing_flight: [],
    custom_route: [],
  });

  const handleCheckboxChange = (option) => {
    setTargetRouteOptions((prev) => ({
      ...prev,
      [option]: !prev[option],
    }));
  };

  const handleCitySelect = (option, values) => {
    setSelectedCities((prev) => {
      const updatedCities = { ...prev, [option]: values };
      return updatedCities;
    });
  };

  const removeRoute = (routeString) => {
    setSelectedCities((prev) => ({
      ...prev,
      custom_route: prev.custom_route.filter(
        (r) => r.join("-") !== routeString,
      ),
    }));
  };

  const [tableParams, setTableParams] = useState({
    current: 1,
    pageSize: 20,
  });
  const [visibleColumns, setVisibleColumns] = useState(
    props?.data?.dataIndexes,
  );
  const [hiddenColumns, setHiddenColumns] = useState(
    props?.data?.hiddenDataIndexes || [],
  );

  const [showFilters, setShowFilters] = useState(true);
  const [searchText, setSearchText] = useState("");
  const [searchColumn, setSearchColumn] = useState("all");
  const [filterValues, setFilterValues] = useState({});
  const [selectedOptions, setSelectedOptions] = useState({});
  const [apiFilterItems, setApiFilterItems] = useState({});

  const handleClearAll = () => {
    setFilterValues({});
    setSelectedOptions({});
    callbackLoadFilteredLogs({});
  };

  const filteredData = (tableData || [])?.filter((item) => {
    // Column Select Filters
    const matchesFilters = Object.entries(filterValues).every(
      ([key, value]) => {
        if (!value || (Array.isArray(value) && value.length === 0)) return true;
        const itemVal = item[key];
        if (Array.isArray(value)) {
          return value.some((v) => {
            if (v === itemVal) return true;
            if (v !== null && v !== undefined && itemVal !== null && itemVal !== undefined) {
              return String(v).toLowerCase() === String(itemVal).toLowerCase();
            }
            return false;
          });
        }
        if (value !== null && value !== undefined && itemVal !== null && itemVal !== undefined) {
          return String(value).toLowerCase() === String(itemVal).toLowerCase();
        }
        return itemVal === value;
      },
    );

    return matchesFilters;
  });

  const handleChange = (id, status) => {
    setstatusUpdate({
      id: id,
      status: status,
    });
    setModal2Open(true);
  };

  const handleViewDetails = (record) => {
    setSelectedContent(record);
    setViewDetailsModalOpen(true);
  };

  const handleEditContent = (record) => {
    setSelectedContent(record);

    let newOptions = {
      incoming_flight: false,
      outgoing_flight: false,
      custom_route: false,
    };
    let newCities = {
      incoming_flight: [],
      outgoing_flight: [],
      custom_route: [],
    };

    if (record.targeted_route) {
      try {
        const parsed = record.targeted_route;
        if (parsed.destination && parsed.destination.length > 0) {
          newOptions.incoming_flight = true;
          newCities.incoming_flight = parsed.destination;
        }
        if (parsed.source && parsed.source.length > 0) {
          newOptions.outgoing_flight = true;
          newCities.outgoing_flight = parsed.source;
        }
        if (parsed.routes && parsed.routes.length > 0) {
          newOptions.custom_route = true;
          newCities.custom_route = parsed.routes.map((r) => [r.src, r.dest]);
        }
      } catch (e) {
        console.log("Error parsing targeted_route", e);
      }
    }
    console.log("newOptions", newOptions);
    console.log("newCities", newCities);

    setTargetRouteOptions(newOptions);
    setSelectedCities(newCities);

    setEditContentModalOpen(true);
  };

  const handleUpdateContent = () => {
    if (toastRef.current) {
      toast.dismiss(toastRef.current);
    }
    let updateTableName = "";
    switch (pathname) {
      case "/dashboard/MoviesContent":
        updateTableName = UPDATE_A_MOVIE;
        break;
      case "/dashboard/TvshowsContent":
        updateTableName = UPDATE_A_TVSHOWS;
        break;
      case "/dashboard/MusicContent":
        updateTableName = UPDATE_A_MUSIC;
        break;
      case "/dashboard/GamesContent":
        updateTableName = UPDATE_A_GAMES;
        break;
    }

    if (updateTableName) {
      let targetedRouteString = "";
      const hasIncoming =
        targetRouteOptions.incoming_flight &&
        selectedCities.incoming_flight.length > 0;
      const hasOutgoing =
        targetRouteOptions.outgoing_flight &&
        selectedCities.outgoing_flight.length > 0;
      const hasCustom =
        targetRouteOptions.custom_route &&
        selectedCities.custom_route.length > 0;

      if (hasIncoming || hasOutgoing || hasCustom) {
        const routeObj = {};
        if (hasCustom) {
          routeObj.routes = selectedCities.custom_route.map((r) => ({
            src: r[0],
            dest: r[1],
          }));
        } else {
          routeObj.routes = [];
        }
        if (hasOutgoing) {
          routeObj.source = selectedCities.outgoing_flight;
        } else {
          routeObj.source = [];
        }
        if (hasIncoming) {
          routeObj.destination = selectedCities.incoming_flight;
        } else {
          routeObj.destination = [];
        }
        targetedRouteString = JSON.stringify(routeObj);
      }

      const payload = {
        ...selectedContent,
        targeted_route: targetedRouteString,
      };
      updateTableName(payload)
        .then((res) => {
          if (
            res.status == 200 ||
            res.status == true ||
            res.data?.status === true ||
            res.data?.success
          ) {
            setEditContentModalOpen(false);
            if (props.reloadDataTable) props.reloadDataTable(true);
            toastRef.current = toast.success(
              res?.data?.message || "Updated successfully",
              {
                position: "top-right",
              },
            );
          } else {
            toastRef.current = toast.error("Update failed", {
              position: "top-right",
            });
          }
        })
        .catch((err) => {
          toastRef.current = toast.error("An error occurred", {
            position: "top-right",
          });
          console.log(err);
        });
    }
  };

  const updateContentstatus = () => {
    // setSwitchStates((prevState) => ({
    //   ...prevState,
    //   [statusUpdate?.id]: !prevState[statusUpdate?.id], // Toggle the state of the switch with the given ID
    // }));
    setModal2Open(false);

    if (toastRef.current) {
      toast.dismiss(toastRef.current); // Dismiss the previous toast if it exists
    }

    let UpdatePayload = {
      id: statusUpdate?.id,
      status: statusUpdate?.status == 1 ? 0 : 1,
    };
    let updateTableName = "";

    switch (pathname) {
      case "/dashboard/MoviesContent":
        updateTableName = UPDATE_A_MOVIE;
        break;

      case "/dashboard/TvshowsContent":
        updateTableName = UPDATE_A_TVSHOWS;
        break;

      case "/dashboard/MusicContent":
        updateTableName = UPDATE_A_MUSIC;
        break;

      case "/dashboard/GamesContent":
        updateTableName = UPDATE_A_GAMES;
        break;
    }

    updateTableName(UpdatePayload)
      .then((res) => {
        if (res.status == 200) {
          props.reloadDataTable(true);
          toastRef.current = toast.success(res?.data.message, {
            position: "top-right",
          });
        }
      })
      .catch((error) => {
        toastRef.current = toast.error(error, {
          position: "top-right",
        });
        console.log(error);
      });
  };

  const handleTableChange = (pagination, filters, sorter, extra) => {
    if (extra.action == "paginate") {
      paginationCallback(pagination);
      setTableParams(pagination);
    }

    // `PropsData` is useless since `pageSize` changed
    // if (pagination.pageSize !== tableParams.pageSize) {
    //   setPropsData([]);
    // }
  };

  useEffect(() => {
    GET_ALL_LISTED_ROUTE_CITIES().then((response) => {
      if (response?.code === 200) {
        const cities = response.data.map((city) => ({
          label: `${city.city_name} - ${city.terminal_code}`,
          value: city.terminal_code,
        }));
        setCityList([{ label: "All Cities", value: "all" }, ...cities]);
        setCityLoading(false);
      }
    });
  }, []);

  useEffect(() => {
    setPropsData(props?.data);
    let tabledata = props?.data?.tableData;
    if (tabledata?.length && tabledata?.[0]["createdAt"]) {
      const hasSyncDatetime = tabledata?.[0]?.["host_entry_time"];
      const hostOnOffTime = tabledata?.[0]?.["host_onOffTime"];
      const hasOrderTime = tabledata?.[0]?.["order_at"];
      const convertedData = tabledata.map((obj) => {
        return {
          ...obj,
          createdAt: convertTimeZone(obj.createdAt, SelectedTimeZone),
          ...(hasSyncDatetime && {
            host_entry_time: convertTimeZone(
              obj.host_entry_time,
              SelectedTimeZone,
            ),
          }),
          ...(hostOnOffTime && {
            host_onOffTime: convertTimeZone(
              obj.host_onOffTime,
              SelectedTimeZone,
            ),
          }),
          ...(hasOrderTime && {
            order_at: convertTimeZone(obj.order_at, SelectedTimeZone),
          }),
        };
      });
      settableData(convertedData);
    } else {
      settableData(tabledata);
    }
    setTableParams({ ...tableParams, total: props?.data?.paginationDetails });
  }, [props]);

  useEffect(() => {
    if (pathname === "/dashboard/DeviceListing") {
      if (StorePartnerList?.length) {
        setpartnerList(StorePartnerList);
      } else {
        toastRef.current = toast.error("Partner list not found", {
          position: "top-right",
        });
      }
    }
  }, []);

  const { titles, dataIndexes } = propsData;
  const [asyncCSVData, setAsyncCSVData] = useState([]);
  const [isCsvLoading, setIsCsvLoading] = useState(false);
  const csvDownloadRef = useRef();

  const lastFilterFetchRef = useRef("");

  useEffect(() => {
    if (
      pathname === "/dashboard/MoviesLogs" ||
      pathname === "/dashboard/TvshowsLogs" ||
      pathname === "/dashboard/MusicLogs" ||
      pathname === "/dashboard/GamesLogs" ||
      pathname === "/dashboard/otherLogs"
    ) {
      if (
        (pathname?.includes("Logs") || pathname?.includes("Content")) &&
        props?.data?.type &&
        showFilters
      ) {
        const columnsToFetch = titles
          ?.map((title, i) => ({ title, dataIndex: dataIndexes[i] }))
          .filter(({ dataIndex }) => {
            const idx = dataIndex;
            return (
              idx !== "id" &&
              idx !== "userId" &&
              idx !== "duration" &&
              idx !== "host_entry_time" &&
              idx !== "createdAt"
            );
          })
          .slice(0, 10)
          .map((item) => item.dataIndex);

        if (columnsToFetch?.length) {
          const body = {
            startDate: DateRange?.startDate,
            endDate: DateRange?.endDate,
            columns: columnsToFetch,
            table: props?.data?.type,
          };

          if (dataFilters?.selectedDeviceId) {
            body.host_id = dataFilters.selectedDeviceId;
          }

          // Prevent duplicate calls with same parameters
          const bodyString = JSON.stringify(body);
          if (lastFilterFetchRef.current === bodyString) {
            return;
          }
          lastFilterFetchRef.current = bodyString;

          GET_REPORTS_FILTERS_ITEMS(body)
            .then((resp) => {
              if (resp?.status === true || resp?.status === 200) {
                setApiFilterItems(resp.data?.data);
              }
            })
            .catch((err) => console.log("Error fetching filters:", err));
        }
      }
    } else {
      setShowFilters(false);
    }
  }, [
    props?.data?.type,
    DateRange,
    dataFilters,
    showFilters,
    titles,
    dataIndexes,
  ]);

  useEffect(() => {
    // Reset async data when table data (current page) changes
    setAsyncCSVData([]);
  }, [props.data.tableData]);

  const formatCSVRows = (dataRows) => {
    if (!dataRows || !titles || !dataIndexes) return [];

    let ratingKeys = [];
    if (pathname === "/dashboard/SurveyFeedback") {
      const keyset = new Set();
      dataRows.forEach((row) => {
        try {
          const parsed = JSON.parse(row.ratings || "{}");
          Object.keys(parsed).forEach((k) => {
            const excludedKeys = [
              "suggestions",
              "age_group",
              "vista_interest",
              "form_type",
            ];
            if (
              !excludedKeys.includes(k.toLowerCase()) &&
              !excludedKeys.includes(k)
            ) {
              if (
                k === "q15_receive_response" ||
                k.toLowerCase().includes("q15")
              )
                return;
              if (
                row.partner_id === "AEROAERO2025120426FB" ||
                row.partnerId === "AEROAERO2025120426FB"
              ) {
                const qNum = parseInt(k.replace(/\D/g, ""), 10);
                if (qNum >= 8 && qNum <= 15) return;
              }
              keyset.add(k);
            }
          });
        } catch (e) { }
      });
      ratingKeys = Array.from(keyset);
    }

    return dataRows.map((row) => {
      let csvRow = {};
      titles.forEach((title, i) => {
        const key = dataIndexes[i];
        let val = row[key];

        if (pathname === "/dashboard/SurveyFeedback") {
          if (title === "Passenger Info") {
            try {
              const parsed = JSON.parse(val);
              val = Object.entries(parsed)
                .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`)
                .join(" | ");
            } catch (e) { }
          } else if (title === "Age Group") {
            try {
              const parsed = JSON.parse(row.ratings || "{}");
              val = parsed.age_group || "-";
            } catch (e) {
              val = "-";
            }
          } else if (title === "Vista Interest") {
            try {
              const parsed = JSON.parse(row.ratings || "{}");
              const interests = parsed.vista_interest || [];
              val = Array.isArray(interests)
                ? interests.join(", ")
                : interests || "-";
            } catch (e) {
              val = "-";
            }
          } else if (
            [
              "Enjoyed Sections",
              "What Could Improve",
              "Fly Again",
              "Recommendation Stars",
              "Best Part of Journey",
              "Trip Purpose",
            ].includes(title)
          ) {
            try {
              const parsed = JSON.parse(row.ratings || "{}");
              let rawVal;
              if (title === "Enjoyed Sections")
                rawVal = parsed.q8_enjoyed_sections;
              else if (title === "What Could Improve")
                rawVal = parsed.q9_what_could_improve;
              else if (title === "Fly Again") rawVal = parsed.q10_fly_again;
              else if (title === "Recommendation Stars")
                rawVal = parsed.q11_recommendation_stars;
              else if (title === "Best Part of Journey")
                rawVal = parsed.q12_best_part_of_journey;
              else if (title === "Trip Purpose")
                rawVal = parsed.q13_trip_purpose;

              val = Array.isArray(rawVal)
                ? rawVal.join(", ")
                : rawVal !== undefined && rawVal !== null
                  ? String(rawVal)
                  : "-";
            } catch (e) {
              val = "-";
            }
          } else if (title === "Ratings Detail") {
            ratingKeys.forEach((rk) => {
              try {
                const parsed = JSON.parse(row.ratings || "{}");
                csvRow[`rating_${rk}`] = parsed[rk] || "-";
              } catch (e) {
                csvRow[`rating_${rk}`] = "-";
              }
            });
            return;
          } else if (title === "Suggestions") {
            try {
              const parsed = JSON.parse(val);
              val =
                parsed.suggestions ||
                parsed.q14_improvement_suggestions ||
                Object.entries(parsed).find(
                  ([k]) =>
                    k.toLowerCase() === "suggestions" ||
                    k.toLowerCase().includes("suggestion"),
                )?.[1] ||
                "-";
            } catch (e) { }
          } else if (title === "Avg Rating") {
            try {
              const parsed = JSON.parse(row["ratings"]);
              const excludedKeys = [
                "suggestions",
                "age_group",
                "vista_interest",
                "form_type",
              ];
              const values = Object.entries(parsed)
                .filter(([k, v]) => {
                  if (
                    excludedKeys.includes(k.toLowerCase()) ||
                    excludedKeys.includes(k)
                  )
                    return false;
                  if (
                    row.partner_id === "AEROAERO2025120426FB" ||
                    row.partnerId === "AEROAERO2025120426FB"
                  ) {
                    const qNum = parseInt(k.replace(/\D/g, ""), 10);
                    return qNum >= 1 && qNum <= 7;
                  }
                  return (
                    typeof v === "number" ||
                    (!isNaN(Number(v)) &&
                      typeof v !== "boolean" &&
                      !Array.isArray(v))
                  );
                })
                .map(([_, v]) => Number(v))
                .filter((v) => !isNaN(v));
              val =
                values.length > 0
                  ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(
                    1,
                  )
                  : "-";
            } catch (e) {
              val = "-";
            }
          }
        } else if (title === "Source" || title === "Destination") {
          if (title == "Source") {
            val = row?.source?.includes("|")
              ? row?.source?.split("|")[0]
              : row?.source || row?.departure_city;
          } else if (title == "Destination") {
            val = row?.destination?.includes("|")
              ? row?.destination?.split("|")[0]
              : row?.destination || row?.arrival_city;
          }
        }
        csvRow[`col_${i}`] = val;
      });
      return csvRow;
    });
  };

  const getCSVData = () => {
    return asyncCSVData.length > 0 ? asyncCSVData : formatCSVRows(tableData);
  };

  const getCSVHeaders = (dataRows = tableData) => {
    if (!titles) return [];

    let ratingKeys = [];
    if (pathname === "/dashboard/SurveyFeedback") {
      const keyset = new Set();
      dataRows.forEach((row) => {
        try {
          const parsed = JSON.parse(row.ratings || "{}");
          Object.keys(parsed).forEach((k) => {
            const excludedKeys = [
              "suggestions",
              "age_group",
              "vista_interest",
              "form_type",
            ];
            if (
              !excludedKeys.includes(k.toLowerCase()) &&
              !excludedKeys.includes(k)
            ) {
              if (
                k === "q15_receive_response" ||
                k.toLowerCase().includes("q15")
              )
                return;
              if (
                row.partner_id === "AEROAERO2025120426FB" ||
                row.partnerId === "AEROAERO2025120426FB"
              ) {
                const qNum = parseInt(k.replace(/\D/g, ""), 10);
                if (qNum >= 8 && qNum <= 15) return;
              }
              keyset.add(k);
            }
          });
        } catch (e) { }
      });
      ratingKeys = Array.from(keyset);
    }

    let headers = [];
    titles.forEach((title, i) => {
      if (
        pathname === "/dashboard/SurveyFeedback" &&
        title === "Ratings Detail"
      ) {
        ratingKeys.forEach((rk) => {
          headers.push({
            label: rk
              .replace(/_/g, " ")
              .replace(/\b\w/g, (l) => l.toUpperCase()),
            key: `rating_${rk}`,
          });
        });
      } else {
        headers.push({ label: title, key: `col_${i}` });
      }
    });

    return headers;
  };

  const CSVheaders = getCSVHeaders(
    asyncCSVData.length > 0 ? props?.fullCSVRawData : tableData,
  );

  const onCSVClick = () => {
    if (props.onCSVDownload) {
      if (asyncCSVData.length > 0) {
        if (csvDownloadRef.current && csvDownloadRef.current.link) {
          csvDownloadRef.current.link.click();
        }
        return;
      }
      setIsCsvLoading(true);
      props
        .onCSVDownload()
        .then((data) => {
          if (data) {
            setAsyncCSVData(formatCSVRows(data));
          }
          setIsCsvLoading(false);
        })
        .catch((err) => {
          console.error("CSV Download Error:", err);
          setIsCsvLoading(false);
        });
    }
  };

  useEffect(() => {
    if (asyncCSVData.length > 0 && !isCsvLoading) {
      if (csvDownloadRef.current && csvDownloadRef.current.link) {
        csvDownloadRef.current.link.click();
      }
    }
  }, [asyncCSVData, isCsvLoading]);

  const columns =
    titles && dataIndexes
      ? titles
        .map((title, index) => {
          // Skip columns in hidden list
          if (hiddenColumns.includes(dataIndexes[index])) return null;

          if (
            title === "Status" &&
            pathname === "/dashboard/PartnerListing"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { partnerStatus }) => (
                <Tag
                  color={partnerStatus == 1 ? "green" : "red"}
                  key={partnerStatus}
                >
                  {partnerStatus == 1 ? "active" : "inactive"}
                </Tag>
              ),
            };
          }
          if (title === "Status" && pathname === "/dashboard/RouteList") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { status }) => (
                <Tag color={status == 1 ? "green" : "red"} key={status}>
                  {status == 1 ? "active" : "inactive"}
                </Tag>
              ),
            };
          }
          if (title === "Img" && pathname === "/dashboard/AdsLogs") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { name, advertise_type, img_url }) => {
                console.log("advertise_type", advertise_type);
                return advertise_type === "preroll" ? (
                  <video
                    src={
                      "https://kenya-airline-aerohub.s3.ap-south-1.amazonaws.com/AdvertiseContent/" +
                      name?.split(" - ")?.[1]
                    }
                    alt="ad"
                    style={{ maxWidth: 100 }}
                    autoPlay
                    muted
                  />
                ) : (
                  <img src={img_url} alt="ad" style={{ maxWidth: 100 }} />
                );
              },
            };
          }
          if (title === "Play-Duration" || title === "Play Duration") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                return record?.advertise_type == "carousel" ||
                  record?.advertise_type == "interstitial" ||
                  record?.advertise_type == "banner" ||
                  record?.event == "click" ||
                  record?.event == "viewall"
                  ? ""
                  : record?.duration;
              },
            };
          }
          if (title === "Source" || title === "Destination") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                if (title == "Source") {
                  return record?.source?.includes("|")
                    ? record?.source?.split("|")[0]
                    : record?.source || record?.departure_city;
                } else if (title == "Destination") {
                  return record?.destination?.includes("|")
                    ? record?.destination?.split("|")[0]
                    : record?.destination || record?.arrival_city;
                }
              },
            };
          }

          if (title === "Duration" && pathname === "/dashboard/otherLogs") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                if (
                  record?.event == "system_shutdown" &&
                  record?.duration <= "00:02:00"
                ) {
                  return "-";
                }
                return (
                  <span className="badge badge-secondary">
                    {record?.duration != "00:00:00" ? record.duration : "-"}
                  </span>
                );
              },
            };
          }
          if (title === "Event" && pathname === "/dashboard/otherLogs") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                const lowerEvent = record?.event ? String(record.event).toLowerCase() : "";
                const formattedEvent = record?.event
                  ? formatEventValue(record.event)
                  : "-";
                return (
                  <span
                    className={
                      lowerEvent === "system_start"
                        ? "badge badge-success"
                        : lowerEvent === "system_shutdown"
                          ? "badge badge-danger"
                          : lowerEvent === "latest_system_start"
                            ? "badge badge-warning"
                            : ""
                    }
                  >
                    {formattedEvent}
                  </span>
                );
              },
            };
          }
          if (title === "Particulars" && pathname === "/dashboard/otherLogs") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                return record?.subject ? formatEventValue(record.subject) : "-";
              },
            };
          }
          if (title === "Sync Type" && pathname === "/dashboard/otherLogs") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                return record?.sync_type ? formatEventValue(record.sync_type) : "-";
              },
            };
          }
          if (
            title === "Flight no" &&
            (pathname === "/dashboard/otherLogs" ||
              pathname === "/dashboard/AdsLogs" ||
              pathname === "/dashboard/MoviesLogs" ||
              pathname === "/dashboard/TvshowsLogs" ||
              pathname === "/dashboard/MusicLogs" ||
              pathname === "/dashboard/GamesLogs" ||
              pathname === "/dashboard/CrewLogs" ||
              pathname === "/dashboard/SurveyFeedback" ||
              pathname === "/dashboard/Display_activity")
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                return (
                  <span style={{ fontWeight: "bold" }}>
                    {record?.flight_no && record.flight_no}
                  </span>
                );
              },
            };
          }
          if (
            title === "Device Id"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                return (
                  <span style={{ fontWeight: "bold" }}>
                    {record?.host_id && record.host_id}
                  </span>
                );
              },
            };
          }

          if (title === 'User Id') {
            return {
              title,
              dataIndex: dataIndexes[index],
              width: 240,
              render: (_, record) => {
                return (
                  <span style={{ display: "inline-block", minWidth: "200px", wordBreak: "break-all" }}>
                    {record?.userId || "-"}
                  </span>
                );
              },
            };
          }

          if (title === 'User Mac') {
            return {
              title,
              dataIndex: dataIndexes[index],
              width: 270,
              render: (_, record) => {
                return (
                  <span style={{ display: "inline-block", minWidth: "250px", wordBreak: "break-all" }}>
                    {record?.user_mac || "-"}
                  </span>
                );
              },
            };
          }
          if (title === "Form" && pathname === "/dashboard/AdsLogs") {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, record) => {
                return (
                  <div className="fst-italic">
                    {record?.form_details?.name && (
                      <>
                        <span>
                          <b>Name : </b> {record.form_details.name}
                        </span>
                        <br />
                      </>
                    )}
                    {record?.form_details?.mobile && (
                      <>
                        <span>
                          <b>Mobile : </b> {record.form_details.mobile}
                        </span>
                        <br />
                      </>
                    )}
                    {record?.form_details?.email && (
                      <>
                        <span>
                          <b>Email : </b> {record.form_details.email}
                        </span>
                        <br />
                      </>
                    )}
                  </div>
                );
              },
            };
          }

          if (
            title === "Food Type" &&
            pathname === "/dashboard/RetailOrders"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { food_type }) => {
                return (
                  <p
                    className="mb-0"
                    style={{
                      color:
                        food_type?.toLowerCase() == "veg" ? "green" : "red",
                    }}
                    key={food_type}
                  >
                    {food_type?.toLowerCase() == "veg"
                      ? "Veg"
                      : food_type?.toLowerCase() == "non veg"
                        ? "Non Veg"
                        : " - "}
                  </p>
                );
              },
            };
          }

          //  if (title === 'Event' && pathname === '/dashboard/AdsLogs') {
          //  return {
          //     title,
          //     dataIndex: dataIndexes[index],
          //     render: (_, { event }) => (
          //      event
          //     ),
          //     filters: [{ text: 'Click', value: 'click' },
          //     { text: 'Play', value: 'play' }
          //     ],
          //     onFilter: (value, record) => record.event === value,
          //     filterSearch: true,
          //     width: '20%',
          //   };
          // }
          else if (
            title === "Status" &&
            pathname === "/dashboard/DeviceListing"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { deviceStatus }) => (
                <Tag
                  color={deviceStatus == 1 ? "green" : "red"}
                  key={deviceStatus}
                >
                  {deviceStatus == 1 ? "active" : "inactive"}
                </Tag>
              ),
            };
          } else if (pathname === "/dashboard/AdsLogs") {
            const columnConfig = {
              title,
              dataIndex: dataIndexes[index],
              width: "20%",
            };

            // Add filters dynamically if this column should have filters
            // skip filter for certain columns by name
            const skipFilterColumns = [
              "actions",
              "thumbnail",
              "name",
              "id",
              "host_entry_time",
              "createdAt",
              "duration",
              "form_details",
            ];
            if (!skipFilterColumns.includes(dataIndexes[index])) {
              const uniqueValues = Array.from(
                new Set(tableData.map((item) => item[dataIndexes[index]])),
              ).filter(Boolean);

              columnConfig.filters = uniqueValues.map((value) => ({
                text: value,
                value: value,
              }));
              columnConfig.onFilter = (value, record) =>
                record[dataIndexes[index]] === value;
              columnConfig.filterSearch = true;
            }

            return columnConfig;
          } else if (
            title === "Status" &&
            (pathname === "/dashboard/MoviesContent" ||
              pathname === "/dashboard/TvshowsContent" ||
              pathname === "/dashboard/MusicContent" ||
              pathname === "/dashboard/GamesContent")
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { id, status }) => (
                <Switch
                  checked={
                    switchStates[id] || status === "1" || status === 1
                      ? true
                      : false
                  }
                  onChange={() => handleChange(id, status)}
                />
              ),
              filters: [
                { text: "Active", value: "1" },
                { text: "Inactive", value: "0" },
              ],
              onFilter: (value, record) => record.status == value,
              filterSearch: true,
              width: "20%",
            };
          } else if (
            title === "Type" &&
            pathname === "/dashboard/TvshowsContent"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { type }) => {
                return type;
              },
              filters: [
                { text: "Seasons", value: "season" },
                { text: "Episodes", value: "episode" },
              ],
              onFilter: (value, record) => record.type === value,
              filterSearch: true,
              width: "20%",
            };
          } else if (
            title === "Rating" &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              render: (_, { points }) => {
                if (points === "1" || points === "2")
                  return (
                    <p className="font-weight-bold text-center fs-5 text-danger mb-0">
                      {points}
                    </p>
                  );
                if (points === "3")
                  return (
                    <p
                      className="font-weight-bold text-center fs-5 mb-0"
                      style={{ color: "rgb(255 181 0)" }}
                    >
                      {points}
                    </p>
                  );
                if (points === "4" || points === "5")
                  return (
                    <p className="font-weight-bold text-center fs-5 text-success mb-0">
                      {points}
                    </p>
                  );
              },
              filters: [
                { text: "1", value: "1" },
                { text: "2", value: "2" },
                { text: "3", value: "3" },
                { text: "4", value: "4" },
                { text: "5", value: "5" },
              ],
              onFilter: (value, record) => record.points === value,
              filterSearch: true,
              width: "10%",
            };
          } else if (
            title === "Avg Rating" &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: "avg_rating",
              render: (_, record) => {
                let ratingsVal = record["ratings"];
                if (!ratingsVal) return "-";
                try {
                  const parsed = JSON.parse(ratingsVal);
                  const excludedKeys = [
                    "suggestions",
                    "age_group",
                    "vista_interest",
                    "form_type",
                  ];
                  const values = Object.entries(parsed)
                    .filter(([k, v]) => {
                      if (
                        excludedKeys.includes(k.toLowerCase()) ||
                        excludedKeys.includes(k)
                      )
                        return false;
                      if (
                        record.partner_id === "AEROAERO2025120426FB" ||
                        record.partnerId === "AEROAERO2025120426FB"
                      ) {
                        const qNum = parseInt(k.replace(/\D/g, ""), 10);
                        return qNum >= 1 && qNum <= 7;
                      }
                      return (
                        typeof v === "number" ||
                        (!isNaN(Number(v)) &&
                          typeof v !== "boolean" &&
                          !Array.isArray(v))
                      );
                    })
                    .map(([_, v]) => Number(v))
                    .filter((v) => !isNaN(v));
                  if (values.length === 0) return "-";
                  const avg = (
                    values.reduce((a, b) => a + b, 0) / values.length
                  ).toFixed(1);
                  return (
                    <p
                      className="font-weight-bold text-center fs-5 mb-0"
                      style={{
                        color:
                          avg >= 4
                            ? "#28a745"
                            : avg >= 3
                              ? "#ffb500"
                              : "#dc3545",
                      }}
                    >
                      {avg}
                    </p>
                  );
                } catch (e) {
                  return "-";
                }
              },
            };
          } else if (
            title === "Ratings Detail" &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: "ratings_detail",
              render: (_, record) => {
                let ratingsVal = record[dataIndexes[index]];
                if (!ratingsVal) return "-";
                try {
                  const parsed = JSON.parse(ratingsVal);
                  const excludedKeys = [
                    "suggestions",
                    "age_group",
                    "vista_interest",
                    "form_type",
                  ];
                  return (
                    <div style={{ minWidth: "220px", fontSize: "11px" }}>
                      {Object.entries(parsed)
                        .filter(([k]) => {
                          if (
                            excludedKeys.includes(k.toLowerCase()) ||
                            excludedKeys.includes(k)
                          )
                            return false;
                          if (
                            record.partner_id === "AEROAERO2025120426FB" ||
                            record.partnerId === "AEROAERO2025120426FB"
                          ) {
                            const qNum = parseInt(k.replace(/\D/g, ""), 10);
                            return qNum >= 1 && qNum <= 7;
                          }
                          return true;
                        })
                        .map(([k, v]) => {
                          const isNumeric =
                            typeof v === "number" ||
                            (!isNaN(Number(v)) &&
                              typeof v !== "boolean" &&
                              !Array.isArray(v));
                          const numVal = isNumeric ? Number(v) : null;
                          return (
                            <div
                              key={k}
                              className="d-flex justify-content-between mb-1"
                              style={{
                                borderBottom: "1px solid #efefef",
                                paddingBottom: "2px",
                                gap: "8px",
                              }}
                            >
                              <span className="text-capitalize text-muted font-weight-bold">
                                {k.replace(/_/g, " ")}
                              </span>
                              <span
                                className={`badge ${isNumeric
                                  ? numVal >= 4
                                    ? "badge-success"
                                    : numVal == 3
                                      ? "badge-warning"
                                      : "badge-danger"
                                  : "badge-info"
                                  }`}
                                style={{
                                  fontSize: "10px",
                                  whiteSpace: "normal",
                                  textAlign: "right",
                                }}
                              >
                                {isNumeric
                                  ? `★ ${v}`
                                  : Array.isArray(v)
                                    ? v.join(", ")
                                    : String(v)}
                              </span>
                            </div>
                          );
                        })}
                    </div>
                  );
                } catch (e) {
                  return ratingsVal;
                }
              },
            };
          } else if (
            [
              "Enjoyed Sections",
              "What Could Improve",
              "Fly Again",
              "Recommendation Stars",
              "Best Part of Journey",
              "Trip Purpose",
            ].includes(title) &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: title.toLowerCase().replace(/ /g, "_"),
              render: (_, record) => {
                let ratingsVal = record["ratings"];
                if (!ratingsVal) return "-";
                try {
                  const parsed = JSON.parse(ratingsVal);
                  let val;
                  if (title === "Enjoyed Sections")
                    val = parsed.q8_enjoyed_sections;
                  else if (title === "What Could Improve")
                    val = parsed.q9_what_could_improve;
                  else if (title === "Fly Again") val = parsed.q10_fly_again;
                  else if (title === "Recommendation Stars")
                    val = parsed.q11_recommendation_stars;
                  else if (title === "Best Part of Journey")
                    val = parsed.q12_best_part_of_journey;
                  else if (title === "Trip Purpose")
                    val = parsed.q13_trip_purpose;

                  if (val === undefined || val === null || val === "")
                    return "-";

                  if (title === "Recommendation Stars") {
                    return (
                      <span
                        className="badge badge-success"
                        style={{ fontSize: "12px" }}
                      >
                        ★ {val}
                      </span>
                    );
                  }

                  if (Array.isArray(val)) {
                    return (
                      <div
                        className="d-flex flex-wrap gap-1"
                        style={{ maxWidth: "150px" }}
                      >
                        {val.map((item) => (
                          <Tag
                            color="cyan"
                            key={item}
                            style={{ margin: "2px" }}
                          >
                            {item}
                          </Tag>
                        ))}
                      </div>
                    );
                  }

                  return (
                    <span className="text-muted" style={{ fontSize: "12px" }}>
                      {String(val)}
                    </span>
                  );
                } catch (e) {
                  return "-";
                }
              },
            };
          } else if (
            title === "Suggestions" &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: "suggestions",
              render: (_, record) => {
                let ratingsVal = record[dataIndexes[index]];
                if (!ratingsVal) return "-";
                try {
                  const parsed = JSON.parse(ratingsVal);
                  const suggestion =
                    parsed.suggestions ||
                    parsed.q14_improvement_suggestions ||
                    Object.entries(parsed).find(
                      ([k]) =>
                        k.toLowerCase() === "suggestions" ||
                        k.toLowerCase().includes("suggestion"),
                    )?.[1];
                  return (
                    <div style={{ minWidth: "150px", fontSize: "11px" }}>
                      {suggestion ? (
                        <span className="text-muted">{suggestion}</span>
                      ) : (
                        "-"
                      )}
                    </div>
                  );
                } catch (e) {
                  return "-";
                }
              },
            };
          } else if (
            title === "Age Group" &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: "age_group",
              render: (_, record) => {
                let ratingsVal = record["ratings"];
                if (!ratingsVal) return "-";
                try {
                  const parsed = JSON.parse(ratingsVal);
                  return (
                    <span
                      className="badge badge-info"
                      style={{
                        fontSize: "12px",
                        textTransform: "capitalize",
                      }}
                    >
                      {parsed.age_group || "-"}
                    </span>
                  );
                } catch (e) {
                  return "-";
                }
              },
            };
          } else if (
            title === "Vista Interest" &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: "vista_interest",
              render: (_, record) => {
                let ratingsVal = record["ratings"];
                if (!ratingsVal) return "-";
                try {
                  const parsed = JSON.parse(ratingsVal);
                  const interests = parsed.vista_interest || [];
                  if (Array.isArray(interests)) {
                    return (
                      <div
                        className="d-flex flex-wrap gap-1"
                        style={{ maxWidth: "150px" }}
                      >
                        {interests.map((interest) => (
                          <Tag
                            color="cyan"
                            key={interest}
                            style={{
                              textTransform: "capitalize",
                              margin: "2px",
                            }}
                          >
                            {interest}
                          </Tag>
                        ))}
                      </div>
                    );
                  }
                  return interests || "-";
                } catch (e) {
                  return "-";
                }
              },
            };
          } else if (
            title === "Passenger Info" &&
            pathname === "/dashboard/SurveyFeedback"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: "passenger_info",
              render: (_, record) => {
                let infoVal = record[dataIndexes[index]];
                if (!infoVal) return "-";
                try {
                  const parsed = JSON.parse(infoVal);
                  return (
                    <div style={{ fontSize: "13px" }}>
                      {Object.entries(parsed).map(([k, v]) => (
                        <div key={k} className="mb-1">
                          <span className="text-capitalize text-muted font-weight-bold mr-2">
                            {k.replace(/_/g, " ")}:
                          </span>
                          <span>{v}</span>
                        </div>
                      ))}
                    </div>
                  );
                } catch (e) {
                  return infoVal;
                }
              },
            };
          } else if (
            title === "Promo Opt In" &&
            pathname === "/dashboard/maharajaclub-details"
          ) {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: "promo_opt_in",
              render: (_, record) => {
                const val = record[dataIndexes[index]];
                return (
                  <Tag
                    color={val === 1 || val === "1" ? "green" : "red"}
                    key={val}
                  >
                    {val === 1 || val === "1" ? "Yes" : "No"}
                  </Tag>
                );
              },
            };
          } else {
            return {
              title,
              dataIndex: dataIndexes[index],
              key: dataIndexes[index],
            };
          }
        })
        .filter(Boolean)
      : [];

  if (
    pathname === "/dashboard/PartnerListing" ||
    pathname === "/dashboard/DeviceListing" ||
    pathname === "/dashboard/RouteList"
  ) {
    columns.push({
      title: "Action",
      dataIndex: "Action",
      render: (_, record) => (
        <>
          {pathname === "/dashboard/RouteList" ? (
            <span
              className="text-primary mr-2 link-btn"
              onClick={() => setcallback_EditCity(record)}
            >
              Edit
            </span>
          ) : (
            <span
              className="text-primary mr-2 link-btn"
              data-toggle="modal"
              data-target="#EditListing"
              onClick={() => setEditRowData(record)}
            >
              Edit
            </span>
          )}
          <Popconfirm
            title="Sure to delete?"
            onConfirm={() =>
              pathname === "/dashboard/RouteList"
                ? handleDelete(record.id)
                : handleDelete(record.deviceId)
            }
          >
            <span className="text-primary link-btn">Delete</span>
          </Popconfirm>
        </>
      ),
    });
  }

  if (
    pathname === "/dashboard/MoviesContent" ||
    pathname === "/dashboard/TvshowsContent" ||
    pathname === "/dashboard/MusicContent" ||
    pathname === "/dashboard/GamesContent"
  ) {
    columns.push({
      title: "Action",
      dataIndex: "Action",
      render: (_, record) => (
        <Space size="middle">
          <span
            className="text-primary link-btn"
            style={{ cursor: "pointer" }}
            onClick={() => handleViewDetails(record)}
          >
            View Details
          </span>
          <span
            className="text-primary link-btn"
            style={{ cursor: "pointer" }}
            onClick={() => handleEditContent(record)}
          >
            Edit
          </span>
        </Space>
      ),
    });
  }

  const handleDelete = (key) => {
    if (pathname === "/DeviceListing") {
      DELETE_A_DEVICE(key)
        .then((data) => {
          if (data?.status === 200) {
            const newData = tableData?.filter((item) => item.deviceId !== key);
            settableData(newData);
          } else {
            toastRef.current = toast.error(
              "Something went wrong / Data not found ",
              {
                position: "top-right",
              },
            );
          }
        })
        .catch((error) => {
          console.log(error);
        });
    }

    if (pathname === "/dashboard/PartnerListing") {
      DELETE_A_PARTNER(key)
        .then((data) => {
          if (data?.status === 200) {
            const newData = tableData?.filter((item) => item.deviceId !== key);
            settableData(newData);
          } else {
            toastRef.current = toast.error(
              "Something went wrong / Data not found ",
              {
                position: "top-right",
              },
            );
          }
        })
        .catch((error) => {
          console.log(error);
        });
    }

    if (pathname === "/dashboard/RouteList") {
      DELETE_A_CITY(key)
        .then((data) => {
          if (data?.status === true) {
            const newData = tableData?.filter((item) => item.id !== key);
            settableData(newData);
          } else {
            toastRef.current = toast.error(
              "Something went wrong / Data not found ",
              {
                position: "top-right",
              },
            );
          }
        })
        .catch((error) => {
          console.log(error);
        });
    }
  };

  const UpdateEntryData = (type, e) => {
    setEditRowData({ ...EditRowData, [type]: e.target.value });
  };

  const saveUpdatedChanges = () => {
    UPDATE_A_DEVICE(EditRowData)
      .then((res) => {
        props.callbackLoadDevices();
      })
      .catch((error) => console.log(error));
  };

  // const getSelectedFilterlogType = (data) => {
  //   if (propsData?.spinnerVisible === false) {
  //     callbackLoadFilteredLogs(data?.selectedValues);
  //   }
  // };
  return (
    <div className="content-wrapper">
      <style>
        {`
          .custom-filter-select .ant-select-selector {
            border-radius: 6px !important;
            border: 1px solid #d1d5db !important;
          }
          .custom-filter-select .ant-select-selection-placeholder {
            font-size: 13px !important;
            color: #9ca3af !important;
            padding-top: 8px !important;
            padding-bottom: 8px !important;
          }
          .custom-filter-select .ant-select-selection-item {
            font-size: 13px !important;
          }
            .custom-filter-select .ant-select-selector {
  display: flex !important;
  align-items: center !important;
}

.custom-filter-select .ant-select-suffix {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  height: 100% !important;
}

.custom-filter-select .ant-select-arrow {
  top: 50% !important;
  transform: translateY(-50%) !important;
}
          .dataTableContent .ant-table-cell {
            max-width: 250px !important;
            min-width : 170px !important;
            word-wrap: break-word !important; 
            word-break: break-word !important;
            white-space: normal !important;
          }
          .ant-select-arrow {
            top: 70% !important;
            transform: translateY(-50%) !important;
            margin-top: 0 !important;
            display: flex !important;
            align-items: center !important;
          }

          .ant-select-arrow1 .ant-select-arrow {
            top: 50% !important;
            transform: translateY(-50%) !important;
            margin-top: 0 !important;
            display: flex !important;
            align-items: center !important;
          }
          .ant-pagination-options-size-changer .ant-select-selector {
            display: flex !important;
            align-items: center !important;
          }
          `}
      </style>
      <ToastContainer />

      <section className="content dataTableContent">
        <div className="container-fluid">
          {(pathname === "/dashboard/MoviesLogs" ||
            pathname === "/dashboard/TvshowsLogs" ||
            pathname === "/dashboard/MusicLogs" ||
            pathname === "/dashboard/GamesLogs" ||
            pathname === "/dashboard/otherLogs") && (
              <div
                className="filter-container mb-3"
                style={{
                  padding: "12px 20px",
                  backgroundColor: "rgba(0,0,0,.03)",
                  borderRadius: "10px",
                  border: "1px solid rgba(0,0,0,.06)",
                  boxShadow: "0 1px 3px 0 rgba(0, 0, 0, 0.05)",
                }}
              >
                {showFilters && (
                  <div className="d-flex flex-wrap" style={{ gap: "10px" }}>
                    {titles
                      ?.map((title, i) => ({
                        title,
                        dataIndex: dataIndexes[i],
                        originalIndex: i,
                      }))
                      .filter(({ dataIndex }) => {
                        const idx = dataIndex;
                        return (
                          idx !== "id" &&
                          idx !== "userId" &&
                          idx !== "duration" &&
                          idx !== "host_entry_time" &&
                          idx !== "createdAt"
                        );
                      })
                      .slice(0, 10)
                      .map(({ title, dataIndex }) => {
                        const uniqueValues = apiFilterItems[dataIndex] || [];

                        return (
                          <div
                            key={dataIndex}
                            style={{
                              minWidth: "150px",
                              maxWidth: "170px",
                              flex: "1 1 140px",
                              marginBottom: "8px",
                              justifyContent: "center",
                              alignItems: "center",
                            }}
                          >
                            <label
                              style={{
                                fontSize: "10px",
                                fontWeight: "700",
                                color: "#6366f1",
                                display: "block",
                                marginBottom: "2px",
                                textTransform: "uppercase",
                                letterSpacing: "0.5px",
                              }}
                            >
                              {title}
                            </label>
                            <Select
                              mode="multiple"
                              placeholder={`Select ${title}`}
                              className="custom-filter-select"
                              size="small"
                              showSearch
                              optionFilterProp="children"
                              style={{ width: "100%" }}
                              allowClear
                              maxTagCount="responsive"
                              value={selectedOptions[dataIndex] || []}
                              onChange={(val) => {
                                setSelectedOptions({
                                  ...selectedOptions,
                                  [dataIndex]: val,
                                });
                              }}
                            >
                              {uniqueValues.map((val) => (
                                <Option key={val} value={val}>
                                  {dataIndex === "event" || dataIndex === "subject" || dataIndex === "sync_type" ||
                                    title === "Event" || title === "Particulars" || title === "Sync Type"
                                    ? formatEventValue(val)
                                    : val}
                                </Option>
                              ))}
                            </Select>
                          </div>
                        );
                      })}
                  </div>
                )}

                <div
                  className={`d-flex justify-content-end align-items-center ${showFilters ? "mt-2 pt-2" : ""}`}
                  style={{
                    borderTop: showFilters ? "1px solid #f1f5f9" : "none",
                    gap: "12px",
                  }}
                >
                  {showFilters ? (
                    <Button
                      type="text"
                      size="small"
                      icon={<ReloadOutlined style={{ fontSize: "10px" }} />}
                      onClick={handleClearAll}
                      style={{
                        color: "#6366f1",
                        fontWeight: 600,
                        fontSize: "11px",
                        height: "24px",
                        padding: "0 8px",
                      }}
                    >
                      Clear All
                    </Button>
                  ) : null}
                  {showFilters && (
                    <Button
                      type="primary"
                      size="small"
                      onClick={() => {
                        const cleanedFilter = Object.keys(selectedOptions).reduce(
                          (acc, key) => {
                            const val = selectedOptions[key];
                            if (Array.isArray(val)) {
                              if (val.length > 0) acc[key] = val;
                            } else if (
                              val !== undefined &&
                              val !== null &&
                              val !== ""
                            ) {
                              acc[key] = val;
                            }
                            return acc;
                          },
                          {},
                        );
                        setFilterValues(cleanedFilter);
                        callbackLoadFilteredLogs(cleanedFilter);
                      }}
                      style={{
                        backgroundColor: "#6366f1",
                        borderColor: "#6366f1",
                        fontWeight: 600,
                        fontSize: "11px",
                        height: "24px",
                        padding: "0 12px",
                        borderRadius: "6px",
                        boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
                      }}
                    >
                      Apply Filters
                    </Button>
                  )}

                  <Button
                    type="text"
                    size="small"
                    onClick={() => setShowFilters(!showFilters)}
                    style={{
                      color: "#6366f1",
                      fontWeight: 600,
                      fontSize: "11px",
                      height: "24px",
                      padding: "0 8px",
                    }}
                  >
                    {showFilters ? "Hide Filters" : "Show Filters"}
                    {showFilters ? (
                      <UpOutlined style={{ fontSize: "9px" }} />
                    ) : (
                      <DownOutlined style={{ fontSize: "9px" }} />
                    )}
                  </Button>
                </div>
              </div>
            )}

          <div className="row">
            <div className="col-12">
              <div className="card">
                <div className="card-header d-flex align-items-start justify-content-between flex-wrap gap-2">
                  <div
                    className="card-title mb-0"
                    dangerouslySetInnerHTML={{ __html: propsData?.heading }}
                  ></div>
                  <div className="filterBox d-flex align-items-center ml-auto mt-2 mt-sm-0">
                    {/* {pathname === "/dashboard/otherLogs" && propsData && (
                      <MuiltipleSelectPicker
                        data={{ values: props?.data?.subjects }}
                        callbackOnchange={getSelectedFilterlogType}
                      />
                    )} */}

                    <Select
                      mode="multiple"
                      allowClear
                      placeholder="Column visibility"
                      style={{ minWidth: "170px" }}
                      value={hiddenColumns}
                      onChange={setHiddenColumns}
                      maxTagCount={0}
                      maxTagPlaceholder={() => "Column visibility"}
                      className="mr-3 ant-select-arrow1"
                    >
                      {titles?.map((title, index) => (
                        <Select.Option
                          key={dataIndexes[index]}
                          value={dataIndexes[index]}
                        >
                          {title}
                        </Select.Option>
                      ))}
                    </Select>

                    {tableData?.length > 1 && (
                      <div style={{ whiteSpace: "nowrap", backgroundColor: '#0d6efd', padding: '6px 10px', borderRadius: '6px' }}>
                        {" "}
                        {props.onCSVDownload ? (
                          <>
                            <span
                              className="text-decoration-none text-white pointer-link"
                              style={{ cursor: "pointer" }}
                              onClick={onCSVClick}
                            >
                              {" "}
                              {isCsvLoading
                                ? "Preparing CSV..."
                                : "Download CSV"}{" "}
                            </span>
                            <CSVLink
                              data={asyncCSVData}
                              headers={CSVheaders}
                              filename={`Aerohub-${propsData?.type}-data.csv`}
                              ref={csvDownloadRef}
                              style={{ display: "none" }}
                            />
                          </>
                        ) : (
                          <CSVLink
                            data={getCSVData()}
                            filename={`Aerohub-${propsData?.type}-data.csv`}
                            headers={CSVheaders}
                            className="text-decoration-none text-white fw-bold"
                          >
                            {" "}
                            Download CSV{" "}
                          </CSVLink>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <div className="card-body">
                  {propsData?.spinnerVisible === true ? (
                    <Spinner />
                  ) : (
                    <Table
                      columns={columns
                        .filter(Boolean)
                        .map((col) => {
                          if (col.render) return col;
                          return {
                            ...col,
                            render: (value) =>
                              typeof value === "string"
                                ? value
                                  .replace(/_/g, " ")
                                  .charAt(0)
                                  .toUpperCase() +
                                value.replace(/_/g, " ").slice(1)
                                : value,
                          };
                        })}
                      pagination={tableParams}
                      onChange={handleTableChange}
                      dataSource={filteredData?.map((item) => ({
                        ...item,
                        key: item.id,
                      }))}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* // Modal to open for disable / enable status  */}
      {modal2Open && (
        <Modal
          title="Are you sure want to ?"
          centered
          open={modal2Open}
          onOk={() => updateContentstatus()}
          onCancel={() => setModal2Open(false)}
        >
          <h6>
            {statusUpdate?.status == 1 ? "Disable" : "Enable"} this Content
          </h6>
        </Modal>
      )}

      {/* //Edit Modal */}
      <div
        className="modal fade"
        id="EditListing"
        tabIndex="-1"
        role="dialog"
        aria-labelledby="EditListingTitle"
        aria-hidden="true"
      >
        <div className="modal-dialog modal-dialog-centered" role="document">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="UpdateInformation">
                Update Information
              </h5>
              <button
                type="button"
                className="close"
                data-dismiss="modal"
                aria-label="Close"
              >
                <span aria-hidden="true">&times;</span>
              </button>
            </div>
            <div className="modal-body">
              {pathname === "/dashboard/PartnerListing" ? (
                <>
                  {" "}
                  {/* // Partner Edit Form */}
                  <form>
                    <div className="card-body">
                      <div className="form-group">
                        <label htmlFor="partnerName">Partner Name</label>
                        <input
                          type="text"
                          className="form-control"
                          id="partnerName"
                          value={EditRowData?.partnerName}
                          placeholder="Enter name"
                        />
                      </div>

                      <div className="form-group">
                        <label>Status</label>
                        <select
                          className="form-control"
                          value={EditRowData?.partnerStatus}
                        >
                          <option value={0}>InActive</option>
                          <option value={1}>Active</option>
                        </select>
                      </div>

                      <div className="row">
                        <div className="col-6">
                          <div className="form-group">
                            <label>Start Date</label>
                            <DatePicker
                              className="form-control"
                              selected={EditRowData?.partnerStartDate}
                              // onChange={(date) => setEndDate(date)}
                              peekNextMonth
                              showMonthDropdown
                              showYearDropdown
                              dropdownMode="select"
                            />
                          </div>
                        </div>

                        <div className="col-6">
                          <div className="form-group">
                            <label>End Date</label>
                            <DatePicker
                              className="form-control"
                              selected={EditRowData?.partnerEndDate}
                              // onChange={(date) => setEndDate(date)}
                              peekNextMonth
                              showMonthDropdown
                              showYearDropdown
                              dropdownMode="select"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </>
              ) : (
                ""
              )}

              {pathname === "/dashboard/DeviceListing" ? (
                <>
                  {" "}
                  {/* // Device Edit Form */}
                  <form>
                    <div className="card-body">
                      <div className="form-group">
                        <label htmlFor="DeviceName">Device Name</label>
                        <input
                          type="text"
                          className="form-control"
                          value={EditRowData?.deviceName}
                          onChange={(e) => UpdateEntryData("deviceName", e)}
                          id="DeviceName"
                          placeholder="Enter name"
                        />
                      </div>

                      <div className="form-group">
                        <label>Choose Partner Name / ID</label>
                        <select
                          className="form-control"
                          value={EditRowData?.partnerId}
                          onChange={(e) => UpdateEntryData("partnerId", e)}
                        >
                          {partnerList?.map((obj) => {
                            return (
                              <option key={obj.id} value={obj.partnerId}>
                                {obj.partnerName} {"- " + obj.partnerId}
                              </option>
                            );
                          })}
                        </select>
                      </div>

                      <div className="form-group">
                        <label>Status</label>
                        <select
                          className="form-control"
                          value={EditRowData?.deviceStatus}
                          onChange={(e) => UpdateEntryData("deviceStatus", e)}
                        >
                          <option value={0}>InActive</option>
                          <option value={1}>Active</option>
                        </select>
                      </div>
                    </div>
                  </form>
                </>
              ) : (
                ""
              )}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                data-dismiss="modal"
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                data-dismiss="modal"
                onClick={saveUpdatedChanges}
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        title="Content Details"
        open={viewDetailsModalOpen}
        onCancel={() => setViewDetailsModalOpen(false)}
        footer={null}
        width={800}
      >
        {selectedContent && (
          <div className="table-responsive">
            <table className="table table-bordered table-striped mb-0">
              <tbody>
                {Object.entries(selectedContent).map(([key, value]) => {
                  if (
                    key === "tableData" ||
                    (typeof value === "object" && value !== null)
                  )
                    return null;
                  if (
                    key === "media_type" ||
                    key === "src" ||
                    key === "p_src" ||
                    key === "bd_src" ||
                    key === "Highlight" ||
                    key === "is_drm" ||
                    key === "fairplay_src" ||
                    key === "widewine_src" ||
                    key === "position" ||
                    key === "slate_status" ||
                    key === "slate_url" ||
                    key === "is_deleted" ||
                    key === "translations" ||
                    key === "key" ||
                    key === "updatedAt"
                  )
                    return null;
                  return (
                    <tr key={key}>
                      <td
                        className="font-weight-bold text-capitalize"
                        style={{ width: "30%" }}
                      >
                        {key.replace(/_/g, " ")}
                      </td>
                      <td style={{ maxWidth: "400px", wordWrap: "break-word" }}>
                        {String(value)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Modal>

      <Modal
        title="Edit Content"
        open={editContentModalOpen}
        onCancel={() => setEditContentModalOpen(false)}
        footer={[
          <Button key="back" onClick={() => setEditContentModalOpen(false)}>
            Cancel
          </Button>,
          <Button
            key="submit"
            type="primary"
            onClick={() => handleUpdateContent()}
          >
            Update
          </Button>,
        ]}
        width={800}
      >
        {selectedContent && (
          <div className="row">
            {Object.keys(selectedContent).map((key) => {
              if (
                key === "id" ||
                key === "createdAt" ||
                key === "updatedAt" ||
                key === "tableData"
              )
                return null;
              if (
                key === "partner_id" ||
                key === "media_type" ||
                key === "src" ||
                key === "p_src" ||
                key === "bd_src" ||
                key === "Highlight" ||
                key === "is_drm" ||
                key === "fairplay_src" ||
                key === "widewine_src" ||
                key === "slate_status" ||
                key === "slate_url" ||
                key === "is_deleted" ||
                key === "translations" ||
                key === "key" ||
                key === "updatedAt"
              )
                return null;

              if (key === "targeted_route") {
                return (
                  <div className="col-12 mb-3" key={key}>
                    <div className="form-section">
                      <h5 className="section-title">
                        <EnvironmentOutlined /> Flight & Route Targeting
                      </h5>

                      {cityLoading ? (
                        <Spin
                          indicator={
                            <LoadingOutlined style={{ fontSize: 24 }} spin />
                          }
                        />
                      ) : (
                        <div className="targeting-options">
                          <div className="mb-3">
                            <Checkbox
                              onChange={() =>
                                handleCheckboxChange("incoming_flight")
                              }
                              checked={targetRouteOptions.incoming_flight}
                            >
                              All Flights coming to:
                            </Checkbox>
                            {targetRouteOptions.incoming_flight && (
                              <div className="mt-2">
                                <Select
                                  mode="multiple"
                                  placeholder="Select Cities"
                                  onChange={(values) =>
                                    handleCitySelect("incoming_flight", values)
                                  }
                                  options={cityList}
                                  value={selectedCities.incoming_flight}
                                  style={{ width: "100%" }}
                                />
                              </div>
                            )}
                          </div>

                          <div className="mb-3">
                            <Checkbox
                              onChange={() =>
                                handleCheckboxChange("outgoing_flight")
                              }
                              checked={targetRouteOptions.outgoing_flight}
                            >
                              All flights going from:
                            </Checkbox>
                            {targetRouteOptions.outgoing_flight && (
                              <div className="mt-2">
                                <Select
                                  mode="multiple"
                                  placeholder="Select Cities"
                                  onChange={(values) =>
                                    handleCitySelect("outgoing_flight", values)
                                  }
                                  options={cityList}
                                  value={selectedCities.outgoing_flight}
                                  style={{ width: "100%" }}
                                />
                              </div>
                            )}
                          </div>

                          <div className="mb-2">
                            <Checkbox
                              onChange={() =>
                                handleCheckboxChange("custom_route")
                              }
                              checked={targetRouteOptions.custom_route}
                            >
                              Specific Routes
                            </Checkbox>
                            {targetRouteOptions.custom_route && (
                              <div
                                className="d-flex mt-2"
                                style={{ gap: "10px" }}
                              >
                                <Select
                                  mode="multiple"
                                  placeholder="Source"
                                  onChange={(values) => {
                                    setSelectedCities((prev) => {
                                      const updated = values.map((src) => {
                                        const existing = prev.custom_route.find(
                                          (r) => r[0] === src,
                                        );
                                        return existing
                                          ? existing
                                          : [src, undefined];
                                      });
                                      return { ...prev, custom_route: updated };
                                    });
                                  }}
                                  options={cityList}
                                  style={{ flex: 1 }}
                                  value={selectedCities.custom_route
                                    .map((r) => r[0])
                                    .filter(Boolean)}
                                />
                                <Select
                                  mode="multiple"
                                  placeholder="Destination"
                                  onChange={(values) => {
                                    setSelectedCities((prev) => {
                                      const updated = prev.custom_route.map(
                                        (r, i) => [r[0], values[i]],
                                      );
                                      return { ...prev, custom_route: updated };
                                    });
                                  }}
                                  options={cityList}
                                  style={{ flex: 1 }}
                                  value={selectedCities.custom_route
                                    .map((r) => r[1])
                                    .filter(Boolean)}
                                />
                              </div>
                            )}
                          </div>

                          {selectedCities.custom_route.length > 0 && (
                            <div className="mt-2">
                              {selectedCities.custom_route.map(
                                (route, index) => (
                                  <Tag
                                    key={index}
                                    closable
                                    onClose={() => removeRoute(route.join("-"))}
                                    color="blue"
                                    className="mb-1"
                                  >
                                    {route.join("-")}
                                  </Tag>
                                ),
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              }

              return (
                <div className="col-md-6 mb-3" key={key}>
                  <label className="text-capitalize">
                    {key.replace(/_/g, " ")}
                  </label>
                  <Input
                    value={selectedContent[key]}
                    onChange={(e) =>
                      setSelectedContent({
                        ...selectedContent,
                        [key]: e.target.value,
                      })
                    }
                  />
                </div>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
};
