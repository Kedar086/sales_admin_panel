import React, { useRef, useState } from 'react'
import { toast, ToastContainer } from 'react-toastify';
import "react-toastify/dist/ReactToastify.css";
import './auth.css'
import { Login_Me } from '../../config/auth_functions';
import { useDispatch } from 'react-redux';
import { loginDetails, resetSlice, setAuthToken, setpartnerDetails } from '../../Redux/reducers/authSlice';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLock, faLockOpen, faUser } from '@fortawesome/free-solid-svg-icons';
import { LoadingOutlined } from '@ant-design/icons';
import { Spin } from 'antd';
import { ConvertDateTime } from '../../Vendor/Moment';
import { updateDateRange } from '../../Redux/reducers/filterSlice';

// import { clearStore } from '../../Redux/reducers/filterSlice';

// Get today's date
const today = new Date();
today.setDate(today.getDate() + 1);

// Get the date from 7 days ago
const sevenDaysAgo = new Date();
sevenDaysAgo.setDate(today.getDate() - 8);

export const Login = () => {
    const [partnerData, setpartnerData] = useState([]);
    const [icon, setIcon] = useState(faLock);
    const [typePswrd, setTypePswrd] = useState("password");
    const [formSubmitted, setformSubmitted] = useState(false)
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const toastRef = useRef(null);

    const detailsUpdate = (e, name) => {
        setpartnerData({ ...partnerData, [name]: e.target.value })
    }

    const showPassword = () => {
        typePswrd === "password" ? setTypePswrd("text") : setTypePswrd("password");
        icon === faLock
            ? setIcon(faLockOpen)
            : setIcon(faLock);
    };

    const submitForm = (e) => {
        e.preventDefault();
        if (toastRef.current) {
            toast.dismiss(toastRef.current); // Dismiss the previous toast if it exists
        }
        const payload = partnerData;
        if (payload['userNameEmail'] && payload['userNameEmail']?.includes('@')) {
            payload['useremail'] = payload['userNameEmail'];
        }
        else {
            payload['username'] = payload['userNameEmail'];
        }
        setformSubmitted(true)

        delete payload.userNameEmail;

        Login_Me(payload).then((data) => {
            // dispatch(loginReducer(data?.data?.type))
            if (data?.code === 200) {
                dispatch(resetSlice())
                dispatch(loginDetails(data?.data))
                toastRef.current = toast.success("Login Successfully !", {
                    position: "top-right"
                });
                dispatch(setAuthToken(data?.data?.AuthToken))
                dispatch(updateDateRange({
                    startDate: ConvertDateTime(sevenDaysAgo, 'YYYY-MM-DD'),
                    endDate: ConvertDateTime(today, 'YYYY-MM-DD')
                }))
                if (data?.data?.partnerId) {
                    dispatch(setpartnerDetails({
                        'partnerid': data?.data?.partnerId,
                        'partnername': data?.data?.name
                    }))
                }
                navigate("/dashboard/Home");
            }
            else {
                toastRef.current = toast.error(data?.response?.data.message, {
                    position: "top-right"
                });
            }
            setformSubmitted(false)

        }).catch((err) => {
            setformSubmitted(false)

            toastRef.current = toast.error(err, {
                position: "top-right"
            });
        })
    }

    return (
        <>
            {/* <!-- Log in  Form --> */}
            <ToastContainer />

            <section className="sign-in auth-pages">
                <div className="container">
                    <div className="signin-content">
                        <div className="signin-image">
                            <figure><img src={require('../../assets/images/signin-image.jpg')} alt="Login" /></figure>
                        </div>

                        <div className="signin-form">
                            <h2 className="form-title">Aerohub Login</h2>
                            <form id="login_page" onSubmit={(e) => submitForm(e)}>
                                <div className="form-group">
                                    <label htmlFor="userNameEmail"><FontAwesomeIcon icon={faUser} /></label>
                                    <input type="text" name="userNameEmail" id="your_name" defaultValue={partnerData.userNameEmail}
                                        placeholder="Username / Email" onChange={(e) => detailsUpdate(e, 'userNameEmail')} required />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="password"><FontAwesomeIcon icon={icon} onClick={showPassword} /></label>
                                    <input type={typePswrd} name="password" id="your_pass" defaultValue={partnerData.password}
                                        placeholder="Password" onChange={(e) => detailsUpdate(e, 'password')} required />
                                </div>
                                {/* <div className="form-group">
                                    <input type="checkbox" name="remember-me" id="remember-me" className="agree-term" />
                                    <label htmlFor="remember-me" className="label-agree-term">Remember me</label>
                                </div> */}
                                <div className="form-group form-button">
                                    <input type="submit" name="signin" id="signin" className="form-submit" value={formSubmitted ? 'Logging in....' : "Log in"} disabled={formSubmitted} />
                                    {formSubmitted ? <Spin indicator={<LoadingOutlined className="fs-6 ml-2 text-white" spin />} /> : ''}
                                </div>

                                <Link to="/auth/Forgotpassword">I forgot my password</Link>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </>
    )
}