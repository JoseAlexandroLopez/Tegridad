import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");
    setUser(storedUser);
  }, [location.pathname]);

  const role = String(user?.role || "").trim().toUpperCase();
  const isAdmin = role === "ADMIN";

  const userName = user?.nombres || user?.name || "Usuario";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("activeCoupon");

    setUser(null);
    setMenuOpen(false);
    navigate("/");
  };

  const goToSection = (sectionId) => {
    setMenuOpen(false);

    if (location.pathname !== "/") {
      navigate(`/#${sectionId}`);
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
      return;
    }

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const navItemClass =
    "text-sm font-black text-gray-500 dark:text-zinc-400 hover:text-[#ff5a00] dark:hover:text-[#ff5a00] transition cursor-pointer";

  return (
    <nav className="bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-gray-100 dark:border-zinc-800 sticky top-0 z-50 shadow-sm transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        {/* LOGO */}
        <button
          type="button"
          onClick={() => navigate("/")}
          className="flex items-center space-x-2 cursor-pointer border-none bg-transparent p-0"
        >
          <span className="text-2xl font-black tracking-wider text-[#6a8e23]">
            TEG<span className="text-[#ff5a00]">RIDAD</span>
          </span>
        </button>

        {/* MENÚ DESKTOP */}
        <div className="hidden lg:flex items-center space-x-7">
          <button
            type="button"
            onClick={() => goToSection("salidas")}
            className={navItemClass}
          >
            Salidas
          </button>

          <button
            type="button"
            onClick={() => goToSection("promociones")}
            className={navItemClass}
          >
            Promociones
          </button>

          <button
            type="button"
            onClick={() => goToSection("rutas-oficiales")}
            className={navItemClass}
          >
            Rutas
          </button>

          <button
            type="button"
            onClick={() => goToSection("servicios")}
            className={navItemClass}
          >
            Servicios
          </button>

          {user && (
            <>
              <Link to="/dashboard" className={navItemClass}>
                Dashboard
              </Link>

              {isAdmin && (
                <>
                  <Link to="/buses" className={navItemClass}>
                    Buses
                  </Link>

                  <Link to="/trips" className={navItemClass}>
                    Viajes
                  </Link>
                </>
              )}
            </>
          )}
        </div>

        {/* ACCIONES */}
        <div className="flex items-center gap-3">
          {/* TEMA */}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2.5 rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 hover:bg-gray-200 dark:hover:bg-zinc-700 transition cursor-pointer border border-gray-200 dark:border-zinc-700"
            title="Cambiar tema"
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {/* USUARIO DESKTOP */}
          {user ? (
            <div className="hidden sm:flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="flex items-center gap-3 bg-gray-50 dark:bg-zinc-800 hover:bg-gray-100 dark:hover:bg-zinc-700 px-4 py-2 rounded-2xl border border-gray-100 dark:border-zinc-700 transition cursor-pointer"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white text-sm font-black ${
                    isAdmin ? "bg-purple-600" : "bg-[#6a8e23]"
                  }`}
                >
                  {userName.charAt(0).toUpperCase()}
                </div>

                <div className="text-left hidden md:block">
                  <p className="text-xs font-black text-gray-800 dark:text-zinc-100 leading-none">
                    {userName}
                  </p>

                  <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 dark:text-zinc-500 mt-1">
                    {isAdmin ? "Administrador" : "Cliente"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-950/40 text-red-600 dark:text-red-400 font-black px-4 py-2.5 rounded-xl text-xs transition border border-red-200 dark:border-red-900/40 cursor-pointer uppercase tracking-wider"
              >
                Salir
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="border-2 border-[#6a8e23] text-[#6a8e23] dark:text-[#84b32b] px-5 py-2.5 rounded-xl text-xs font-black transition hover:bg-green-50 dark:hover:bg-zinc-800 cursor-pointer uppercase tracking-wider"
              >
                Ingresar
              </button>

              <button
                type="button"
                onClick={() => navigate("/register")}
                className="bg-[#ff5a00] hover:bg-[#e04f00] text-white px-5 py-2.5 rounded-xl text-xs font-black transition cursor-pointer uppercase tracking-wider border-none shadow-md"
              >
                Registrarse
              </button>
            </div>
          )}

          {/* BOTÓN MÓVIL */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="lg:hidden p-2.5 rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 border border-gray-200 dark:border-zinc-700 cursor-pointer"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* MENÚ MÓVIL */}
      {menuOpen && (
        <div className="lg:hidden border-t border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-6 py-5 shadow-lg">
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => goToSection("salidas")}
              className="block w-full text-left text-sm font-black text-gray-600 dark:text-zinc-300 py-2"
            >
              Salidas
            </button>

            <button
              type="button"
              onClick={() => goToSection("promociones")}
              className="block w-full text-left text-sm font-black text-gray-600 dark:text-zinc-300 py-2"
            >
              Promociones
            </button>

            <button
              type="button"
              onClick={() => goToSection("rutas-oficiales")}
              className="block w-full text-left text-sm font-black text-gray-600 dark:text-zinc-300 py-2"
            >
              Rutas
            </button>

            <button
              type="button"
              onClick={() => goToSection("servicios")}
              className="block w-full text-left text-sm font-black text-gray-600 dark:text-zinc-300 py-2"
            >
              Servicios
            </button>

            {user && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/dashboard");
                  }}
                  className="block w-full text-left text-sm font-black text-gray-600 dark:text-zinc-300 py-2"
                >
                  Dashboard
                </button>

                {isAdmin && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/buses");
                      }}
                      className="block w-full text-left text-sm font-black text-gray-600 dark:text-zinc-300 py-2"
                    >
                      Buses
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        navigate("/trips");
                      }}
                      className="block w-full text-left text-sm font-black text-gray-600 dark:text-zinc-300 py-2"
                    >
                      Viajes
                    </button>
                  </>
                )}
              </>
            )}

            <div className="pt-4 border-t border-gray-100 dark:border-zinc-800">
              {user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3 bg-gray-50 dark:bg-zinc-800 p-3 rounded-2xl">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black ${
                        isAdmin ? "bg-purple-600" : "bg-[#6a8e23]"
                      }`}
                    >
                      {userName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="text-sm font-black text-gray-900 dark:text-white">
                        {userName}
                      </p>

                      <p className="text-[10px] font-black uppercase tracking-wider text-gray-400 dark:text-zinc-500">
                        {isAdmin ? "Administrador" : "Cliente"}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 py-3 rounded-xl text-xs font-black uppercase tracking-wider border border-red-200 dark:border-red-900/40"
                  >
                    Cerrar sesión
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/login");
                    }}
                    className="w-full border-2 border-[#6a8e23] text-[#6a8e23] dark:text-[#84b32b] py-3 rounded-xl text-xs font-black uppercase tracking-wider"
                  >
                    Ingresar
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/register");
                    }}
                    className="w-full bg-[#ff5a00] text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider border-none"
                  >
                    Registrarse
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}