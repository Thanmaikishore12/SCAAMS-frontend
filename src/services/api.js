// frontend/src/services/api.js
import axios from "axios";

// change if your backend runs on a different host/port
const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

// If you stored auth after login, e.g. localStorage.setItem('auth', JSON.stringify({ token, role, user }))
API.interceptors.request.use((config) => {
  try {
    const auth = JSON.parse(localStorage.getItem("auth"));
    if (auth?.token) config.headers.Authorization = `Bearer ${auth.token}`;
  } catch {}
  return config;
});

export default API;
