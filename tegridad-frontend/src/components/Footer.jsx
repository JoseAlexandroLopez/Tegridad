import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Footer() {
  const navigate = useNavigate();
  const year = new Date().getFullYear();

  const goToSection = (sectionId) => {
    sessionStorage.setItem("scrollToSection", sectionId);
    navigate("/");
  };

  return (
    <footer className="w-full bg-[#111827] dark:bg-black border-t-4 border-[#ff5a00] text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="inline-flex items-center mb-5">
              <span className="text-3xl font-black tracking-tight text-[#6a8e23]">
                TEG
              </span>
              <span className="text-3xl font-black tracking-tight text-[#ff5a00]">
                RIDAD
              </span>
            </Link>

            <p className="text-sm font-medium text-gray-300 leading-relaxed">
              Plataforma ERP para la gestión de transporte, venta de pasajes,
              programación de viajes, buses, reservas, pagos y beneficios con
              TegriPuntos.
            </p>

            <div className="mt-6 bg-white/5 rounded-2xl p-4 border border-white/10">
              <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                Estado del sistema
              </p>
              <p className="mt-1 text-sm font-black text-[#84b32b]">
                PWA activa • ERP Transporte
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-widest mb-5 text-white">
              Navegación
            </h3>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => goToSection("salidas")}
                className="block text-sm font-bold text-gray-300 hover:text-[#ff5a00] transition cursor-pointer"
              >
                Salidas disponibles
              </button>

              <button
                type="button"
                onClick={() => goToSection("promociones")}
                className="block text-sm font-bold text-gray-300 hover:text-[#ff5a00] transition cursor-pointer"
              >
                Promociones
              </button>

              <button
                type="button"
                onClick={() => goToSection("rutas-oficiales")}
                className="block text-sm font-bold text-gray-300 hover:text-[#ff5a00] transition cursor-pointer"
              >
                Rutas oficiales
              </button>

              <button
                type="button"
                onClick={() => goToSection("servicios")}
                className="block text-sm font-bold text-gray-300 hover:text-[#ff5a00] transition cursor-pointer"
              >
                Servicios
              </button>

              <Link
                to="/dashboard"
                className="block text-sm font-bold text-gray-300 hover:text-[#ff5a00] transition"
              >
                Dashboard
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-widest mb-5 text-white">
              Módulos
            </h3>

            <div className="space-y-3">
              <p className="text-sm font-bold text-gray-300">🎫 Pasajes</p>
              <p className="text-sm font-bold text-gray-300">🚌 Buses</p>
              <p className="text-sm font-bold text-gray-300">🛣️ Viajes</p>
              <p className="text-sm font-bold text-gray-300">💰 Ventas</p>
              <p className="text-sm font-bold text-gray-300">⭐ TegriPuntos</p>
              <p className="text-sm font-bold text-gray-300">📱 PWA instalada</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-black uppercase tracking-widest mb-5 text-white">
              Contacto
            </h3>

            <div className="space-y-4">
              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Ubicación
                </p>
                <p className="mt-1 text-sm font-black text-white">
                  Cusco, Perú
                </p>
              </div>

              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  WhatsApp
                </p>
                <p className="mt-1 text-sm font-black text-white">
                  +51 999 999 999
                </p>
              </div>

              <div className="bg-white/5 rounded-2xl p-4 border border-white/10">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                  Correo
                </p>
                <p className="mt-1 text-sm font-black text-white">
                  soporte@tegridad.pe
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs font-bold text-gray-400 text-center md:text-left">
            © {year} TEGRIDAD S.A. Todos los derechos reservados.
          </p>

          <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-gray-400">
            <span>Versión 1.0</span>
            <span className="w-1 h-1 rounded-full bg-gray-600"></span>
            <span>PWA Ready</span>
            <span className="w-1 h-1 rounded-full bg-gray-600"></span>
            <span>ERP Transporte</span>
          </div>
        </div>
      </div>
    </footer>
  );
}