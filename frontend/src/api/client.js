import axios from "axios";

// En prod (même origine), base vide. En local Vite, pointer vers le backend.
export const API_BASE =
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? "http://localhost:5000" : "");

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      const isAuthRoute =
        window.location.pathname.startsWith("/login") ||
        window.location.pathname.startsWith("/forgot") ||
        window.location.pathname.startsWith("/reset-password");
      if (!isAuthRoute) {
        localStorage.clear();
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  }
);

export default api;
