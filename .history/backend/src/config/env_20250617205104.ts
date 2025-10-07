import dotenv from "dotenv";
dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",

  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
  googleCallbackUrl: process.env.GOOGLE_CALLBACK_URL || "",

  facebookClientId: process.env.FACEBOOK_APP_ID || "",
  facebookClientSecret: process.env.FACEBOOK_APP_SECRET || "",
  facebookCallbackUrl: process.env.FACEBOOK_CALLBACK_URL || "",

  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",

  emailUser: process.env.EMAIL_USER || "",
  emailPass: process.env.EMAIL_PASS || "",
};
