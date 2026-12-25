import { defineMock } from "./base";

export default defineMock([
  {
    url: "auth/captcha",
    method: ["GET"],
    body: {
      code: "00000",
      data: {
        captchaId: "534b8ef2b0a24121bec76391ddd159f9",
        captchaBase64:
          "data:image/png;base64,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",
      },
      msg: "一切ok",
    },
  },

  {
    url: "auth/login",
    method: ["POST"],
    body: {
      code: "00000",
      data: {
        accessToken:
          "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsImRlcHRJZCI6MSwiZGF0YVNjb3BlIjoxLCJ1c2VySWQiOjIsImlhdCI6MTcyODE5MzA1MiwiYXV0aG9yaXRpZXMiOlsiUk9MRV9BRE1JTiJdLCJqdGkiOiJhZDg3NzlhZDZlYWY0OWY3OTE4M2ZmYmI5OWM4MjExMSJ9.58YHwL3sNNC22jyAmOZeSm-7MITzfHb_epBIz7LvWeA",
        tokenType: "Bearer",
        refreshToken:
          "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsImRlcHRJZCI6MSwiZGF0YVNjb3BlIjoxLCJ1c2VySWQiOjIsImlhdCI6MTcyODE5MzA1MiwiYXV0aG9yaXRpZXMiOlsiUk9MRV9BRE1JTiJdLCJqdGkiOiJhZDg3NzlhZDZlYWY0OWY3OTE4M2ZmYmI5OWM4MjExMSJ9.58YHwL3sNNC22jyAmOZeSm-7MITzfHb_epBIz7LvWeA",
        expiresIn: 7200,
      },
      msg: "一切ok",
    },
  },

  {
    url: "auth/refresh-token",
    method: ["POST"],
    body: {
      code: "00000",
      data: {
        accessToken:
          "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsImRlcHRJZCI6MSwiZGF0YVNjb3BlIjoxLCJ1c2VySWQiOjIsImlhdCI6MTcyODE5MzA1MiwiYXV0aG9yaXRpZXMiOlsiUk9MRV9BRE1JTiJdLCJqdGkiOiJhZDg3NzlhZDZlYWY0OWY3OTE4M2ZmYmI5OWM4MjExMSJ9.58YHwL3sNNC22jyAmOZeSm-7MITzfHb_epBIz7LvWeA",
        tokenType: "Bearer",
        refreshToken:
          "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbiIsImRlcHRJZCI6MSwiZGF0YVNjb3BlIjoxLCJ1c2VySWQiOjIsImlhdCI6MTcyODE5MzA1MiwiYXV0aG9yaXRpZXMiOlsiUk9MRV9BRE1JTiJdLCJqdGkiOiJhZDg3NzlhZDZlYWY0OWY3OTE4M2ZmYmI5OWM4MjExMSJ9.58YHwL3sNNC22jyAmOZeSm-7MITzfHb_epBIz7LvWeA",
        expiresIn: 7200,
      },
      msg: "一切ok",
    },
  },

  {
    url: "auth/logout",
    method: ["DELETE"],
    body: {
      code: "00000",
      data: {},
      msg: "string",
    },
  },
]);
