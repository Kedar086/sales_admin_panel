import { createSlice } from '@reduxjs/toolkit'

export const ListingSlice = createSlice({
    name: 'partner_listing',
    initialState: {
        partners_list : [],
        Devices_list: []
    },
    reducers: {
        storePartnerList: (state, action) => {
            state.partners_list = action.payload.partnerlist
            return state;
        },
        storeDeviceList: (state, action) => {
            state.Devices_list = action.payload.devicelist
            return state;
        }
    },
})

// Action creators are generated for each case reducer function
export const { storePartnerList, storeDeviceList } = ListingSlice.actions

export default ListingSlice.reducer