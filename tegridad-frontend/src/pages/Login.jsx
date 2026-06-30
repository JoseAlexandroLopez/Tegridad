import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectTo = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const redirectFromQuery = params.get("redirectTo");
    const redirectFromState = location.state?.redirectTo;

    const finalRedirect = redirectFromState || redirectFromQuery || "/dashboard";

    // Seguridad básica: evita redirecciones externas.
    if (!String(finalRedirect).startsWith("/")) {
      return "/dashboard";
    }

    return finalRedirect;
  }, [location.search, location.state]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (token && user) {
      navigate(redirectTo, { replace: true });
    }
  }, [navigate, redirectTo]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const validateForm = () => {
    if (!formData.email.trim()) {
      return "El correo electrónico es obligatorio.";
    }

    if (!formData.password.trim()) {
      return "La contraseña es obligatoria.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      };

      const res = await API.post("/auth/login", payload);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate(redirectTo, { replace: true });
    } catch (err) {
      console.error("Error al iniciar sesión:", err);

      setError(
        err.response?.data?.message ||
          "No se pudo iniciar sesión. Verifica tu correo y contraseña."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-zinc-950 font-sans transition-colors duration-300">
      <Navbar />

      <main className="flex-grow flex items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-[#6a8e23] opacity-10 dark:opacity-5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-[#ff5a00] opacity-10 dark:opacity-5 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="max-w-5xl w-full bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col md:flex-row border border-gray-100 dark:border-zinc-800/80 transition-colors relative z-10">
          <div className="md:w-5/12 bg-gradient-to-br from-[#6a8e23] to-[#4c6619] dark:from-[#4c6619] dark:to-[#2d3d0f] p-12 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-[0.04] rounded-full -mr-20 -mt-20 pointer-events-none"></div>

            <div className="absolute bottom-0 left-0 w-40 h-40 bg-yellow-300 opacity-10 rounded-full -ml-10 -mb-10 blur-2xl pointer-events-none"></div>

            <div className="relative z-10">
              <h2 className="text-4xl font-black mb-4 leading-tight tracking-tight mt-4">
                Bienvenido de nuevo.
              </h2>

              <p className="text-green-50/90 text-sm leading-relaxed mb-8 font-medium">
                Accede a tu cuenta para comprar pasajes, revisar tus boletos,
                descargar boletas y gestionar tus TegriPuntos.
              </p>

              <div className="space-y-4">
                <div className="flex items-center gap-4 bg-white/10 p-3.5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <div className="bg-white/20 p-2.5 rounded-xl text-xl shadow-inner">
                    🎫
                  </div>

                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-yellow-300">
                      Pasajes Digitales
                    </h4>

                    <p className="text-xs text-white/90 font-medium">
                      Compra, reserva y descarga tus boletos en PDF.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/10 p-3.5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <div className="bg-white/20 p-2.5 rounded-xl text-xl shadow-inner">
                    🎁
                  </div>

                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-yellow-300">
                      TegriPuntos
                    </h4>

                    <p className="text-xs text-white/90 font-medium">
                      Acumula puntos por cada viaje realizado.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 bg-white/10 p-3.5 rounded-2xl border border-white/10 backdrop-blur-sm">
                  <div className="bg-white/20 p-2.5 rounded-xl text-xl shadow-inner">
                    🚌
                  </div>

                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-yellow-300">
                      Viajes Seguros
                    </h4>

                    <p className="text-xs text-white/90 font-medium">
                      Consulta rutas, horarios y asientos disponibles.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-green-100/60 mt-12 relative z-10 font-bold uppercase tracking-wider">
              Tegridad S.A. • Sistema de Transporte
            </div>
          </div>

          <div className="md:w-7/12 p-8 lg:p-12 flex flex-col justify-center bg-white dark:bg-zinc-900 transition-colors">
            <div className="mb-8">
              <h3 className="text-3xl font-black text-gray-900 dark:text-white mb-2">
                Iniciar Sesión
              </h3>

              <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium">
                Ingresa tus credenciales para continuar.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-xl text-sm mb-6 border border-red-200 dark:border-red-900/30 font-bold flex items-center gap-2">
                <span>⚠️</span> {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Correo Electrónico
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="ejemplo@correo.com"
                  required
                  className="w-full px-4 py-3.5 border border-gray-200 dark:border-zinc-700/60 rounded-xl bg-gray-50 dark:bg-zinc-800/50 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition-all placeholder-gray-400 dark:placeholder-zinc-600 shadow-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Contraseña
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Ingresa tu contraseña"
                  required
                  className="w-full px-4 py-3.5 border border-gray-200 dark:border-zinc-700/60 rounded-xl bg-gray-50 dark:bg-zinc-800/50 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition-all placeholder-gray-400 dark:placeholder-zinc-600 shadow-sm"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#6a8e23] hover:bg-[#55721c] text-white py-3.5 rounded-xl font-black transition duration-300 shadow-lg shadow-green-700/20 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed mt-2 flex justify-center items-center gap-2 uppercase tracking-wider text-sm border-none"
              >
                {loading ? "Ingresando..." : "Ingresar"}
              </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-500 dark:text-zinc-400 border-t border-gray-100 dark:border-zinc-800 pt-5 font-medium">
              ¿No tienes una cuenta?{" "}
              <Link
                to="/register"
                state={{ redirectTo }}
                className="text-[#ff5a00] font-black hover:underline transition cursor-pointer"
              >
                Regístrate aquí
              </Link>
            </div>

            <button
              type="button"
              onClick={() => navigate("/")}
              className="mt-4 text-xs font-black text-gray-400 dark:text-zinc-500 hover:text-[#6a8e23] dark:hover:text-[#84b32b] transition uppercase tracking-wider"
            >
              Volver al inicio
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}