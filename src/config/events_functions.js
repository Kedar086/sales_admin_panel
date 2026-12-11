import {
  GET_ADS,
  GET_CREWLOGS,
  GET_GAMES,
  GET_MOVIES,
  GET_MUSIC,
  GET_OTHERLOGS,
  GET_REPORTS_FILTERS,
  GET_RETAIL,
  GET_TVSHOWS,
  GET_UNIQUE_HOMEPAGELOGIN,
  GetAdLeads,
  HOST_DISPLAYLOGS,
  HOST_USERS,
  HOST_WISE_LOGS,
  lastsyncHost,
  RETAIL_ORDERS_RECORDS,
  SettingHostFeatures,
  TOP_CONTENT_ANALYTICS,
  TOP_CONTENT,
} from "./apiEndpoints";
import { GetAPI, PostAPI } from "./apiMethods";

// Event logs api methods ////////////////////////////////////////////////////////////
export const GET_ADS_EVENTS = async (body) => {
  return PostAPI(GET_ADS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_MOVIES_EVENTS = async (body) => {
  return PostAPI(GET_MOVIES, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_MUSIC_EVENTS = async (body) => {
  return PostAPI(GET_MUSIC, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_TVSHOWS_EVENTS = async (body) => {
  return PostAPI(GET_TVSHOWS, body)
    .then((data) => {
      console.log(data);
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_GAMES_EVENTS = async (body) => {
  return PostAPI(GET_GAMES, body)
    .then((data) => {
      console.log(data);
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_OTHERS_EVENTS = async (body) => {
  return PostAPI(GET_OTHERLOGS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_HOMEPAGELOGIN = async (body) => {
  return PostAPI(GET_UNIQUE_HOMEPAGELOGIN, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_HOSTLASTSYNC = async (body) => {
  return PostAPI(lastsyncHost, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};
export const GET_ADS_LEADS = async (body) => {
  return PostAPI(GetAdLeads, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_CREW_LOGS = async (body) => {
  return PostAPI(GET_CREWLOGS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_HOST_DISPLAYLOGS = async (body) => {
  return PostAPI(HOST_DISPLAYLOGS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_RETAIL_ORDERS = async (body) => {
  return PostAPI(RETAIL_ORDERS_RECORDS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_RETAIL_LOGS = async (body) => {
  return PostAPI(GET_RETAIL, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_HOST_USERS = async (body) => {
  return PostAPI(HOST_USERS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_HOST_DETAILS = async (body) => {
  return PostAPI(HOST_WISE_LOGS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_HOST_SETTINGS = async (body) => {
  return GetAPI(SettingHostFeatures, { 'uniqueKeys': true })
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
}

export const GET_REPORTS_FILTERS_ITEMS = async (body) => {
  return PostAPI(GET_REPORTS_FILTERS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_TOP_CONTENT_ANALYTICS = async (body) => {
  return PostAPI(TOP_CONTENT_ANALYTICS, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

export const GET_TOP_CONTENT = async (body) => {
  return PostAPI(TOP_CONTENT, body)
    .then((data) => {
      return data;
    })
    .catch((error) => {
      console.log(error);
      return error;
    });
};

