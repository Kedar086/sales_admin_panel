import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { GET_HOST_SETTINGS } from "../../config/events_functions"
import { GET_REGISTERED_PARTNERS } from "../../config/device_functions"
import { Select, Switch, Input, Button } from 'antd'
import { toast } from 'react-toastify'

export const HostSettings = () => {
  const [hostKeys, setHostKeys] = useState([]);
  const [partnerList, setPartnerList] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState("");
  const [settingsData, setSettingsData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch Partners
    GET_REGISTERED_PARTNERS()
      .then((resp) => {
        if (resp?.status === 200) {
          setPartnerList(resp?.data?.data || []);
        }
      })
      .catch((err) => console.log("Something went wrong fetching partners :", err));

    // Fetch Host Settings Keys
    GET_HOST_SETTINGS()
      .then((axiosResp) => {
        const responsePayload = axiosResp?.data || {};
        const keyArray = responsePayload?.keys || [];
        const dataArray = responsePayload?.data || [];

        setHostKeys(keyArray);

        // Initialize state for each key based on matching data items
        const initialData = {};
        keyArray.forEach(key => {
          const match = dataArray.find(item => item.key === key);
          initialData[key] = {
            status: match ? (match.value === "1" ? true : false) : false,
            description: match ? (match.description || "") : ""
          };
        });
        setSettingsData(initialData);
      })
      .catch((error) => {
        console.log("Error fetching host settings: ", error);
      })
  }, [])

  const handleSettingChange = (key, field, value) => {
    setSettingsData(prevState => ({
      ...prevState,
      [key]: {
        ...prevState[key],
        [field]: value
      }
    }));
  };

  const handleSave = () => {
    if (!selectedPartner) {
      toast.error("Please select a partner first", { position: "top-right" });
      return;
    }

    setLoading(true);

    // Prepare data payload to save
    const payload = {
      partnerId: selectedPartner,
      settings: settingsData
    };

    console.log("Saving payload: ", payload);

    // Simulate API call
    setTimeout(() => {
      setLoading(false);
      toast.success("Settings saved successfully", { position: "top-right" });
    }, 1000);
  };

  return (
    <>
      <div className="content-wrapper">
        {/* Content Header (Page header) */}
        <div className="content-header">
          <div className="container-fluid">
            <div className="row mb-2">
              <div className="col-sm-6">
                <h1 className="m-0">Host Features Settings</h1>
              </div>

            </div>
          </div>
        </div>
        {/* /.content-header */}

        {/* Main content */}
        <div className="content">
          <div className="container-fluid">
            <div className="row">
              <div className="col-12">
                <div className="card shadow-sm">
                  <div className="card-body p-4">

                    {/* Partner Selection */}
                    <div className="form-group mb-5">
                      <label className="font-weight-bold mb-2">Select Partner Name or ID <span className="text-danger">*</span></label>
                      <Select
                        showSearch
                        style={{ width: '100%', maxWidth: '400px', display: 'block' }}
                        placeholder="Search and select a partner"
                        optionFilterProp="label"
                        value={selectedPartner || undefined}
                        onChange={(value) => setSelectedPartner(value)}
                        options={partnerList?.map((list) => ({
                          value: list?.partnerId,
                          label: list?.partnerName ? `${list.partnerName} (${list.partnerId})` : list.partnerId,
                        }))}
                      />
                    </div>

                    {/* Settings Form */}
                    {hostKeys && hostKeys.length > 0 ? (
                      <div className="settings-list">
                        <h5 className="font-weight-bold mb-4 border-bottom pb-2">Configuration Keys</h5>

                        {/* Keys Iteration */}
                        <div className="row">
                          {hostKeys.map((key, index) => (
                            <div key={index} className="col-md-6 mb-4">
                              <div className="border p-3 rounded h-100 bg-light">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                  <span className="font-weight-bold text-dark" style={{ wordBreak: 'break-all', paddingRight: '10px' }}>{key}</span>
                                  <Switch
                                    checked={settingsData[key]?.status || false}
                                    onChange={(checked) => handleSettingChange(key, 'status', checked)}
                                    checkedChildren="ON"
                                    unCheckedChildren="OFF"
                                  />
                                </div>
                                <Input
                                  placeholder="Enter description for this key..."
                                  value={settingsData[key]?.description || ""}
                                  onChange={(e) => handleSettingChange(key, 'description', e.target.value)}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Save Button */}
                        <div className="mt-4 pt-2">
                          <Button
                            type="primary"
                            size="large"
                            onClick={handleSave}
                            loading={loading}
                            className="px-5"
                          >
                            Save Settings
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center p-5 text-muted">
                        {hostKeys.length === 0 ? "Loading keys or no keys available." : ""}
                      </div>
                    )}

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
