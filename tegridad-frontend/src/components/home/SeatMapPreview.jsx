import React from "react";

export default function SeatMapPreview({
  trip,
  occupiedSeats = [],
  loading = false,
  onClose,
  onBuyTrip,
}) {
  if (!trip) return null;

  const capacity = Number(trip?.bus?.capacidad || 40);

  return (
    <section
      id="mapa-asientos"
      className="max-w-4xl mx-auto px-6 py-12 scroll-mt-24"
    >
      <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-lg border border-gray-100 dark:border-zinc-800 text-center relative overflow-hidden transition-colors duration-300">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 dark:text-zinc-500 hover:text-gray-700 dark:hover:text-zinc-300 font-bold text-xl cursor-pointer"
        >
          ✕
        </button>

        <h3 className="text-2xl font-black text-gray-800 dark:text-white mb-2">
          Interior del Bus
        </h3>

        <p className="text-sm text-gray-500 dark:text-zinc-400 mb-8">
          Ruta:{" "}
          <strong className="text-[#6a8e23] dark:text-[#84b32b]">
            {trip.origen} ➔ {trip.destino}
          </strong>{" "}
          | Unidad:{" "}
          <strong className="text-gray-700 dark:text-zinc-200">
            {trip.bus?.placa || "Sin placa"}
          </strong>
        </p>

        <div className="flex justify-center gap-6 mb-10 text-xs font-bold text-gray-500 dark:text-zinc-400">
          <span className="flex items-center gap-2">
            <div className="w-5 h-5 bg-white dark:bg-zinc-800 rounded border-2 border-[#6a8e23] dark:border-[#84b32b]"></div>
            Libre
          </span>

          <span className="flex items-center gap-2">
            <div className="w-5 h-5 bg-gray-300 dark:bg-zinc-700 rounded border-2 border-gray-400 dark:border-zinc-600"></div>
            Ocupado
          </span>
        </div>

        {loading ? (
          <div className="py-12 text-[#ff5a00] font-bold animate-pulse">
            Cargando disponibilidad de asientos...
          </div>
        ) : (
          <div className="bg-gray-100 dark:bg-zinc-800/80 p-8 rounded-[4rem] border-[12px] border-gray-300 dark:border-zinc-700 max-w-sm mx-auto relative shadow-2xl transition-colors duration-300">
            <div className="flex justify-between items-center mb-12 pb-6 border-b-4 border-gray-200 dark:border-zinc-600 relative">
              <div className="w-14 h-14 bg-white dark:bg-zinc-900 rounded-full flex items-center justify-center text-3xl shadow-md border-4 border-gray-200 dark:border-zinc-600 z-10">
                👨‍✈️
              </div>

              <div className="w-16 h-6 bg-gray-800 dark:bg-black rounded flex items-center justify-center text-[10px] text-white font-bold border-2 border-gray-900 dark:border-zinc-700 shadow-md">
                FRENTE
              </div>
            </div>

            <div className="grid grid-cols-4 gap-3 place-items-center">
              {Array.from({ length: capacity }).map((_, index) => {
                const seatNumber = index + 1;
                const isOccupied = occupiedSeats.includes(seatNumber);

                return (
                  <button
                    key={seatNumber}
                    disabled={isOccupied}
                    onClick={() => onBuyTrip(trip.id)}
                    className={`w-12 h-14 rounded-t-xl rounded-b-md flex flex-col items-center justify-center font-black text-sm transition-all border-b-[6px] relative overflow-hidden cursor-pointer
                      ${
                        isOccupied
                          ? "bg-gray-300 dark:bg-zinc-700 border-gray-400 dark:border-zinc-600 text-gray-500 dark:text-zinc-500 cursor-not-allowed opacity-60"
                          : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-600 text-gray-700 dark:text-zinc-200 hover:border-[#6a8e23] dark:hover:border-[#84b32b] hover:bg-green-50 dark:hover:bg-[#6a8e23]/20 hover:text-[#6a8e23] dark:hover:text-[#84b32b] hover:-translate-y-1 shadow-[0_4px_0_0_rgba(0,0,0,0.05)]"
                      }`}
                  >
                    <span className="text-[9px] font-medium opacity-50 mb-0.5 leading-none">
                      N°
                    </span>
                    {seatNumber}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8">
          <button
            onClick={() => onBuyTrip(trip.id)}
            className="bg-[#ff5a00] hover:bg-[#e04f00] text-white px-8 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition shadow-md cursor-pointer border-none"
          >
            Comprar pasaje en esta ruta
          </button>
        </div>
      </div>
    </section>
  );
}