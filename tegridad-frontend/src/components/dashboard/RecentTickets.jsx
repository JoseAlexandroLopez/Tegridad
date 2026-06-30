import React, { useEffect, useState } from "react";
import API from "../../services/api";

export default function RecentTickets() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
      minimumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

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

  const getStatusBadge = (estado) => {
    const status = String(estado || "").toUpperCase();

    if (status === "PAGADO") {
      return (
        <span className="px-3 py-1 rounded-full bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 text-[10px] font-black uppercase tracking-wider">
          Pagado
        </span>
      );
    }

    if (status === "RESERVADO") {
      return (
        <span className="px-3 py-1 rounded-full bg-orange-100 dark:bg-orange-950/40 text-orange-700 dark:text-orange-400 text-[10px] font-black uppercase tracking-wider">
          Reservado
        </span>
      );
    }

    if (status === "CANCELADO") {
      return (
        <span className="px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-[10px] font-black uppercase tracking-wider">
          Cancelado
        </span>
      );
    }

    return (
      <span className="px-3 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 text-[10px] font-black uppercase tracking-wider">
        {status || "Sin estado"}
      </span>
    );
  };

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await API.get("/tickets");

        const latestTickets = Array.isArray(res.data)
          ? res.data.slice(0, 6)
          : [];

        setTickets(latestTickets);
      } catch (err) {
        console.error("Error al cargar tickets recientes:", err);
        setError("No se pudieron cargar los pasajes recientes.");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  return (
    <section className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-colors duration-300">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">
            Pasajes Recientes
          </h2>

          <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mt-1">
            Últimos boletos emitidos
          </p>
        </div>

        <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 flex items-center justify-center text-2xl">
          🎫
        </div>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-gray-200 dark:border-zinc-800 border-t-blue-600 rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
          ⚠️ {error}
        </div>
      ) : tickets.length === 0 ? (
        <div className="py-12 text-center text-gray-400 dark:text-zinc-500 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
          <span className="text-4xl block mb-2">🎫</span>
          <p className="font-bold">No hay pasajes registrados todavía.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="p-4 rounded-2xl bg-gray-50 dark:bg-zinc-800/40 border border-gray-100 dark:border-zinc-800 hover:bg-gray-100/70 dark:hover:bg-zinc-800 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-black text-gray-900 dark:text-white">
                      Ticket #{ticket.id}
                    </h3>

                    {getStatusBadge(ticket.estado)}
                  </div>

                  <p className="mt-2 text-xs font-bold text-gray-600 dark:text-zinc-300">
                    {ticket.trip?.origen || "Origen"} →{" "}
                    {ticket.trip?.destino || "Destino"}
                  </p>

                  <p className="mt-1 text-xs font-medium text-gray-400 dark:text-zinc-500">
                    Pasajero:{" "}
                    <span className="font-bold text-gray-600 dark:text-zinc-300">
                      {ticket.pasajero_nombre ||
                        ticket.user?.nombres ||
                        "Pasajero General"}
                    </span>
                  </p>

                  <p className="mt-1 text-xs font-medium text-gray-400 dark:text-zinc-500">
                    Bus:{" "}
                    <span className="font-bold text-gray-600 dark:text-zinc-300">
                      {ticket.trip?.bus?.placa || "No asignado"}
                    </span>{" "}
                    • Asiento{" "}
                    <span className="font-bold text-gray-600 dark:text-zinc-300">
                      {ticket.numero_asiento}
                    </span>
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                    Importe
                  </p>

                  <p className="text-lg font-black text-[#6a8e23] dark:text-[#84b32b]">
                    {formatMoney(ticket.precio_pagado)}
                  </p>

                  <p className="mt-1 text-[11px] font-bold text-gray-400 dark:text-zinc-500">
                    {formatDate(ticket.createdAt)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}