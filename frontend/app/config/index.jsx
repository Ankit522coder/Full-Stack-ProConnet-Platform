import axios from "axios";

const defaultApiUrl =
  process.env.NODE_ENV === "development"
    ? "http://localhost:9080"
    : "https://full-stack-proconnet-platform.onrender.com";

export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || defaultApiUrl
).replace(/\/+$/, "");

export const clientServer = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});
