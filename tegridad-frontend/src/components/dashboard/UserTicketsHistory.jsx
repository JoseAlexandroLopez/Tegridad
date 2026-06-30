import React, { useEffect, useState } from "react";
import API from "../../services/api";
import jsPDF from "jspdf";

const PAYMENT_LABELS = {
  tarjeta: "Tarjeta",
  yape: "Yape",
  plin: "Plin",
  efectivo: "Efectivo",
};

export default function UserTicketsHistory({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState("");

  const currentUser = user || JSON.parse(localStorage.getItem("user") || "{}");
  const currentUserId = Number(currentUser?.id || 0);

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
      month: "long",
      year: "numeric",
    });
  };

  const formatTime = (timeValue) => {
    if (!timeValue) return "Sin hora";
    return String(timeValue).slice(0, 5);
  };

  const getPaymentLabel = (method) => {
    const key = String(method || "").trim().toLowerCase();
    return PAYMENT_LABELS[key] || method || "No registrado";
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

  const fetchTickets = async () => {
    if (!currentUserId) {
      setError("No se encontró el usuario actual.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      let userTickets = [];

      try {
        const res = await API.get(`/tickets/user/${currentUserId}`);
        userTickets = Array.isArray(res.data) ? res.data : [];
      } catch (err) {
        const fallbackRes = await API.get("/tickets");
        const allTickets = Array.isArray(fallbackRes.data)
          ? fallbackRes.data
          : [];

        userTickets = allTickets.filter((ticket) => {
          const ticketUserId = Number(ticket.user?.id || ticket.user_id || 0);
          return ticketUserId === currentUserId;
        });
      }

      setTickets(userTickets);
    } catch (err) {
      console.error("Error al cargar historial de pasajes:", err);

      setError(
        err.response?.data?.message ||
          "No se pudo cargar tu historial de pasajes."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [currentUserId]);

  const downloadTicketPDF = (ticket) => {
    try {
      setDownloadingId(ticket.id);

      const doc = new jsPDF();

      const trip = ticket.trip || {};
      const bus = trip.bus || {};

      const precioBase =
        Number(ticket.precio_base || 0) > 0
          ? Number(ticket.precio_base)
          : Number(trip.precio_base || ticket.precio_pagado || 0);

      const precioPagado = Number(ticket.precio_pagado || precioBase || 0);
      const descuentoCupon = Number(ticket.descuento_cupon || 0);
      const descuentoPuntos = Number(ticket.descuento_puntos || 0);
      const descuentoTotal = Number(ticket.descuento_total || 0);

      const pasajeroNombre =
        ticket.pasajero_nombre ||
        `${ticket.user?.nombres || currentUser?.nombres || ""} ${
          ticket.user?.apellidos || currentUser?.apellidos || ""
        }`.trim() ||
        "Pasajero";

      const pasajeroDni =
        ticket.pasajero_dni ||
        ticket.user?.dni ||
        currentUser?.dni ||
        "No registrado";

      const pasajeroTelefono =
        ticket.pasajero_telefono ||
        ticket.user?.telefono ||
        currentUser?.telefono ||
        "No registrado";

      const pasajeroEmail =
        ticket.pasajero_email ||
        ticket.user?.email ||
        currentUser?.email ||
        "No registrado";

      doc.setFillColor(106, 142, 35);
      doc.rect(0, 0, 210, 40, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(22);
      doc.text("TEGRIDAD S.A.", 15, 25);

      doc.setFontSize(10);
      doc.text("BOLETA DE PASAJE ELECTRÓNICO", 118, 25);

      doc.setTextColor(40, 40, 40);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text(`Ticket N° ${ticket.id}`, 15, 55);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Fecha de emisión: ${formatDate(ticket.createdAt)}`, 15, 63);
      doc.text(
        `Estado: ${String(ticket.estado || "SIN ESTADO").toUpperCase()}`,
        15,
        70
      );

      doc.setDrawColor(220, 220, 220);
      doc.line(15, 78, 195, 78);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Datos del pasajero", 15, 92);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Nombre: ${pasajeroNombre}`, 15, 102);
      doc.text(`DNI: ${pasajeroDni}`, 15, 109);
      doc.text(`Teléfono: ${pasajeroTelefono}`, 15, 116);
      doc.text(`Correo: ${pasajeroEmail}`, 15, 123);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Datos del viaje", 15, 142);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(
        `Ruta: ${trip.origen || "Origen"} - ${trip.destino || "Destino"}`,
        15,
        152
      );
      doc.text(`Fecha de salida: ${formatDate(trip.fecha_salida)}`, 15, 159);
      doc.text(`Hora de salida: ${formatTime(trip.hora_salida)}`, 15, 166);
      doc.text(
        `Bus: ${bus.placa || "No asignado"} ${
          bus.tipo ? `- ${bus.tipo}` : ""
        }`,
        15,
        173
      );
      doc.text(`Asiento: ${ticket.numero_asiento}`, 15, 180);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Resumen de pago", 15, 199);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(10);
      doc.text(`Método de pago: ${getPaymentLabel(ticket.metodo_pago)}`, 15, 209);
      doc.text(
        `Código de operación: ${ticket.codigo_pago || "No registrado"}`,
        15,
        216
      );
      doc.text(`Cupón: ${ticket.coupon_code || "No aplicado"}`, 15, 223);
      doc.text(`Precio base: ${formatMoney(precioBase)}`, 15, 230);
      doc.text(`Descuento cupón: ${formatMoney(descuentoCupon)}`, 15, 237);
      doc.text(`Descuento puntos: ${formatMoney(descuentoPuntos)}`, 15, 244);
      doc.text(`Descuento total: ${formatMoney(descuentoTotal)}`, 15, 251);
      doc.text(`Total pagado: ${formatMoney(precioPagado)}`, 15, 258);

      doc.setFillColor(255, 90, 0);
      doc.roundedRect(142, 237, 53, 20, 4, 4, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text(formatMoney(precioPagado), 149, 250);

      doc.setTextColor(120, 120, 120);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(
        "Gracias por viajar con Tegridad S.A. Presente este documento al abordar.",
        15,
        282
      );

      doc.save(`boleta-tegridad-ticket-${ticket.id}.pdf`);
    } catch (err) {
      console.error("Error al generar PDF:", err);
      alert("No se pudo generar la boleta en PDF.");
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <section className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 lg:p-8 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-colors duration-300">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">
            Mis Pasajes
          </h2>

          <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mt-1">
            Historial de boletos electrónicos, pagos y descuentos aplicados
          </p>
        </div>

        <button
          type="button"
          onClick={fetchTickets}
          className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 text-xs font-black uppercase tracking-wider transition cursor-pointer border border-gray-200 dark:border-zinc-700"
        >
          Actualizar
        </button>
      </div>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-gray-200 dark:border-zinc-800 border-t-[#6a8e23] rounded-full animate-spin"></div>
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
          ⚠️ {error}
        </div>
      ) : tickets.length === 0 ? (
        <div className="py-12 text-center text-gray-400 dark:text-zinc-500 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
          <span className="text-4xl block mb-2">🎫</span>
          <p className="font-bold">Aún no tienes pasajes registrados.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {tickets.map((ticket) => {
            const trip = ticket.trip || {};
            const bus = trip.bus || {};

            const precioBase =
              Number(ticket.precio_base || 0) > 0
                ? Number(ticket.precio_base)
                : Number(trip.precio_base || ticket.precio_pagado || 0);

            const precioPagado = Number(ticket.precio_pagado || precioBase || 0);
            const descuentoCupon = Number(ticket.descuento_cupon || 0);
            const descuentoPuntos = Number(ticket.descuento_puntos || 0);
            const puntosUsados = Number(ticket.puntos_usados || 0);
            const puntosGanados = Number(ticket.puntos_ganados || 0);

            return (
              <div
                key={ticket.id}
                className="bg-gray-50 dark:bg-zinc-800/40 border border-gray-100 dark:border-zinc-800 rounded-[2rem] p-5 hover:shadow-md transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-5">
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-3 mb-3">
                      <h3 className="text-lg font-black text-gray-900 dark:text-white">
                        Ticket #{ticket.id}
                      </h3>

                      {getStatusBadge(ticket.estado)}

                      <span className="px-3 py-1 rounded-full bg-white dark:bg-zinc-900 text-gray-500 dark:text-zinc-400 text-[10px] font-black uppercase tracking-wider border border-gray-200 dark:border-zinc-700">
                        {getPaymentLabel(ticket.metodo_pago)}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                          Ruta
                        </p>

                        <p className="mt-1 text-sm font-black text-gray-800 dark:text-zinc-100">
                          {trip.origen || "Origen"} →{" "}
                          {trip.destino || "Destino"}
                        </p>

                        <p className="mt-1 text-xs font-bold text-gray-500 dark:text-zinc-400">
                          {formatDate(trip.fecha_salida)} •{" "}
                          {formatTime(trip.hora_salida)}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                          Pasajero
                        </p>

                        <p className="mt-1 text-sm font-black text-gray-800 dark:text-zinc-100">
                          {ticket.pasajero_nombre || "Pasajero"}
                        </p>

                        <p className="mt-1 text-xs font-bold text-gray-500 dark:text-zinc-400">
                          DNI: {ticket.pasajero_dni || "No registrado"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                          Bus y asiento
                        </p>

                        <p className="mt-1 text-sm font-black text-gray-800 dark:text-zinc-100">
                          {bus.placa || "Sin placa"}{" "}
                          {bus.tipo ? `• ${bus.tipo}` : ""}
                        </p>

                        <p className="mt-1 text-xs font-bold text-gray-500 dark:text-zinc-400">
                          Asiento N° {ticket.numero_asiento}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                          Operación
                        </p>

                        <p className="mt-1 text-sm font-black text-gray-800 dark:text-zinc-100">
                          {ticket.codigo_pago || "Sin código"}
                        </p>

                        <p className="mt-1 text-xs font-bold text-gray-500 dark:text-zinc-400">
                          Cupón: {ticket.coupon_code || "No aplicado"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="lg:w-64 bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                      Resumen de pago
                    </p>

                    <div className="mt-3 space-y-2 text-xs font-bold">
                      <div className="flex justify-between gap-3">
                        <span className="text-gray-500 dark:text-zinc-400">
                          Precio base
                        </span>
                        <span>{formatMoney(precioBase)}</span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className="text-gray-500 dark:text-zinc-400">
                          Cupón
                        </span>
                        <span className="text-green-600 dark:text-green-400">
                          - {formatMoney(descuentoCupon)}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3">
                        <span className="text-gray-500 dark:text-zinc-400">
                          Puntos
                        </span>
                        <span className="text-green-600 dark:text-green-400">
                          - {formatMoney(descuentoPuntos)}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-gray-100 dark:border-zinc-800 flex justify-between gap-3">
                        <span className="text-gray-700 dark:text-zinc-300">
                          Total
                        </span>
                        <span className="text-[#ff5a00] text-base font-black">
                          {formatMoney(precioPagado)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 p-3 rounded-xl bg-green-50 dark:bg-green-950/30 border border-green-100 dark:border-green-900/40">
                      <p className="text-[10px] font-black uppercase tracking-widest text-green-700 dark:text-green-400">
                        TegriPuntos
                      </p>

                      <p className="mt-1 text-xs font-black text-green-700 dark:text-green-400">
                        Usados: {puntosUsados} • Ganados: {puntosGanados}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => downloadTicketPDF(ticket)}
                      disabled={downloadingId === ticket.id}
                      className="mt-4 w-full px-3 py-3 rounded-xl bg-[#ff5a00] hover:bg-[#e04f00] disabled:opacity-60 disabled:cursor-not-allowed text-white text-[10px] font-black uppercase tracking-wider transition cursor-pointer border-none"
                    >
                      {downloadingId === ticket.id
                        ? "Generando..."
                        : "Descargar PDF"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}