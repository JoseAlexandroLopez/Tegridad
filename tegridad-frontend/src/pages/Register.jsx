import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import API from "../services/api";
import Navbar from "../components/Navbar";
import DniLookupInput from "../components/common/DniLookupInput";

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();

  const queryParams = new URLSearchParams(location.search);

  const redirectTo = useMemo(() => {
    const fromState = location.state?.redirectTo;
    const fromQuery = queryParams.get("redirectTo");

    const target = fromState || fromQuery || "/dashboard";

    if (!target.startsWith("/") || target.startsWith("//")) {
      return "/dashboard";
    }

    return target;
  }, [location.state, location.search]);

  const [formData, setFormData] = useState({
    nombres: "",
    apellidos: "",
    dni: "",
    telefono: "",
    email: "",
    password: "",
    confirmPassword: "",
    adminCode: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "telefono") {
      const cleanValue = value.replace(/\D/g, "").slice(0, 9);

      setFormData((prev) => ({
        ...prev,
        telefono: cleanValue,
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDniFound = (person) => {
    const nombres = person.nombres || "";

    const apellidos =
      [person.apellido_paterno, person.apellido_materno]
        .filter(Boolean)
        .join(" ") || "";

    setFormData((prev) => ({
      ...prev,
      dni: person.dni || prev.dni,
      nombres: nombres || prev.nombres,
      apellidos: apellidos || prev.apellidos,
    }));
  };

  const validateForm = () => {
    const nombres = formData.nombres.trim();
    const apellidos = formData.apellidos.trim();
    const dni = formData.dni.trim();
    const telefono = formData.telefono.trim();
    const email = formData.email.trim();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (!nombres || !apellidos || !dni || !telefono || !email || !password) {
      return "Completa todos los campos obligatorios.";
    }

    if (!/^\d{8}$/.test(dni)) {
      return "El DNI debe tener 8 dígitos.";
    }

    if (!/^\d{9}$/.test(telefono)) {
      return "El teléfono debe tener 9 dígitos.";
    }

    if (password.length < 6) {
      return "La contraseña debe tener mínimo 6 caracteres.";
    }

    if (password !== confirmPassword) {
      return "Las contraseñas no coinciden.";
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

    setLoading(true);

    try {
      const payload = {
        nombres: formData.nombres.trim(),
        apellidos: formData.apellidos.trim(),
        dni: formData.dni.trim(),
        telefono: formData.telefono.trim(),
        email: formData.email.trim(),
        password: formData.password,
        adminCode: formData.adminCode.trim(),
      };

      await API.post("/auth/register", payload);

      const loginResponse = await API.post("/auth/login", {
        email: payload.email,
        password: payload.password,
      });

      const { token, user } = loginResponse.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate(redirectTo, { replace: true });
    } catch (err) {
      console.error("Error al registrar usuario:", err);

      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "No se pudo crear la cuenta. Intenta nuevamente.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-zinc-950 text-gray-800 dark:text-zinc-200 transition-colors duration-300">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <section className="hidden lg:block">
            <div className="bg-gradient-to-br from-[#6a8e23] to-[#4c6619] rounded-[2rem] p-10 text-white shadow-xl overflow-hidden relative">
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full"></div>
              <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-black/10 rounded-full"></div>

              <div className="relative z-10">
                <span className="inline-block bg-yellow-400 text-yellow-900 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider">
                  Bienvenido a TEGRIDAD
                </span>

                <h1 className="mt-6 text-5xl font-black leading-tight">
                  Crea tu cuenta y empieza a viajar mejor.
                </h1>

                <p className="mt-5 text-green-50 text-base leading-relaxed font-medium max-w-md">
                  Compra pasajes, reserva asientos, usa cupones y acumula
                  TegriPuntos por cada viaje pagado.
                </p>

                <div className="mt-10 grid grid-cols-1 gap-4">
                  <div className="bg-white/10 border border-white/20 rounded-2xl p-5">
                    <p className="text-sm font-black">🎫 Compra rápida</p>
                    <p className="text-xs text-green-50 mt-1">
                      Elige tu ruta, asiento y método de pago.
                    </p>
                  </div>

                  <div className="bg-white/10 border border-white/20 rounded-2xl p-5">
                    <p className="text-sm font-black">⭐ TegriPuntos</p>
                    <p className="text-xs text-green-50 mt-1">
                      Gana puntos y canjéalos por descuentos.
                    </p>
                  </div>

                  <div className="bg-white/10 border border-white/20 rounded-2xl p-5">
                    <p className="text-sm font-black">📱 PWA disponible</p>
                    <p className="text-xs text-green-50 mt-1">
                      Usa TEGRIDAD como aplicación instalada.
                    </p>
                  </div>

                  <div className="bg-white/10 border border-white/20 rounded-2xl p-5">
                    <p className="text-sm font-black">🪪 Consulta DNI</p>
                    <p className="text-xs text-green-50 mt-1">
                      Autocompletado mediante API externa protegida desde el
                      backend.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="w-full max-w-xl mx-auto">
            <div className="bg-white dark:bg-zinc-900 rounded-[2rem] shadow-xl border border-gray-100 dark:border-zinc-800 p-8 sm:p-10">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-black text-gray-900 dark:text-white">
                  Crear cuenta
                </h2>

                <p className="mt-2 text-sm font-medium text-gray-500 dark:text-zinc-400">
                  Regístrate para comprar pasajes y acumular beneficios.
                </p>
              </div>

              {error && (
                <div className="mb-6 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 rounded-2xl px-4 py-3 text-sm font-bold">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
                      Nombres
                    </label>

                    <input
                      type="text"
                      name="nombres"
                      value={formData.nombres}
                      onChange={handleChange}
                      placeholder="Ej. Jhojan"
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[#6a8e23]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
                      Apellidos
                    </label>

                    <input
                      type="text"
                      name="apellidos"
                      value={formData.apellidos}
                      onChange={handleChange}
                      placeholder="Ej. Seguil Osores"
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[#6a8e23]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <DniLookupInput
                    value={formData.dni}
                    onChange={(dni) =>
                      setFormData((prev) => ({
                        ...prev,
                        dni,
                      }))
                    }
                    onFound={handleDniFound}
                    label="DNI"
                    placeholder="12345678"
                    disabled={loading}
                  />

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
                      Teléfono
                    </label>

                    <input
                      type="text"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      maxLength="9"
                      placeholder="987654321"
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[#6a8e23]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
                    Correo electrónico
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="correo@ejemplo.com"
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[#6a8e23]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
                      Contraseña
                    </label>

                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Mínimo 6 caracteres"
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[#6a8e23]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
                      Confirmar contraseña
                    </label>

                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Repite tu contraseña"
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[#6a8e23]"
                    />
                  </div>
                </div>
                {formData.email.trim().toLowerCase().endsWith("@tegridad.com") && (
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
                      Código de administrador
                    </label>

                    <input
                      type="password"
                      name="adminCode"
                      value={formData.adminCode}
                      onChange={handleChange}
                      placeholder="Código interno TEGRIDAD"
                      className="w-full px-4 py-3 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-900/40 text-sm font-bold outline-none focus:ring-2 focus:ring-purple-600"
                    />

                    <p className="mt-2 text-xs font-bold text-purple-600 dark:text-purple-400">
                      Este campo solo aplica para cuentas administrativas con correo corporativo.
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#ff5a00] hover:bg-[#e04f00] disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-xl text-xs font-black uppercase tracking-wider transition shadow-md"
                >
                  {loading ? "Creando cuenta..." : "Registrarme"}
                </button>
              </form>

              <div className="mt-6 text-center">
                <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium">
                  ¿Ya tienes una cuenta?{" "}
                  <Link
                    to="/login"
                    state={{ redirectTo }}
                    className="font-black text-[#6a8e23] dark:text-[#84b32b] hover:underline"
                  >
                    Inicia sesión
                  </Link>
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}