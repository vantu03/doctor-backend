export const CODES = {
    SUCCESS: 0,

    // Auth
    INVALID_TOKEN: 1001,
    EXPIRED_TOKEN: 1002,
    INVALID_REFRESH_TOKEN: 1003,
    UNAUTHORIZED: 1004,
    FORBIDDEN: 1005,

    // Validation
    VALIDATION_ERROR: 2001,
    MISSING_FIELD: 2002,
    INVALID_FORMAT: 2003,
    NOT_FOUND: 2004,

    // User
    USER_NOT_FOUND: 3001,
    USER_ALREADY_EXISTS: 3002,
    USER_INACTIVE: 3003,

    // Database
    DB_ERROR: 4001,
    DB_DUPLICATE: 4002,
    DB_NOT_FOUND: 4003,

    // External API
    ZALO_API_ERROR: 5001,
    GOOGLE_API_ERROR: 5002,
    EXTERNAL_SERVICE_ERROR: 5003,

    // Rate limit
    RATE_LIMITED: 6001,

    // Server
    UNKNOWN_ERROR: 9999,
} as const;


//  error message
const ERROR_MESSAGES: Record<number, string> = {
    // Success
    [CODES.SUCCESS]: "Success",

    // Auth
    [CODES.INVALID_TOKEN]: "Invalid token",
    [CODES.EXPIRED_TOKEN]: "Token expired",
    [CODES.INVALID_REFRESH_TOKEN]: "Invalid refresh token",
    [CODES.UNAUTHORIZED]: "Unauthorized",
    [CODES.FORBIDDEN]: "Access denied",

    // Validation
    [CODES.VALIDATION_ERROR]: "Validation error",
    [CODES.MISSING_FIELD]: "Missing required field",
    [CODES.INVALID_FORMAT]: "Invalid data format",
    [CODES.NOT_FOUND]: "Not found",

    // User 
    [CODES.USER_NOT_FOUND]: "User not found",
    [CODES.USER_ALREADY_EXISTS]: "User already exists",
    [CODES.USER_INACTIVE]: "User is inactive",

    // Database
    [CODES.DB_ERROR]: "Database error",
    [CODES.DB_DUPLICATE]: "Duplicate entry",
    [CODES.DB_NOT_FOUND]: "Record not found",

    // External API
    [CODES.ZALO_API_ERROR]: "Zalo API error",
    [CODES.GOOGLE_API_ERROR]: "Google API error",
    [CODES.EXTERNAL_SERVICE_ERROR]: "External service error",

    // Rate limit
    [CODES.RATE_LIMITED]: "Too many requests. Please try again later.",

    // Unknown
    [CODES.UNKNOWN_ERROR]: "Unknown error",
};

// HTTP status
const ERROR_HTTP_STATUS: Record<number, number> = {
    [CODES.SUCCESS]: 200,

    // Auth
    [CODES.INVALID_TOKEN]: 401,
    [CODES.EXPIRED_TOKEN]: 401,
    [CODES.INVALID_REFRESH_TOKEN]: 400,
    [CODES.UNAUTHORIZED]: 401,
    [CODES.FORBIDDEN]: 403,

    // Validation
    [CODES.VALIDATION_ERROR]: 400,
    [CODES.MISSING_FIELD]: 400,
    [CODES.INVALID_FORMAT]: 400,
    [CODES.NOT_FOUND]: 404,


    // User
    [CODES.USER_NOT_FOUND]: 401,
    [CODES.USER_ALREADY_EXISTS]: 409,
    [CODES.USER_INACTIVE]: 403,

    // Database
    [CODES.DB_ERROR]: 500,
    [CODES.DB_DUPLICATE]: 409,
    [CODES.DB_NOT_FOUND]: 404,

    // External API
    [CODES.ZALO_API_ERROR]: 502,
    [CODES.GOOGLE_API_ERROR]: 502,
    [CODES.EXTERNAL_SERVICE_ERROR]: 502,

    // Rate limit
    [CODES.RATE_LIMITED]: 429,

    // Unknown error
    [CODES.UNKNOWN_ERROR]: 500,
};


export interface IApiResponse {
    error?: number;
    message?: string | null;
    data?: any;
}

const ApiResponse = ({
    error = CODES.SUCCESS,
    message = null,
    data = null
}: IApiResponse) => {
    return {
        error,
        message: message ?? ERROR_MESSAGES[error] ?? "Unknown error",
        data
    };
};

export const sendError = ({res, code}: {res:any, code:number}) => {
    return res
      .status(ERROR_HTTP_STATUS[code] ?? 500)
      .json(ApiResponse({ error: code }));
};

export const sendSuccess = ({
    res,
    message = ERROR_MESSAGES[CODES.SUCCESS],
    data = null,
}: {
    res: any;
    message?: string | null;
    data?: any;
}) => {
    return res
        .status(ERROR_HTTP_STATUS[CODES.SUCCESS])
        .json(
            ApiResponse({
                error: CODES.SUCCESS,
                data,
                message,
            })
        );
};
