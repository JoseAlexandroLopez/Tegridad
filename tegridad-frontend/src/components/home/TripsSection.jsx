import React from "react";

export default function TripsSection({ trips, onViewSeats, onBuyTrip }) {
  const formatDate = (dateValue) => {
    if (!dateValue) return "Sin fecha";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "Fecha inválida";

    return date.toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (timeValue) => {
    if (!timeValue) return "Sin hora";
    return String(timeValue).slice(0, 5);
  };

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
      minimumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  return (
    <section
      id="salidas"
      className="max-w-6xl mx-auto px-6 -mt-16 relative z-20 scroll-mt-24"
    >
      <div className="bg-white dark:bg-zinc-900 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-zinc-800/80 transition-colors duration-300">
        <div className="flex flex-col md:flex-row justify-between items-end mb-8 border-b border-gray-100 dark:border-zinc-800 pb-4">
          <div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              🚌 Salidas Programadas
            </h2>

            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1 font-medium">
              Selecciona tu ruta y revisa los asientos disponibles en tiempo
              real.
            </p>
          </div>

          <div className="text-[#ff5a00] font-bold text-sm bg-orange-50 dark:bg-orange-900/20 px-4 py-2 rounded-lg mt-4 md:mt-0 border border-orange-100 dark:border-orange-900/30">
            📅 Fecha actual: {new Date().toLocaleDateString("es-PE")}
          </div>
        </div>

        {trips.length === 0 ? (
          <div className="text-center py-12 text-gray-500 dark:text-zinc-500 bg-gray-50 dark:bg-zinc-800/50 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-700">
            <span className="text-4xl block mb-2">🏜️</span>
            <p className="font-bold">No hay salidas programadas disponibles.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {trips.map((trip) => (
              <div
                key={trip.id}
                className="border-2 border-gray-50 dark:border-zinc-800 rounded-2xl p-6 hover:border-[#6a8e23] dark:hover:border-[#6a8e23] bg-white dark:bg-zinc-900 shadow-sm hover:shadow-md transition group"
              >
                <div className="flex justify-between items-start mb-4 gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-xl font-black text-gray-900 dark:text-white">
                        {trip.origen}
                      </span>

                      <span className="text-gray-300 dark:text-zinc-600">
                        ➔
                      </span>

                      <span className="text-xl font-black text-gray-900 dark:text-white">
                        {trip.destino}
                      </span>
                    </div>

                    <span className="inline-block mt-2 text-xs font-bold bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2 py-1 rounded border border-green-100 dark:border-green-900/30">
                      {trip.bus?.tipo || "Bus Premium"} •{" "}
                      {formatDate(trip.fecha_salida)} •{" "}
                      {formatTime(trip.hora_salida)}
                    </span>

                    <p className="mt-2 text-xs text-gray-400 dark:text-zinc-500 font-bold">
                      Placa: {trip.bus?.placa || "Pendiente"}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase block">
                      Tarifa
                    </span>

                    <span className="text-2xl font-black text-[#ff5a00]">
                      {formatMoney(trip.precio_base)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => onViewSeats(trip)}
                    className="flex-1 bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-200 font-bold text-xs px-4 py-3 rounded-xl hover:bg-gray-200 dark:hover:bg-zinc-700 transition border border-transparent dark:border-zinc-700 cursor-pointer"
                  >
                    👁️ Ver Asientos
                  </button>

                  <button
                    onClick={() => onBuyTrip(trip.id)}
                    className="flex-1 bg-[#6a8e23] text-white font-bold text-xs px-4 py-3 rounded-xl hover:bg-[#57751d] transition shadow-md cursor-pointer"
                  >
                    🎟️ Comprar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}