import React from "react";
import { useNavigate } from "react-router-dom";

export default function AuthRequiredModal({ show, selectedTripId, onClose }) {
  const navigate = useNavigate();

  if (!show) return null;

  const redirectTo = selectedTripId
    ? `/tickets?tripId=${selectedTripId}`
    : "/dashboard";

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6 border border-gray-100 dark:border-zinc-800 animate-fadeIn">
        <div className="text-5xl">🎁</div>

        <h3 className="text-2xl font-black text-gray-900 dark:text-white leading-tight">
          Inicia sesión para continuar
        </h3>

        <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed px-2">
          Para comprar pasajes, reservar asientos y acumular TegriPuntos,
          necesitas acceder con una cuenta registrada.
        </p>

        <div className="space-y-3 pt-4">
          <button
            onClick={() =>
              navigate("/login", {
                state: { redirectTo },
              })
            }
            className="w-full bg-[#ff5a00] hover:bg-[#e04f00] text-white text-xs font-black py-4 px-4 rounded-xl shadow-md transition transform hover:scale-[1.02] uppercase tracking-wider border border-transparent dark:border-[#ff5a00]/30 cursor-pointer"
          >
            Iniciar sesión y comprar
          </button>

          <button
            onClick={() =>
              navigate("/register", {
                state: { redirectTo },
              })
            }
            className="w-full bg-[#6a8e23] hover:bg-[#55721c] text-white text-xs font-black py-4 px-4 rounded-xl transition uppercase tracking-wider border-none cursor-pointer"
          >
            Crear cuenta y ganar puntos
          </button>

          <button
            onClick={onClose}
            className="w-full bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 text-xs font-bold py-4 rounded-xl transition uppercase tracking-wider border border-transparent dark:border-zinc-700 cursor-pointer"
          >
            Volver a las salidas
          </button>
        </div>
      </div>
    </div>
  );
}