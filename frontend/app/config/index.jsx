import axios from "axios";

export const clientServer = axios.create({
  baseURL: "https://full-stack-proconnet-platform.onrender.com",
  timeout: 15000,
});
