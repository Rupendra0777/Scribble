// import axios from "axios";
// import { Meta } from "react-router";

// const BASE_URL =
//   import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api";

// const api = axios.create({
//   baseURL: BASE_URL,
// });

// export default api;

import axios from "axios";

const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, "");

const BASE_URL = import.meta.env.DEV
  ? "http://localhost:5001/api"
  : apiUrl
    ? `${apiUrl}/api`
    : "/api";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

export default api;
