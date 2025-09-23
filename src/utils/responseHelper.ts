

import AESHelper from "./aesHelper";

type AnyData =
  | string
  | number
  | boolean
  | null
  | undefined
  | Date
  | AnyData[]
  | { [key: string]: AnyData };

export function nullHandler(data: AnyData): AnyData {
  if (Array.isArray(data)) return data.map(nullHandler);

  if (data instanceof Date) return data.toISOString();

  if (typeof data === "object" && data !== null) {
    const result: Record<string, AnyData> = {};
    for (const key in data) {
      const value = data[key];
      if (value === null || value === undefined) {
        result[key] = "";
      } else if (value instanceof Date) {
        result[key] = value.toISOString();
      } else if (Array.isArray(value)) {
        result[key] = nullHandler(value);
      } else if (typeof value === "object") {
        result[key] = nullHandler(value);
      } else {
        result[key] = value;
      }
    }
    return result;
  }

  return data;
}

export function sendResponse(
  res: any,
  result: any,
  message: string,
  status: number = 200,
  app?: string
) {
  const baseData = nullHandler(result);

  const response: any = {
    status,
    message,
    data: baseData,
    // data: app ? AESHelper.encrypt(JSON.stringify(baseData)) : baseData,
    //  data: app
    // ? (
    //     JSON.stringify({
    //       status,
    //       message,
    //       ...(typeof baseData === 'object' && baseData !== null ? baseData : { value: baseData })
    //     })
    //   )
    // : baseData,
    // userStatus: getUserStatus(),
    // appVersions: getAppVersions(),
    // userNotification: getUserNotification(),
  };


  if (app) {
    const encrypted = AESHelper.encrypt(JSON.stringify(response));
    return res.status(status).json({ data: encrypted });
  }
  return res.status(status).json(response);
}

export function sendError(
  res: any,
  error: string,
  errorMessages: any = {},
  code: number = 404,
  encrypt: boolean = false
) {
  const response: any = {
    status: code,
    message: error,
    // data: encrypt === true ? AESHelper.encrypt(JSON.stringify(errorMessages)) : {},
    userStatus: getUserStatus(),
    appVersions: getAppVersions(),
    userNotification: getUserNotification(),
  };

  if (Object.keys(errorMessages).length) {
    response.data = nullHandler(errorMessages);
  }

  if (encrypt) {
    const encrypted = AESHelper.encrypt(JSON.stringify(response));
    return res.status(code).json({ data: encrypted });
  }
  return res.status(code).json(response);
}

// Dummy placeholder functions – replace with your actual logic
function getUserStatus() {
  return "Active"; // Replace with actual logic
}

function getAppVersions() {
  return "1.0.0"; // Replace with dynamic versioning
}

function getUserNotification() {
  return 0; // Replace with notification data
}
