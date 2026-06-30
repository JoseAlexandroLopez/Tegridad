import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";

import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const PAYMENT_LABELS = {
  tarjeta: "Tarjeta",
  yape: "Yape",
  plin: "Plin",
  efectivo: "Efectivo",
};

export default function AdminSales() {
  const navigate = useNavigate();

  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("TODOS");
  const [paymentFilter, setPaymentFilter] = useState("TODOS");
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState(null);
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
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/tickets");
      setTickets(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error al cargar ventas:", err);

      setError(
        err.response?.data?.message ||
          "No se pudieron cargar las ventas registradas."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const filteredTickets = useMemo(() => {
    const term = search.trim().toLowerCase();

    return tickets.filter((ticket) => {
      const trip = ticket.trip || {};
      const bus = trip.bus || {};

      const status = String(ticket.estado || "").toUpperCase();
      const payment = String(ticket.metodo_pago || "").toLowerCase();

      const matchesStatus =
        statusFilter === "TODOS" || status === statusFilter;

      const matchesPayment =
        paymentFilter === "TODOS" || payment === paymentFilter.toLowerCase();

      const text = [
        ticket.id,
        ticket.pasajero_nombre,
        ticket.pasajero_dni,
        ticket.codigo_pago,
        ticket.coupon_code,
        ticket.user?.nombres,
        ticket.user?.apellidos,
        ticket.user?.email,
        trip.origen,
        trip.destino,
        bus.placa,
        bus.tipo,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = !term || text.includes(term);

      return matchesStatus && matchesPayment && matchesSearch;
    });
  }, [tickets, search, statusFilter, paymentFilter]);

  const totals = useMemo(() => {
    const paid = filteredTickets.filter(
      (ticket) => String(ticket.estado || "").toUpperCase() === "PAGADO"
    );

    const reserved = filteredTickets.filter(
      (ticket) => String(ticket.estado || "").toUpperCase() === "RESERVADO"
    );

    const canceled = filteredTickets.filter(
      (ticket) => String(ticket.estado || "").toUpperCase() === "CANCELADO"
    );

    const totalRecaudado = paid.reduce(
      (sum, ticket) => sum + Number(ticket.precio_pagado || 0),
      0
    );

    const totalDescuentos = paid.reduce(
      (sum, ticket) => sum + Number(ticket.descuento_total || 0),
      0
    );

    return {
      totalRecaudado,
      totalDescuentos,
      totalPagados: paid.length,
      totalReservados: reserved.length,
      totalCancelados: canceled.length,
      totalTickets: filteredTickets.length,
    };
  }, [filteredTickets]);

  const confirmPayment = async (ticketId) => {
    const confirmAction = window.confirm(
      "¿Confirmar el pago en efectivo de este ticket?"
    );

    if (!confirmAction) return;

    try {
      setActionLoadingId(ticketId);
      setError("");

      await API.patch(`/tickets/${ticketId}/confirm-payment`);

      await fetchTickets();
    } catch (err) {
      console.error("Error al confirmar pago:", err);

      setError(
        err.response?.data?.message ||
          "No se pudo confirmar el pago del ticket."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const cancelTicket = async (ticketId) => {
    const confirmAction = window.confirm(
      "¿Seguro que deseas cancelar este ticket? El asiento quedará liberado."
    );

    if (!confirmAction) return;

    try {
      setActionLoadingId(ticketId);
      setError("");

      await API.patch(`/tickets/${ticketId}/cancel`);

      await fetchTickets();
    } catch (err) {
      console.error("Error al cancelar ticket:", err);

      setError(
        err.response?.data?.message ||
          "No se pudo cancelar el ticket seleccionado."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const downloadPDF = (ticket) => {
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
    doc.text(`Nombre: ${ticket.pasajero_nombre || "Pasajero"}`, 15, 102);
    doc.text(`DNI: ${ticket.pasajero_dni || "No registrado"}`, 15, 109);
    doc.text(
      `Teléfono: ${ticket.pasajero_telefono || "No registrado"}`,
      15,
      116
    );
    doc.text(`Correo: ${ticket.pasajero_email || "No registrado"}`, 15, 123);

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
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-zinc-950 font-sans text-gray-800 dark:text-zinc-200 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-gray-200 dark:border-zinc-800 pb-8 mb-8">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-[#ff5a00] mb-2">
              Administración
            </p>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white">
              Ventas y Tickets Emitidos
            </h1>

            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2 max-w-2xl font-medium">
              Controla tickets pagados, reservas pendientes, cancelaciones,
              métodos de pago, descuentos y recaudación.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/emit-ticket")}
              className="bg-[#ff5a00] hover:bg-[#e04f00] text-white font-black px-5 py-3 rounded-xl transition text-xs uppercase tracking-wider shadow-sm cursor-pointer border-none"
            >
              🎫 Emitir Ticket
            </button>

            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 font-black px-5 py-3 rounded-xl transition text-xs uppercase tracking-wider shadow-sm cursor-pointer"
            >
              📊 Dashboard
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
            ⚠️ {error}
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Recaudación filtrada
            </p>
            <h3 className="mt-3 text-2xl font-black text-green-700 dark:text-green-400">
              {formatMoney(totals.totalRecaudado)}
            </h3>
            <p className="mt-2 text-xs font-bold text-gray-500 dark:text-zinc-400">
              Solo tickets pagados.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Tickets pagados
            </p>
            <h3 className="mt-3 text-2xl font-black text-gray-900 dark:text-white">
              {totals.totalPagados}
            </h3>
            <p className="mt-2 text-xs font-bold text-gray-500 dark:text-zinc-400">
              Compras confirmadas.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Reservas pendientes
            </p>
            <h3 className="mt-3 text-2xl font-black text-orange-700 dark:text-orange-400">
              {totals.totalReservados}
            </h3>
            <p className="mt-2 text-xs font-bold text-gray-500 dark:text-zinc-400">
              Pendientes de pago.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Descuentos
            </p>
            <h3 className="mt-3 text-2xl font-black text-red-700 dark:text-red-400">
              {formatMoney(totals.totalDescuentos)}
            </h3>
            <p className="mt-2 text-xs font-bold text-gray-500 dark:text-zinc-400">
              Cupones y TegriPuntos.
            </p>
          </div>
        </section>

        <section className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 lg:p-8 shadow-sm border border-gray-100 dark:border-zinc-800">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl font-black text-gray-900 dark:text-white">
                Registro de ventas
              </h2>

              <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-1">
                Total mostrado: {totals.totalTickets} tickets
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

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar pasajero, DNI, ruta, código..."
              className="lg:col-span-2 px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
            />

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
            >
              <option value="TODOS">Todos los estados</option>
              <option value="PAGADO">Pagados</option>
              <option value="RESERVADO">Reservados</option>
              <option value="CANCELADO">Cancelados</option>
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
            >
              <option value="TODOS">Todos los pagos</option>
              <option value="tarjeta">Tarjeta</option>
              <option value="yape">Yape</option>
              <option value="plin">Plin</option>
              <option value="efectivo">Efectivo</option>
            </select>
          </div>

          {loading ? (
            <div className="py-16 flex justify-center">
              <div className="w-9 h-9 border-4 border-gray-200 dark:border-zinc-800 border-t-[#6a8e23] rounded-full animate-spin"></div>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="py-14 text-center border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl text-gray-400 dark:text-zinc-500">
              <span className="text-5xl block mb-3">🎫</span>
              <p className="font-black">No hay tickets con esos filtros.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {filteredTickets.map((ticket) => {
                const trip = ticket.trip || {};
                const bus = trip.bus || {};

                const estado = String(ticket.estado || "").toUpperCase();
                const canConfirm = estado === "RESERVADO";
                const canCancel = estado !== "CANCELADO";

                return (
                  <div
                    key={ticket.id}
                    className="rounded-[2rem] border border-gray-100 dark:border-zinc-800 bg-gray-50 dark:bg-zinc-800/40 p-5"
                  >
                    <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-5">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-3 mb-4">
                          <h3 className="text-lg font-black text-gray-900 dark:text-white">
                            Ticket #{ticket.id}
                          </h3>

                          {getStatusBadge(ticket.estado)}

                          <span className="px-3 py-1 rounded-full bg-white dark:bg-zinc-900 text-gray-500 dark:text-zinc-400 text-[10px] font-black uppercase tracking-wider border border-gray-200 dark:border-zinc-700">
                            {getPaymentLabel(ticket.metodo_pago)}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                              Pasajero
                            </p>
                            <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                              {ticket.pasajero_nombre || "No registrado"}
                            </p>
                            <p className="mt-1 text-xs font-bold text-gray-500 dark:text-zinc-400">
                              DNI: {ticket.pasajero_dni || "No registrado"}
                            </p>
                          </div>

                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                              Ruta
                            </p>
                            <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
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
                              Bus / asiento
                            </p>
                            <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                              {bus.placa || "Sin placa"}{" "}
                              {bus.tipo ? `• ${bus.tipo}` : ""}
                            </p>
                            <p className="mt-1 text-xs font-bold text-gray-500 dark:text-zinc-400">
                              Asiento N° {ticket.numero_asiento}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-5">
                          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                              Código
                            </p>
                            <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                              {ticket.codigo_pago || "Sin código"}
                            </p>
                          </div>

                          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                              Emitido por
                            </p>
                            <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                              {ticket.emitido_por
                                ? `${ticket.emitido_por.nombres || ""} ${
                                    ticket.emitido_por.apellidos || ""
                                  }`.trim()
                                : "Sistema"}
                            </p>
                          </div>

                          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-gray-100 dark:border-zinc-800">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                              Total pagado
                            </p>
                            <p className="mt-1 text-lg font-black text-[#ff5a00]">
                              {formatMoney(ticket.precio_pagado)}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="xl:w-56 flex xl:flex-col gap-3">
                        <button
                          type="button"
                          onClick={() => downloadPDF(ticket)}
                          className="flex-1 px-4 py-3 rounded-xl bg-[#6a8e23] hover:bg-[#55721c] text-white text-[10px] font-black uppercase tracking-wider transition cursor-pointer border-none"
                        >
                          Descargar PDF
                        </button>

                        {canConfirm && (
                          <button
                            type="button"
                            onClick={() => confirmPayment(ticket.id)}
                            disabled={actionLoadingId === ticket.id}
                            className="flex-1 px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black uppercase tracking-wider transition cursor-pointer border-none disabled:opacity-60"
                          >
                            Confirmar pago
                          </button>
                        )}

                        {canCancel && (
                          <button
                            type="button"
                            onClick={() => cancelTicket(ticket.id)}
                            disabled={actionLoadingId === ticket.id}
                            className="flex-1 px-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-wider transition cursor-pointer border-none disabled:opacity-60"
                          >
                            Cancelar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}