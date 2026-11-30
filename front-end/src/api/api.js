import axios from "axios";

// 1. Resolve API base URL ensuring /api prefix is always present
const rawBaseURL = import.meta.env.VITE_API_URL || "https://campusspend-backend.onrender.com/api";
const normalizedBaseURL = rawBaseURL.replace(/\/+$/, "").endsWith("/api")
  ? rawBaseURL.replace(/\/+$/, "")
  : `${rawBaseURL.replace(/\/+$/, "")}/api`;

// 2. Create the Axios instance
const API = axios.create({
  baseURL: normalizedBaseURL,
});

// 3. Add the Interceptor
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
}, (error) => {
  return Promise.reject(error);
});

export default API;