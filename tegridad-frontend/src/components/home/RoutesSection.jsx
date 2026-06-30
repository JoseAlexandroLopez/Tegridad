import React from "react";
import MapSection from "./MapSection";

const STOPS = [
  {
    name: "Cusco",
    type: "Origen",
    place: "Terminal Terrestre Cusco",
    color: "bg-[#6a8e23]",
    text: "group-hover:text-[#6a8e23] dark:group-hover:text-[#84b32b]",
  },
  {
    name: "Abancay",
    type: "Parada",
    place: "Agencia Centro Abancay",
    color: "bg-[#6a8e23]",
    text: "group-hover:text-[#6a8e23] dark:group-hover:text-[#84b32b]",
  },
  {
    name: "Puquio",
    type: "Parada",
    place: "Terminal Puquio",
    color: "bg-gray-300 dark:bg-zinc-600",
    text: "group-hover:text-gray-600 dark:group-hover:text-zinc-300",
  },
  {
    name: "Nazca",
    type: "Parada",
    place: "Agencia Nazca Express",
    color: "bg-[#ff5a00]",
    text: "group-hover:text-[#ff5a00]",
  },
  {
    name: "Ica",
    type: "Parada",
    place: "Terminal Terrestre Ica",
    color: "bg-[#ff5a00]",
    text: "group-hover:text-[#ff5a00]",
  },
  {
    name: "Lima",
    type: "Destino",
    place: "Terminal Plaza Norte",
    color: "bg-[#ff5a00]",
    text: "text-[#ff5a00]",
    final: true,
  },
];

export default function RoutesSection() {
  return (
    <section
      id="rutas-oficiales"
      className="py-24 px-6 max-w-7xl mx-auto border-t border-gray-100 dark:border-zinc-800 mt-12 scroll-mt-24"
    >
      <div className="text-center mb-16">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-orange-100 dark:bg-orange-900/20 text-[#ff5a00] mb-6 border border-orange-200 dark:border-orange-900/30">
          <svg
            className="w-8 h-8"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
            ></path>
          </svg>
        </div>

        <h2 className="text-4xl font-black text-gray-900 dark:text-white">
          Nuestras Rutas Oficiales
        </h2>

        <p className="text-gray-500 dark:text-zinc-400 mt-3 max-w-2xl mx-auto font-medium">
          Explora el trayecto completo, las paradas principales y el recorrido
          estimado entre Cusco y Lima.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start bg-white dark:bg-zinc-900 p-6 md:p-10 rounded-[2.5rem] shadow-xl border border-gray-100 dark:border-zinc-800">
        <div className="lg:col-span-5 relative py-4 pl-4">
          <h3 className="text-xl font-black text-gray-800 dark:text-white mb-8 pb-4 border-b border-gray-100 dark:border-zinc-800">
            Ruta: Cusco ➔ Lima
          </h3>

          <div className="absolute left-6 top-[6.5rem] bottom-10 w-1 bg-gradient-to-b from-[#6a8e23] via-[#6a8e23]/50 to-[#ff5a00] rounded-full"></div>

          <div className="space-y-10 relative">
            {STOPS.map((stop) => (
              <div
                key={stop.name}
                className="flex gap-6 items-start relative group"
              >
                <div
                  className={`${
                    stop.final ? "w-7 h-7 -ml-1 animate-pulse" : "w-5 h-5"
                  } rounded-full ${
                    stop.color
                  } border-4 border-white dark:border-zinc-900 shadow-md flex-shrink-0 z-10 mt-1 transition-transform group-hover:scale-125`}
                ></div>

                <div>
                  <h4
                    className={`${
                      stop.final
                        ? "text-xl font-black text-[#ff5a00]"
                        : `text-lg font-bold text-gray-900 dark:text-zinc-100 ${stop.text} transition-colors`
                    }`}
                  >
                    {stop.name} ({stop.type})
                  </h4>

                  <p className="text-sm text-gray-500 dark:text-zinc-400 flex items-center gap-2 mt-1">
                    📍 {stop.place}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <MapSection />
      </div>
    </section>
  );
}