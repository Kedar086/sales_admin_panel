import { GET_MONTHLY_SURVEYFEEDBACK, GET_SHOPPING, GET_SURVEYFEEDBACK, GET_PASSENGER_PROFILES } from "./apiEndpoints"
import { PostAPI } from "./apiMethods"

// forms post api's /////////////////////////////////////////////////////////////////

export const GET_SURVEYFEEDBACK_EVENTS = (async (body) => {
    return PostAPI(GET_SURVEYFEEDBACK, body).then((data) => {
        return data
    })
        .catch((error) => {
            console.log(error)
            return error
        })
})
export const GET_MONTHLY_FEEDBACK = (async (body) => {
    return PostAPI(GET_MONTHLY_SURVEYFEEDBACK, body).then((data) => {
        return data
    })
        .catch((error) => {
            console.log(error)
            return error
        })
})

export const GET_SHOPPING_EVENTS = (async () => {
    const body = {
        "pageNo": 1,
        "pageSize": 25,
        "filter": {
            "startDate": "2023-01-13",
            "endDate": "2026-03-25"
        }
    }
    return PostAPI(GET_SHOPPING, body).then((data) => {
        console.log(data)
        return data
    })
        .catch((error) => {
            console.log(error)
            return error
        })
})

export const GET_PASSENGER_PROFILES_EVENTS = (async (body) => {
    return PostAPI(GET_PASSENGER_PROFILES, body).then((data) => {
        return data
    })
        .catch((error) => {
            console.log(error)
            return error
        })
})


