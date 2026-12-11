import { useState, useRef, useEffect } from "react";
import { Button, Form, Input, Select, Spin, Row, Col } from 'antd';
import { toast, ToastContainer } from 'react-toastify';
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";
import { LoadingOutlined } from '@ant-design/icons';
import { INSERT_NEW_CITY, UPDATE_CITY } from "../config/content_function";

const { Option } = Select;

const formItemLayout = {
  labelCol: {
    xs: { span: 24 },
    sm: { span: 8 },
  },
  wrapperCol: {
    xs: { span: 24 },
    sm: { span: 16 },
  },
};

const tailFormItemLayout = {
  wrapperCol: {
    xs: { span: 24, offset: 0 },
    sm: { span: 16, offset: 8 },
  },
};

export const RoutecityInsert = ({ callback, citydata }) => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const toastRef = useRef(null);
  const [formSubmitted, setFormSubmitted] = useState(false);

  useEffect(() => {
    if (citydata) {
      form.setFieldsValue({
        city_name: citydata.city_name,
        airport_name: citydata.airport_name,
        country: citydata.country,
        status: citydata.status,
        terminal_code: citydata.terminal_code,
        latitude: citydata.latitude,
        longitude: citydata.longitude,
      });
    }
  }, [citydata, form]);

  const onFinish = (values) => {
    if (toastRef.current) {
      toast.dismiss(toastRef.current); // Dismiss the previous toast if it exists
    }

    setFormSubmitted(true);

    const bodyPayload = values;

    if (citydata) {
      // Call PUT API to update city data
      UPDATE_CITY(citydata.id, bodyPayload).then((res) => {
        setFormSubmitted(false);
        console.log(res)
        if (res?.data?.code === 200) {
          toastRef.current = toast.success("Data Updated Successfully!", {
            position: "top-right",
          });
          callback('citylist');
        } else {
          toastRef.current = toast.error(res?.response?.data.message, {
            position: "top-right",
          });
        }
      }).catch((err) => {
        setFormSubmitted(false);
        console.log(err);
      });
    } else {
      // Call POST API to insert new city data
      INSERT_NEW_CITY(bodyPayload).then((res) => {
        setFormSubmitted(false);
        if (res?.data?.code === 200) {
          toastRef.current = toast.success("Data Inserted Successfully!", {
            position: "top-right",
          });
          callback('citylist');
        } else {
          toastRef.current = toast.error(res?.response?.data.message, {
            position: "top-right",
          });
        }
      }).catch((err) => {
        setFormSubmitted(false);
        console.log(err);
      });
    }
  };

  return (
    <div className="content-wrapper">
      <ToastContainer />

      <section className="content-header">
        <div className="container-fluid">
          <Form
            {...formItemLayout}
            form={form}
            name="upload"
            onFinish={onFinish}
            initialValues={{
              // You can set initialValues here if needed
            }}
            style={{ maxWidth: 700 }}
            scrollToFirstError
          >
            {/* City Name */}
            <Form.Item
              name="city_name"
              label="City Name"
              rules={[{ required: true, message: 'Please input city name' }]}
            >
              <Input placeholder="Enter city name" />
            </Form.Item>

            {/* Airport Name */}
            <Form.Item
              name="airport_name"
              label="Airport Name"
              rules={[{ required: true, message: 'Please input airport name' }]}
            >
              <Input placeholder="Enter airport name" />
            </Form.Item>

            {/* Country Name */}
            <Form.Item
              name="country"
              label="Country Name"
              rules={[{ required: true, message: 'Please input country name' }]}
            >
              <Input placeholder="Enter country name" />
            </Form.Item>

            {/* Status and Terminal Code in a Row */}
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="status"
                  label="Status"
                  rules={[{ required: true, message: 'Please select status!' }]}
                >
                  <Select placeholder="Select status">
                    <Option key={1} value={1}>Active</Option>
                    <Option key={0} value={0}>Inactive</Option>
                  </Select>
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="terminal_code"
                  label="Terminal Code"
                  rules={[{ required: true, message: 'Please input terminal code' }]}
                >
                  <Input placeholder="Enter terminal code" />
                </Form.Item>
              </Col>
            </Row>

            {/* Latitude and Longitude */}
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  name="latitude"
                  label="Latitude"
                  rules={[
                    { required: true, message: 'Please input latitude!' },
                    { pattern: /^-?\d+(\.\d+)?$/, message: 'Please input a valid latitude!' },
                  ]}
                >
                  <Input placeholder="Enter latitude" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="longitude"
                  label="Longitude"
                  rules={[
                    { required: true, message: 'Please input longitude!' },
                    { pattern: /^-?\d+(\.\d+)?$/, message: 'Please input a valid longitude!' },
                  ]}
                >
                  <Input placeholder="Enter longitude" />
                </Form.Item>
              </Col>
            </Row>

            {/* Submit Button */}
            <Form.Item {...tailFormItemLayout} className="float-left w-50">
              <Button
                type="primary"
                htmlType="submit"
                disabled={formSubmitted}
                block
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {formSubmitted ? 'Submitting....' : citydata ? 'Update' : 'Submit'}
                {formSubmitted ? <Spin indicator={<LoadingOutlined className="fs-6 ml-2 text-white" spin />} /> : ''}
              </Button>
            </Form.Item>
          </Form>
        </div>
      </section>
    </div>
  );
};
