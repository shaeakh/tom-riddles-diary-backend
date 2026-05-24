import dotenv from "dotenv";
dotenv.config();

const EnvConstants = {
  PORT: process.env.PORT || 3000,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  FRONTEND_1: process.env.FRONTEND_1 || "http://localhost:5173",
  FRONTEND_2: process.env.FRONTEND_2 || "http://localhost:5173",
};

export default EnvConstants;
