import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    loginType: '',
    token: '',
    isLogin: false,
    userAccess: [],
    partnerdetails: {
        partnerid: '',
        partnername: ''
    },
    loginData: ''
};


export const AuthSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        resetSlice: () => {
            return initialState;
        },
        setAuthToken: (state, action) => {
            state.token = action?.payload
            state.isLogin = true
            return state;
        },
        SignoutUser: (state) => {
            state.token = ''
            state.isLogin = false
            state.partnerdetails.partnerid = ''
            state.partnerdetails.partnername = ''
            return state;
            // return initialState;
        },
        loginDetails: (state, action) => {
            state.loginType = action?.payload?.type
            state.userAccess = action?.payload?.userRights
            state.loginData = action?.payload
            return state;
        },
        setpartnerDetails: (state, action) => {
            state.partnerdetails.partnerid = action.payload.partnerid
            state.partnerdetails.partnername = action.payload.partnername
            return state;
        }
    },
})

// Action creators are generated for each case reducer function
export const { resetSlice, setAuthToken, SignoutUser, loginDetails, setpartnerDetails } = AuthSlice.actions

export default AuthSlice.reducer