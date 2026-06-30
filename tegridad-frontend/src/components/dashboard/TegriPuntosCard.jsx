import React, { useEffect, useState } from "react";

export default function TegriPuntosCard({ user }) {
  const [puntos, setPuntos] = useState(0);

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

    const userPoints =
      user?.puntos ??
      user?.tegripuntos ??
      storedUser?.puntos ??
      storedUser?.tegripuntos ??
      0;

    setPuntos(Number(userPoints || 0));
  }, [user]);

  const progress = Math.min((puntos / 1000) * 100, 100);

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#6a8e23] to-[#4c6619] dark:from-[#57751d] dark:to-[#364a10] p-8 rounded-[2rem] text-white shadow-xl shadow-green-900/20 transition-all duration-300 hover:-translate-y-1 h-full flex flex-col justify-between">
      <div className="absolute top-0 right-0 w-40 h-40 bg-white opacity-5 rounded-full -mr-10 -mt-10 pointer-events-none"></div>

      <div className="absolute bottom-0 left-0 w-24 h-24 bg-yellow-300 opacity-10 rounded-full -ml-5 -mb-5 blur-xl pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex justify-between items-start mb-8">
          <div>
            <span className="text-xs font-black uppercase block opacity-80 tracking-widest text-green-100">
              Club de Viajeros
            </span>

            <h3 className="text-xl font-black mt-1 text-white">
              Mis TegriPuntos
            </h3>
          </div>

          <div className="bg-white/20 backdrop-blur-md p-3 rounded-2xl shadow-inner">
            <span className="text-2xl">🎁</span>
          </div>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-black tracking-tight text-white">
              {puntos}
            </span>

            <span className="text-sm font-bold text-green-200">
              Pts
            </span>
          </div>

          <p className="text-xs opacity-90 mt-5 font-medium leading-relaxed">
            Acumula puntos viajando con Tegridad. Luego podrás canjearlos por
            descuentos directos en tus próximos pasajes.
          </p>

          <div className="mt-8">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-wider mb-2 opacity-80">
              <span>Nivel Plata</span>
              <span>Objetivo: 1,000 Pts</span>
            </div>

            <div className="w-full h-2 bg-black/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            <p className="mt-3 text-[11px] font-bold text-green-100/90">
              Te faltan {Math.max(1000 - puntos, 0)} puntos para alcanzar el
              siguiente nivel.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}