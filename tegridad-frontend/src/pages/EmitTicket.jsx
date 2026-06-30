import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function EmitTicket() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/trips");
      const data = Array.isArray(res.data) ? res.data : [];

      const activeTrips = data.filter((trip) => trip.estado !== false);

      setTrips(activeTrips);
    } catch (err) {
      console.error("Error al cargar viajes para emitir ticket:", err);
      setError("No se pudieron cargar los viajes disponibles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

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

  const filteredTrips = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return trips;

    return trips.filter((trip) => {
      return (
        String(trip.origen || "").toLowerCase().includes(term) ||
        String(trip.destino || "").toLowerCase().includes(term) ||
        String(trip.bus?.placa || "").toLowerCase().includes(term) ||
        String(trip.bus?.tipo || "").toLowerCase().includes(term)
      );
    });
  }, [trips, search]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-zinc-950 font-sans text-gray-800 dark:text-zinc-200 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-gray-200 dark:border-zinc-800 pb-8 mb-8">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-[#ff5a00] mb-2">
              Venta de pasajes
            </p>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white">
              Emitir Ticket
            </h1>

            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2 max-w-2xl font-medium">
              Selecciona un viaje activo para revisar los asientos disponibles y emitir el pasaje correspondiente.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 font-black px-5 py-3 rounded-xl transition text-xs uppercase tracking-wider shadow-sm cursor-pointer"
            >
              📊 Dashboard
            </button>

            <button
              type="button"
              onClick={fetchTrips}
              className="bg-[#6a8e23] hover:bg-[#55721c] text-white font-black px-5 py-3 rounded-xl transition text-xs uppercase tracking-wider shadow-sm cursor-pointer border-none"
            >
              Actualizar
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
            ⚠️ {error}
          </div>
        )}

        <section className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 lg:p-8 shadow-sm border border-gray-100 dark:border-zinc-800">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-gray-900 dark:text-white">
                Viajes disponibles
              </h2>

              <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-1">
                Elige una salida para emitir el boleto
              </p>
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar ruta, placa o servicio..."
              className="w-full md:w-80 px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
            />
          </div>

          {loading ? (
            <div className="py-20 flex justify-center">
              <div className="w-9 h-9 border-4 border-gray-200 dark:border-zinc-800 border-t-[#6a8e23] rounded-full animate-spin"></div>
            </div>
          ) : filteredTrips.length === 0 ? (
            <div className="py-16 text-center text-gray-400 dark:text-zinc-500 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
              <span className="text-5xl block mb-3">🎫</span>
              <p className="font-black text-gray-600 dark:text-zinc-300">
                No hay viajes activos disponibles.
              </p>
              <p className="text-sm mt-1">
                Primero debes programar un viaje activo desde el módulo de viajes.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredTrips.map((trip) => (
                <div
                  key={trip.id}
                  className="rounded-[2rem] border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/40 p-6 hover:shadow-md hover:-translate-y-1 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-5">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Viaje #{trip.id}
                      </p>

                      <h3 className="text-xl font-black text-gray-900 dark:text-white mt-1">
                        {trip.origen} → {trip.destino}
                      </h3>

                      <p className="text-xs font-bold text-gray-500 dark:text-zinc-400 mt-2">
                        {formatDate(trip.fecha_salida)} • {formatTime(trip.hora_salida)}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Tarifa
                      </p>

                      <p className="text-2xl font-black text-[#ff5a00]">
                        {formatMoney(trip.precio_base)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Bus
                      </p>

                      <p className="text-sm font-black text-gray-800 dark:text-zinc-200 mt-1">
                        {trip.bus?.placa || "Sin placa"}
                      </p>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Servicio
                      </p>

                      <p className="text-sm font-black text-gray-800 dark:text-zinc-200 mt-1">
                        {trip.bus?.tipo || "Estándar"} •{" "}
                        {trip.bus?.capacidad || 0} asientos
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/tickets?tripId=${trip.id}`)}
                    className="w-full bg-[#ff5a00] hover:bg-[#e04f00] text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition shadow-md cursor-pointer border-none"
                  >
                    Emitir ticket en este viaje
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}