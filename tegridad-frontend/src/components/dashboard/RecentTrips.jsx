import React, { useEffect, useState } from "react";
import API from "../../services/api";

export default function RecentTrips() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatDate = (dateValue) => {
    if (!dateValue) return "Sin fecha";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Fecha inválida";
    }

    return date.toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "short",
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

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await API.get("/trips");

        const latestTrips = Array.isArray(res.data)
          ? res.data.slice(0, 6)
          : [];

        setTrips(latestTrips);
      } catch (err) {
        console.error("Error al cargar viajes recientes:", err);
        setError("No se pudieron cargar los viajes recientes.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  return (
    <section className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-colors duration-300">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">
            Viajes Recientes
          </h2>

          <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mt-1">
            Últimas salidas programadas
          </p>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 flex items-center justify-center text-2xl">
          🛣️
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-gray-200 dark:border-zinc-800 border-t-[#ff5a00] rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
          ⚠️ {error}
        </div>
      ) : trips.length === 0 ? (
        <div className="py-12 text-center text-gray-400 dark:text-zinc-500 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
          <span className="text-4xl block mb-2">🚌</span>
          <p className="font-bold">No hay viajes programados todavía.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {trips.map((trip) => (
            <div
              key={trip.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-gray-50 dark:bg-zinc-800/40 border border-gray-100 dark:border-zinc-800 hover:bg-gray-100/70 dark:hover:bg-zinc-800 transition-colors"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-black text-gray-900 dark:text-white">
                    {trip.origen || "Origen"} → {trip.destino || "Destino"}
                  </h3>

                  <span className="px-2 py-1 rounded-lg bg-white dark:bg-zinc-900 text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 border border-gray-200 dark:border-zinc-700">
                    #{trip.id}
                  </span>
                </div>

                <p className="mt-1 text-xs font-bold text-gray-500 dark:text-zinc-400">
                  {formatDate(trip.fecha_salida)} • {formatTime(trip.hora_salida)}
                </p>

                <p className="mt-1 text-xs font-medium text-gray-400 dark:text-zinc-500">
                  Bus:{" "}
                  <span className="font-bold text-gray-600 dark:text-zinc-300">
                    {trip.bus?.placa || "No asignado"}
                  </span>{" "}
                  {trip.bus?.tipo ? `• ${trip.bus.tipo}` : ""}
                </p>
              </div>

              <div className="sm:text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                  Tarifa
                </p>

                <p className="text-lg font-black text-[#ff5a00]">
                  {formatMoney(trip.precio_base)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}