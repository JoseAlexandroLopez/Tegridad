import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import jsPDF from "jspdf";

import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const PAYMENT_METHODS = [
  {
    id: "tarjeta",
    title: "Tarjeta",
    description: "Pago simulado con tarjeta.",
    icon: "💳",
    estado: "PAGADO",
  },
  {
    id: "yape",
    title: "Yape",
    description: "Pago simulado mediante celular.",
    icon: "📱",
    estado: "PAGADO",
  },
  {
    id: "plin",
    title: "Plin",
    description: "Pago simulado mediante celular.",
    icon: "📲",
    estado: "PAGADO",
  },
  {
    id: "efectivo",
    title: "Efectivo",
    description: "Reserva para pago en agencia.",
    icon: "💵",
    estado: "RESERVADO",
  },
];

const COUPONS = [
  {
    code: "",
    label: "Sin cupón",
  },
  {
    code: "CUSCO20",
    label: "CUSCO20 - 20% de descuento",
  },
  {
    code: "BIENVENIDA15",
    label: "BIENVENIDA15 - S/ 15 de descuento",
  },
  {
    code: "VIPPREMIUM",
    label: "VIPPREMIUM - 10% de descuento",
  },
];

export default function Tickets() {
  const location = useLocation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);

  const tripIdFromQuery = queryParams.get("tripId");
  const tripIdFromState = location.state?.preSelectedTripId;
  const tripId = tripIdFromQuery || tripIdFromState;

  const [currentUser, setCurrentUser] = useState(() =>
    JSON.parse(localStorage.getItem("user") || "{}")
  );

  const role = String(currentUser?.role || "").trim().toUpperCase();
  const isAdmin = role === "ADMIN";

  const [trip, setTrip] = useState(null);
  const [occupiedSeats, setOccupiedSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);

  const [passengerData, setPassengerData] = useState({
    nombres: "",
    apellidos: "",
    dni: "",
    telefono: "",
    email: "",
  });

  const [paymentMethod, setPaymentMethod] = useState("tarjeta");

  const [cardData, setCardData] = useState({
    cardNumber: "",
    cardName: "",
    expirationMonth: "",
    expirationYear: "",
    cvv: "",
  });

  const [digitalPaymentData, setDigitalPaymentData] = useState({
    phone: "",
    code: "",
  });

  const [couponCode, setCouponCode] = useState(() => {
    return (
      sessionStorage.getItem("activeCoupon") ||
      location.state?.appliedCoupon ||
      ""
    );
  });

  const [pointsToUse, setPointsToUse] = useState(0);
  const [paymentSummary, setPaymentSummary] = useState(null);

  const [loading, setLoading] = useState(false);
  const [loadingTrip, setLoadingTrip] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [ticketCreated, setTicketCreated] = useState(null);

  const selectedPayment = useMemo(() => {
    return (
      PAYMENT_METHODS.find((method) => method.id === paymentMethod) ||
      PAYMENT_METHODS[0]
    );
  }, [paymentMethod]);

  const availablePoints = Number(currentUser?.puntos || 0);
  const canUsePoints = !isAdmin && paymentMethod !== "efectivo";

  useEffect(() => {
    if (!isAdmin) {
      setPassengerData({
        nombres: currentUser?.nombres || "",
        apellidos: currentUser?.apellidos || "",
        dni: currentUser?.dni || "",
        telefono: currentUser?.telefono || "",
        email: currentUser?.email || "",
      });
    }
  }, [isAdmin, currentUser?.id]);

  useEffect(() => {
    if (!canUsePoints) {
      setPointsToUse(0);
    }
  }, [canUsePoints]);

  const roundMoney = (amount) => {
    return Math.round(Number(amount || 0) * 100) / 100;
  };

  const getCouponDiscountPreview = (code, basePrice) => {
    const coupon = String(code || "").trim().toUpperCase();

    if (coupon === "CUSCO20") return roundMoney(basePrice * 0.2);
    if (coupon === "BIENVENIDA15") return Math.min(15, basePrice);
    if (coupon === "VIPPREMIUM") return roundMoney(basePrice * 0.1);

    return 0;
  };

  const paymentPreview = useMemo(() => {
    const basePrice = Number(trip?.precio_base || 0);

    if (!basePrice) {
      return {
        basePrice: 0,
        couponDiscount: 0,
        pointsDiscount: 0,
        totalDiscount: 0,
        finalPrice: 0,
        realPointsUsed: 0,
      };
    }

    const couponDiscount = getCouponDiscountPreview(couponCode, basePrice);

    const maxTotalDiscount = basePrice * 0.8;
    const remainingDiscountLimit = Math.max(
      maxTotalDiscount - couponDiscount,
      0
    );

    const requestedPoints = canUsePoints
      ? Math.min(
          Math.floor(Number(pointsToUse || 0) / 100) * 100,
          availablePoints
        )
      : 0;

    const rawPointsDiscount = (requestedPoints / 100) * 10;
    const maxPointsDiscount = basePrice * 0.5;

    const pointsDiscount = Math.min(
      rawPointsDiscount,
      maxPointsDiscount,
      remainingDiscountLimit
    );

    const realPointsUsed = Math.floor(pointsDiscount / 10) * 100;

    const totalDiscount = Math.min(
      couponDiscount + pointsDiscount,
      maxTotalDiscount
    );

    const finalPrice = Math.max(roundMoney(basePrice - totalDiscount), 1);

    return {
      basePrice,
      couponDiscount: roundMoney(couponDiscount),
      pointsDiscount: roundMoney(pointsDiscount),
      totalDiscount: roundMoney(totalDiscount),
      finalPrice,
      realPointsUsed,
    };
  }, [trip, couponCode, pointsToUse, availablePoints, canUsePoints]);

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

  const fetchTripData = async () => {
    if (!tripId) {
      setError("No se ha seleccionado ningún viaje válido.");
      setLoadingTrip(false);
      return;
    }

    try {
      setLoadingTrip(true);
      setError("");

      const [tripRes, seatsRes] = await Promise.all([
        API.get(`/trips/${tripId}`),
        API.get(`/tickets/trip/${tripId}`),
      ]);

      setTrip(tripRes.data);

      const occupied = Array.isArray(seatsRes.data)
        ? seatsRes.data.map((ticket) => Number(ticket.numero_asiento))
        : [];

      setOccupiedSeats(occupied);
    } catch (err) {
      console.error("Error al cargar datos del viaje:", err);

      setError(
        err.response?.data?.message ||
          "Error al cargar la información del viaje o los asientos."
      );
    } finally {
      setLoadingTrip(false);
    }
  };

  useEffect(() => {
    fetchTripData();
  }, [tripId]);

  const handlePassengerChange = (e) => {
    setPassengerData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleCardChange = (e) => {
    setCardData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleDigitalPaymentChange = (e) => {
    setDigitalPaymentData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSeatClick = (seatNumber) => {
    if (occupiedSeats.includes(seatNumber)) return;
    setSelectedSeat((prev) => (prev === seatNumber ? null : seatNumber));
  };

  const validatePassenger = () => {
    if (!passengerData.nombres.trim()) {
      return "Los nombres del pasajero son obligatorios.";
    }

    if (!passengerData.apellidos.trim()) {
      return "Los apellidos del pasajero son obligatorios.";
    }

    if (!/^\d{8}$/.test(passengerData.dni.trim())) {
      return "El DNI del pasajero debe tener exactamente 8 dígitos.";
    }

    if (
      passengerData.telefono.trim() &&
      !/^\d{9}$/.test(passengerData.telefono.trim())
    ) {
      return "El teléfono debe tener 9 dígitos.";
    }

    return "";
  };

  const validatePayment = () => {
    if (paymentMethod === "tarjeta") {
      const cleanCard = cardData.cardNumber.replace(/\s/g, "");

      if (!/^\d{13,19}$/.test(cleanCard)) {
        return "Ingresa un número de tarjeta válido para la simulación.";
      }

      if (!cardData.cardName.trim()) {
        return "Ingresa el nombre del titular de la tarjeta.";
      }

      if (!/^(0[1-9]|1[0-2])$/.test(cardData.expirationMonth.trim())) {
        return "El mes de vencimiento debe estar entre 01 y 12.";
      }

      if (!/^\d{2,4}$/.test(cardData.expirationYear.trim())) {
        return "Ingresa un año de vencimiento válido.";
      }

      if (!/^\d{3,4}$/.test(cardData.cvv.trim())) {
        return "El CVV debe tener 3 o 4 dígitos.";
      }
    }

    if (paymentMethod === "yape" || paymentMethod === "plin") {
      if (!/^\d{9}$/.test(digitalPaymentData.phone.trim())) {
        return `Ingresa un número válido para ${selectedPayment.title}.`;
      }

      if (!/^\d{6}$/.test(digitalPaymentData.code.trim())) {
        return "Ingresa un código de operación simulado de 6 dígitos.";
      }
    }

    return "";
  };

  const simulatePayment = async () => {
    await new Promise((resolve) => setTimeout(resolve, 900));

    const code = `SIM-${Date.now().toString().slice(-6)}`;

    /*
    |--------------------------------------------------------------------------
    | INTEGRACIÓN FUTURA CON CULQI
    |--------------------------------------------------------------------------
    | Aquí luego se conectará Culqi de forma real.
    |
    | Flujo recomendado:
    |
    | 1. Frontend obtiene un token de tarjeta con Culqi Checkout o Culqi JS.
    |
    | const token = await Culqi.createToken({
    |   card_number: cardData.cardNumber,
    |   cvv: cardData.cvv,
    |   expiration_month: cardData.expirationMonth,
    |   expiration_year: cardData.expirationYear,
    |   email: passengerData.email || currentUser.email,
    | });
    |
    | 2. Ese token se envía al backend:
    |
    | await API.post("/payments/culqi", {
    |   token: token.id,
    |   amount: paymentPreview.finalPrice * 100,
    |   currency_code: "PEN",
    |   email: passengerData.email || currentUser.email,
    |   trip_id: Number(tripId),
    |   numero_asiento: Number(selectedSeat),
    | });
    |
    | 3. El backend debe llamar a Culqi con la llave privada.
    | La llave privada NUNCA debe ir en el frontend.
    |--------------------------------------------------------------------------
    */

    return {
      ok: true,
      code,
    };
  };

  const handlePurchase = async (e) => {
    e.preventDefault();

    if (!currentUser?.id) {
      setError("Debes iniciar sesión para comprar o reservar un pasaje.");
      return;
    }

    if (!trip) {
      setError("No se encontró información del viaje seleccionado.");
      return;
    }

    if (!selectedSeat) {
      setError("Selecciona un asiento disponible antes de continuar.");
      return;
    }

    const passengerError = validatePassenger();

    if (passengerError) {
      setError(passengerError);
      return;
    }

    const paymentError = validatePayment();

    if (paymentError) {
      setError(paymentError);
      return;
    }

    try {
      setLoading(true);
      setError("");

      let simulatedPayment = {
        ok: true,
        code: "RESERVA-EFECTIVO",
      };

      if (paymentMethod !== "efectivo") {
        simulatedPayment = await simulatePayment();

        if (!simulatedPayment.ok) {
          setError("El pago simulado no fue aprobado.");
          return;
        }
      }

      const passengerFullName = `${passengerData.nombres.trim()} ${passengerData.apellidos.trim()}`;

      const purchaseData = {
        trip_id: Number(tripId),
        user_id: Number(currentUser.id),
        numero_asiento: Number(selectedSeat),

        metodo_pago: paymentMethod,
        estado: selectedPayment.estado,
        codigo_pago: simulatedPayment.code,

        pasajero_nombre: passengerFullName,
        pasajero_dni: passengerData.dni.trim(),
        pasajero_telefono: passengerData.telefono.trim() || null,
        pasajero_email: passengerData.email.trim() || null,

        coupon_code: couponCode,
        puntos_usados: canUsePoints ? Number(pointsToUse || 0) : 0,

        emitido_por_id: Number(currentUser.id),
      };

      const response = await API.post("/tickets", purchaseData);

      if (response.data?.user) {
        localStorage.setItem("user", JSON.stringify(response.data.user));
        setCurrentUser(response.data.user);
      }

      setPaymentSummary(response.data?.resumen_pago || null);

      setTicketCreated(response.data?.ticket || response.data);

      sessionStorage.removeItem("activeCoupon");

      setSuccess(true);

      await fetchTripData();
    } catch (err) {
      console.error("Error al procesar ticket:", err);

      setError(
        err.response?.data?.message ||
          "Hubo un error al procesar la emisión del ticket."
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!ticketCreated || !trip) {
      alert("No se encontró información suficiente para generar la boleta.");
      return;
    }

    const doc = new jsPDF();

    const ticket = ticketCreated;
    const ticketTrip = ticket.trip || trip;
    const ticketBus = ticketTrip.bus || trip.bus || {};

    const paymentLabel =
      PAYMENT_METHODS.find((method) => method.id === ticket.metodo_pago)
        ?.title || paymentMethod;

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
    doc.text(
      `Fecha de emisión: ${formatDate(ticket.createdAt || new Date())}`,
      15,
      63
    );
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
      `Ruta: ${ticketTrip.origen || "Origen"} - ${
        ticketTrip.destino || "Destino"
      }`,
      15,
      152
    );
    doc.text(`Fecha de salida: ${formatDate(ticketTrip.fecha_salida)}`, 15, 159);
    doc.text(`Hora de salida: ${formatTime(ticketTrip.hora_salida)}`, 15, 166);
    doc.text(
      `Bus: ${ticketBus.placa || "No asignado"} ${
        ticketBus.tipo ? `- ${ticketBus.tipo}` : ""
      }`,
      15,
      173
    );
    doc.text(`Asiento: ${ticket.numero_asiento || selectedSeat}`, 15, 180);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text("Resumen de pago", 15, 199);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Método de pago: ${paymentLabel.toUpperCase()}`, 15, 209);
    doc.text(
      `Código de operación: ${ticket.codigo_pago || "No registrado"}`,
      15,
      216
    );

    doc.text(`Precio base: ${formatMoney(ticket.precio_base)}`, 15, 223);
    doc.text(
      `Descuento cupón: ${formatMoney(ticket.descuento_cupon)}`,
      15,
      230
    );
    doc.text(
      `Descuento puntos: ${formatMoney(ticket.descuento_puntos)}`,
      15,
      237
    );
    doc.text(`Total pagado: ${formatMoney(ticket.precio_pagado)}`, 15, 244);

    doc.setFillColor(255, 90, 0);
    doc.roundedRect(142, 207, 53, 20, 4, 4, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.text(formatMoney(ticket.precio_pagado), 149, 220);

    doc.setTextColor(120, 120, 120);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      "Gracias por viajar con Tegridad S.A. Preséntese 30 minutos antes de la salida.",
      15,
      268
    );

    doc.save(`boleta-tegridad-ticket-${ticket.id || selectedSeat}.pdf`);
  };

  const renderSeats = () => {
    const capacity = Number(trip?.bus?.capacidad || 40);

    return Array.from({ length: capacity }).map((_, index) => {
      const seatNumber = index + 1;
      const isOccupied = occupiedSeats.includes(seatNumber);
      const isSelected = selectedSeat === seatNumber;

      return (
        <button
          key={seatNumber}
          type="button"
          disabled={isOccupied}
          onClick={() => handleSeatClick(seatNumber)}
          className={`w-12 h-14 rounded-t-xl rounded-b-md flex flex-col items-center justify-center font-black text-sm transition-all border-b-[6px] cursor-pointer
            ${
              isOccupied
                ? "bg-gray-300 dark:bg-zinc-700 border-gray-400 dark:border-zinc-600 text-gray-500 dark:text-zinc-500 cursor-not-allowed opacity-60"
                : isSelected
                ? "bg-[#6a8e23] border-[#4c6619] text-white shadow-lg -translate-y-1"
                : "bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-600 text-gray-700 dark:text-zinc-200 hover:border-[#6a8e23] dark:hover:border-[#84b32b] hover:bg-green-50 dark:hover:bg-[#6a8e23]/20 hover:text-[#6a8e23] dark:hover:text-[#84b32b] hover:-translate-y-1"
            }`}
        >
          <span className="text-[9px] font-medium opacity-60 mb-0.5 leading-none">
            N°
          </span>
          {seatNumber}
        </button>
      );
    });
  };

  const renderPaymentFields = () => {
    if (paymentMethod === "tarjeta") {
      return (
        <div className="space-y-4">
          <input
            type="text"
            name="cardNumber"
            value={cardData.cardNumber}
            onChange={handleCardChange}
            placeholder="Número de tarjeta simulado"
            maxLength="19"
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
          />

          <input
            type="text"
            name="cardName"
            value={cardData.cardName}
            onChange={handleCardChange}
            placeholder="Nombre del titular"
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
          />

          <div className="grid grid-cols-3 gap-3">
            <input
              type="text"
              name="expirationMonth"
              value={cardData.expirationMonth}
              onChange={handleCardChange}
              placeholder="MM"
              maxLength="2"
              className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
            />

            <input
              type="text"
              name="expirationYear"
              value={cardData.expirationYear}
              onChange={handleCardChange}
              placeholder="AA"
              maxLength="4"
              className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
            />

            <input
              type="password"
              name="cvv"
              value={cardData.cvv}
              onChange={handleCardChange}
              placeholder="CVV"
              maxLength="4"
              className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
            />
          </div>

          <p className="text-[11px] font-bold text-gray-400 dark:text-zinc-500">
            Simulación: puedes usar una tarjeta ficticia como 4111 1111 1111
            1111.
          </p>
        </div>
      );
    }

    if (paymentMethod === "yape" || paymentMethod === "plin") {
      return (
        <div className="space-y-4">
          <input
            type="text"
            name="phone"
            value={digitalPaymentData.phone}
            onChange={handleDigitalPaymentChange}
            placeholder={`Número ${selectedPayment.title}`}
            maxLength="9"
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
          />

          <input
            type="text"
            name="code"
            value={digitalPaymentData.code}
            onChange={handleDigitalPaymentChange}
            placeholder="Código de operación simulado"
            maxLength="6"
            className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
          />

          <p className="text-[11px] font-bold text-gray-400 dark:text-zinc-500">
            Simulación: ingresa cualquier código de 6 dígitos.
          </p>
        </div>
      );
    }

    return (
      <div className="bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/40 text-orange-700 dark:text-orange-400 p-4 rounded-2xl text-xs font-bold leading-relaxed">
        El pago en efectivo registrará el ticket como RESERVADO. El pasajero
        deberá pagar en agencia antes del abordaje. Los TegriPuntos se suman solo
        cuando el pasaje queda PAGADO.
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-zinc-950 font-sans transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 py-10">
        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
            ⚠️ {error}
          </div>
        )}

        {loadingTrip ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-gray-200 dark:border-zinc-800 border-t-[#6a8e23] rounded-full animate-spin"></div>
            <p className="mt-4 text-sm font-black text-gray-500 dark:text-zinc-400 uppercase tracking-widest">
              Cargando viaje...
            </p>
          </div>
        ) : success ? (
          <div className="max-w-xl mx-auto bg-white dark:bg-zinc-900 p-8 rounded-[2rem] shadow-xl text-center border border-gray-100 dark:border-zinc-800">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-950/40 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
              ✓
            </div>

            <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
              ¡Ticket registrado con éxito!
            </h2>

            <p className="text-sm text-gray-500 dark:text-zinc-400 mb-6 font-medium">
              El asiento{" "}
              <strong className="text-gray-900 dark:text-white">
                N° {selectedSeat}
              </strong>{" "}
              fue registrado correctamente para{" "}
              <strong className="text-gray-900 dark:text-white">
                {ticketCreated?.pasajero_nombre}
              </strong>
              .
            </p>

            <div className="bg-gray-50 dark:bg-zinc-800/50 rounded-2xl p-4 text-left mb-6 border border-gray-100 dark:border-zinc-800">
              <p className="text-xs font-bold text-gray-500 dark:text-zinc-400">
                Ruta
              </p>
              <p className="text-sm font-black text-gray-900 dark:text-white">
                {trip?.origen} → {trip?.destino}
              </p>

              <p className="mt-3 text-xs font-bold text-gray-500 dark:text-zinc-400">
                Estado
              </p>
              <p className="text-sm font-black text-[#6a8e23] dark:text-[#84b32b]">
                {ticketCreated?.estado || "Registrado"}
              </p>

              <p className="mt-3 text-xs font-bold text-gray-500 dark:text-zinc-400">
                Medio de pago
              </p>
              <p className="text-sm font-black text-gray-900 dark:text-white">
                {selectedPayment.title} •{" "}
                {ticketCreated?.codigo_pago || "No registrado"}
              </p>

              {paymentSummary && (
                <>
                  <p className="mt-3 text-xs font-bold text-gray-500 dark:text-zinc-400">
                    Descuentos aplicados
                  </p>

                  <p className="text-sm font-black text-gray-900 dark:text-white">
                    Cupón: {formatMoney(paymentSummary.descuento_cupon)} •
                    TegriPuntos: {formatMoney(paymentSummary.descuento_puntos)}
                  </p>

                  <p className="mt-3 text-xs font-bold text-gray-500 dark:text-zinc-400">
                    Puntos
                  </p>

                  <p className="text-sm font-black text-[#6a8e23] dark:text-[#84b32b]">
                    Usados: {paymentSummary.puntos_usados} • Ganados:{" "}
                    {paymentSummary.puntos_ganados}
                  </p>

                  <p className="mt-3 text-xs font-bold text-gray-500 dark:text-zinc-400">
                    Total pagado
                  </p>

                  <p className="text-lg font-black text-[#ff5a00]">
                    {formatMoney(paymentSummary.precio_final)}
                  </p>
                </>
              )}
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={downloadPDF}
                className="w-full bg-[#6a8e23] hover:bg-[#55721c] text-white py-3.5 rounded-xl font-black transition shadow-lg shadow-green-700/25 uppercase text-xs tracking-wider cursor-pointer border-none"
              >
                Descargar boleto en PDF
              </button>

              <button
                type="button"
                onClick={() =>
                  navigate(isAdmin ? "/emit-ticket" : "/dashboard")
                }
                className="w-full bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-200 py-3.5 rounded-xl font-black transition uppercase text-xs tracking-wider cursor-pointer border border-gray-200 dark:border-zinc-700"
              >
                {isAdmin ? "Emitir otro ticket" : "Ir a mi Dashboard"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/")}
                className="w-full bg-white dark:bg-zinc-900 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-500 dark:text-zinc-400 py-3.5 rounded-xl font-black transition uppercase text-xs tracking-wider cursor-pointer border border-gray-200 dark:border-zinc-700"
              >
                Volver al inicio
              </button>
            </div>
          </div>
        ) : trip ? (
          <form
            onSubmit={handlePurchase}
            className="grid grid-cols-1 xl:grid-cols-12 gap-8"
          >
            <section className="xl:col-span-7 bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-zinc-800/80">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-8">
                <div>
                  <h1 className="text-2xl font-black text-gray-900 dark:text-white">
                    Selecciona el asiento
                  </h1>

                  <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold mt-1 uppercase tracking-wider">
                    Bus: {trip.bus?.tipo || "Servicio estándar"} • Placa:{" "}
                    {trip.bus?.placa || "Pendiente"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(isAdmin ? "/emit-ticket" : "/")}
                  className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 text-xs font-black uppercase tracking-wider transition cursor-pointer border border-gray-200 dark:border-zinc-700"
                >
                  Cambiar viaje
                </button>
              </div>

              <div className="flex justify-center gap-6 mb-8 text-xs font-bold text-gray-500 dark:text-zinc-400">
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-white dark:bg-zinc-800 rounded border-2 border-gray-300 dark:border-zinc-600"></div>
                  Libre
                </span>

                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-[#6a8e23] rounded border-2 border-[#4c6619]"></div>
                  Seleccionado
                </span>

                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-gray-300 dark:bg-zinc-700 rounded border-2 border-gray-400 dark:border-zinc-600"></div>
                  Ocupado
                </span>
              </div>

              <div className="bg-gray-100 dark:bg-zinc-800/80 p-8 rounded-[3rem] border-[10px] border-gray-300 dark:border-zinc-700 max-w-md mx-auto relative shadow-2xl">
                <div className="flex justify-between items-center mb-10 pb-6 border-b-4 border-gray-200 dark:border-zinc-600">
                  <div className="w-14 h-14 bg-white dark:bg-zinc-900 rounded-full flex items-center justify-center text-3xl shadow-md border-4 border-gray-200 dark:border-zinc-600">
                    👨‍✈️
                  </div>

                  <div className="w-16 h-6 bg-gray-800 dark:bg-black rounded flex items-center justify-center text-[10px] text-white font-bold border-2 border-gray-900 dark:border-zinc-700">
                    FRENTE
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-3 place-items-center">
                  {renderSeats()}
                </div>
              </div>
            </section>

            <aside className="xl:col-span-5 space-y-6">
              <section className="bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-xl font-black text-gray-900 dark:text-white mb-1">
                  Datos del pasajero
                </h2>

                <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mb-6">
                  {isAdmin
                    ? "Registra los datos de la persona que viajará"
                    : "Confirma o actualiza tus datos para el boleto"}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="text"
                    name="nombres"
                    value={passengerData.nombres}
                    onChange={handlePassengerChange}
                    placeholder="Nombres"
                    className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
                  />

                  <input
                    type="text"
                    name="apellidos"
                    value={passengerData.apellidos}
                    onChange={handlePassengerChange}
                    placeholder="Apellidos"
                    className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
                  />

                  <input
                    type="text"
                    name="dni"
                    value={passengerData.dni}
                    onChange={handlePassengerChange}
                    placeholder="DNI"
                    maxLength="8"
                    className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
                  />

                  <input
                    type="text"
                    name="telefono"
                    value={passengerData.telefono}
                    onChange={handlePassengerChange}
                    placeholder="Teléfono"
                    maxLength="9"
                    className="px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
                  />

                  <input
                    type="email"
                    name="email"
                    value={passengerData.email}
                    onChange={handlePassengerChange}
                    placeholder="Correo electrónico"
                    className="sm:col-span-2 px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
                  />
                </div>
              </section>

              <section className="bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-xl font-black text-gray-900 dark:text-white mb-1">
                  Medio de pago
                </h2>

                <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mb-6">
                  Pago simulado hasta integrar Culqi
                </p>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {PAYMENT_METHODS.map((method) => {
                    const selected = paymentMethod === method.id;

                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`p-4 rounded-2xl border text-left transition cursor-pointer ${
                          selected
                            ? "bg-green-50 dark:bg-green-950/30 border-[#6a8e23] text-[#6a8e23] dark:text-[#84b32b]"
                            : "bg-gray-50 dark:bg-zinc-800/50 border-gray-200 dark:border-zinc-700 text-gray-700 dark:text-zinc-300 hover:border-[#6a8e23]"
                        }`}
                      >
                        <span className="text-2xl block mb-2">
                          {method.icon}
                        </span>

                        <span className="text-xs font-black uppercase tracking-wider block">
                          {method.title}
                        </span>

                        <span className="text-[10px] font-bold opacity-70 leading-tight block mt-1">
                          {method.estado}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {renderPaymentFields()}
              </section>

              <section className="bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-xl font-black text-gray-900 dark:text-white mb-1">
                  Promociones y TegriPuntos
                </h2>

                <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mb-6">
                  Aplica descuentos antes de emitir el ticket
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                      Cupón promocional
                    </label>

                    <select
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] cursor-pointer"
                    >
                      {COUPONS.map((coupon) => (
                        <option key={coupon.code || "none"} value={coupon.code}>
                          {coupon.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="p-4 rounded-2xl bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-900/40">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-green-700 dark:text-green-400">
                          Usar TegriPuntos
                        </p>

                        <p className="text-xs font-bold text-green-700/80 dark:text-green-400/80 mt-1">
                          Disponibles: {availablePoints} puntos
                        </p>

                        <p className="text-[11px] font-bold text-green-700/70 dark:text-green-400/70 mt-1">
                          100 puntos = S/ 10 de descuento
                        </p>
                      </div>

                      <input
                        type="number"
                        min="0"
                        step="100"
                        max={availablePoints}
                        value={pointsToUse}
                        onChange={(e) => setPointsToUse(e.target.value)}
                        disabled={!canUsePoints}
                        placeholder="0"
                        className="w-28 px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-green-200 dark:border-green-800 text-sm font-black text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] disabled:opacity-50"
                      />
                    </div>

                    {!canUsePoints && (
                      <p className="text-[11px] font-bold text-green-700/70 dark:text-green-400/70 mt-3">
                        Los TegriPuntos solo aplican para usuarios CLIENTE y
                        pagos confirmados, no para reservas en efectivo ni ventas
                        administrativas.
                      </p>
                    )}
                  </div>
                </div>
              </section>

              <section className="bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-zinc-800/80">
                <h2 className="text-xl font-black text-gray-900 dark:text-white mb-1">
                  Resumen
                </h2>

                <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mb-6">
                  Verifica antes de emitir
                </p>

                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-gray-50 dark:bg-zinc-800/50 border border-gray-100 dark:border-zinc-800">
                    <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                      Ruta
                    </p>

                    <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                      {trip.origen} → {trip.destino}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-zinc-800/50 border border-gray-100 dark:border-zinc-800">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Salida
                      </p>

                      <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                        {formatDate(trip.fecha_salida)}
                      </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-gray-50 dark:bg-zinc-800/50 border border-gray-100 dark:border-zinc-800">
                      <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Hora
                      </p>

                      <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                        {formatTime(trip.hora_salida)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 pt-4 border-t border-gray-100 dark:border-zinc-800">
                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-gray-500 dark:text-zinc-400">
                        Precio base
                      </span>
                      <span>{formatMoney(paymentPreview.basePrice)}</span>
                    </div>

                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-gray-500 dark:text-zinc-400">
                        Descuento cupón
                      </span>
                      <span className="text-green-600 dark:text-green-400">
                        - {formatMoney(paymentPreview.couponDiscount)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm font-bold">
                      <span className="text-gray-500 dark:text-zinc-400">
                        Descuento TegriPuntos
                      </span>
                      <span className="text-green-600 dark:text-green-400">
                        - {formatMoney(paymentPreview.pointsDiscount)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-zinc-800">
                      <span className="text-sm font-black text-gray-500 dark:text-zinc-400">
                        Total
                      </span>

                      <span className="text-2xl font-black text-[#ff5a00]">
                        {formatMoney(paymentPreview.finalPrice)}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !selectedSeat}
                    className="w-full bg-[#ff5a00] hover:bg-[#e04f00] disabled:opacity-60 disabled:cursor-not-allowed text-white py-4 rounded-xl font-black transition shadow-lg shadow-orange-500/20 uppercase text-xs tracking-wider cursor-pointer border-none"
                  >
                    {loading
                      ? "Procesando..."
                      : paymentMethod === "efectivo"
                      ? "Reservar asiento"
                      : "Simular pago y emitir"}
                  </button>
                </div>
              </section>
            </aside>
          </form>
        ) : (
          <div className="max-w-lg mx-auto bg-white dark:bg-zinc-900 p-8 rounded-[2rem] shadow-sm text-center border border-gray-100 dark:border-zinc-800">
            <span className="text-5xl block mb-4">🎫</span>

            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              No hay viaje seleccionado
            </h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-zinc-400 font-medium">
              Vuelve al inicio y selecciona una salida disponible para comprar
              tu pasaje.
            </p>

            <button
              type="button"
              onClick={() => navigate(isAdmin ? "/emit-ticket" : "/")}
              className="mt-6 px-6 py-3 rounded-xl bg-[#6a8e23] hover:bg-[#55721c] text-white text-xs font-black uppercase tracking-wider transition cursor-pointer border-none"
            >
              Ver salidas
            </button>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}