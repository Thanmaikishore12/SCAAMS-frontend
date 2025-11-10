import axios from "axios";

// ✅ Updated baseURL to your deployed backend
const API = axios.create({
  baseURL: "https://scaams-backend.onrender.com/api",
});

// ✅ Automatically attach JWT token from localStorage (if exists)
API.interceptors.request.use((config) => {
  try {
    const auth = JSON.parse(localStorage.getItem("auth"));
    if (auth?.token) {
      config.headers.Authorization = `Bearer ${auth.token}`;
    }
  } catch (error) {
    console.error("Auth token error:", error);
  }
  return config;
});

export default API;
