import { DELETE_ADS_DATA, GET_ALL_ADS_DATA, UPLOAD_AD, UPDATE_AD } from "../apiEndpoints"
import { DeleteAPI, GetAPI, PostAPI, PatchAPI } from "../apiMethods";

export const UPLOAD_YOUR_AD = (async (Payload) => {
    const formdata = new FormData();
    formdata.append("file", Payload['file']);
    if (Payload['desktopfile'] !== "" && Payload['desktopfile']) {
        formdata.append("desktopfile", Payload['desktopfile']);
    }
    if (Payload['otherfile'] !== "" && Payload['otherfile']) {
        formdata.append("otherfile", Payload['otherfile']);
    }
    formdata.append("data", JSON.stringify(Payload.data))
    let multipartFormDataAllow = true;
    console.log(Payload.data)

    return PostAPI(UPLOAD_AD, formdata, multipartFormDataAllow)
        .then((data) => {
            return data
        })
        .catch((error) => {
            console.log(error)
            return error
        })
})

export const UPDATE_YOUR_AD = (async (Payload) => {
    const formdata = new FormData();
    formdata.append("file", Payload['file']);
    if (Payload['desktopfile'] !== "" && Payload['desktopfile']) {
        formdata.append("desktopfile", Payload['desktopfile']);
    }
    if (Payload['otherfile'] !== "" && Payload['otherfile']) {
        formdata.append("otherfile", Payload['otherfile']);
    }
    formdata.append("data", JSON.stringify(Payload.data))
    let multipartFormDataAllow = true;

    return PatchAPI(UPDATE_AD, formdata, multipartFormDataAllow)
        .then((data) => {
            return data
        })
        .catch((error) => {
            console.log(error)
            return error
        })
})

export const GET_ADS_LIST = (async (adType) => {
    let url = GET_ALL_ADS_DATA;
    if (adType) {
        url += `?adtype=${adType}`;
    }
    return GetAPI(url)
        .then((data) => {
            return data?.data
        })
        .catch((error) => {
            console.log(error);
            return error;
        })
})

// Delete an ads
export const UPDATE_A_ADVERTISE = (async (AdID) => {
    return DeleteAPI(DELETE_ADS_DATA + '?ad_id=' + AdID)
        .then((data) => {
            return data?.data
        }).catch((error) => {
            console.log(error)
            return error
        })
})
