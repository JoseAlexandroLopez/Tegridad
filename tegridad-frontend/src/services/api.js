import axios from "axios";

/*
|--------------------------------------------------------------------------
| Configuración base de Axios
|--------------------------------------------------------------------------
| En desarrollo usará localhost.
| Si luego subes el backend a la nube, puedes crear una variable:
| VITE_API_URL=https://tu-backend.com/api
|--------------------------------------------------------------------------
*/

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5001/api",
  timeout: 15000,
});

/*
|--------------------------------------------------------------------------
| Interceptor de petición
|--------------------------------------------------------------------------
| Antes de enviar cada petición, revisa si existe token en localStorage.
| Si existe, lo agrega automáticamente como Bearer Token.
|--------------------------------------------------------------------------
*/

API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/*
|--------------------------------------------------------------------------
| Interceptor de respuesta
|--------------------------------------------------------------------------
| Si el backend responde 401 o 403 por token vencido/inválido,
| se limpia la sesión y se manda al login.
|--------------------------------------------------------------------------
*/

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    const currentPath = window.location.pathname + window.location.search;

    const isAuthPage =
      window.location.pathname === "/login" ||
      window.location.pathname === "/register";

    if ((status === 401 || status === 403) && !isAuthPage) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.removeItem("activeCoupon");

      const redirectTo = encodeURIComponent(currentPath);

      window.location.href = `/login?redirectTo=${redirectTo}`;
    }

    return Promise.reject(error);
  }
);

export default API;