import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Trips() {
  const navigate = useNavigate();

  const [trips, setTrips] = useState([]);
  const [buses, setBuses] = useState([]);

  const [formData, setFormData] = useState({
    origen: "",
    destino: "",
    fecha_salida: "",
    hora_salida: "",
    precio_base: "",
    bus_id: "",
  });

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("TODOS");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [minDate, setMinDate] = useState("");
  const [tripToCancel, setTripToCancel] = useState(null);

  useEffect(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");

    setMinDate(`${yyyy}-${mm}-${dd}`);
  }, []);

  const isTripActive = (trip) => {
    return trip.estado === true || trip.estado === 1;
  };

  const isBusActive = (bus) => {
    return bus.estado === true || bus.estado === 1 || bus.estado === undefined;
  };

  const activeBuses = useMemo(() => {
    return buses.filter((bus) => isBusActive(bus));
  }, [buses]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [tripsRes, busesRes] = await Promise.all([
        API.get("/trips"),
        API.get("/buses"),
      ]);

      const tripsData = Array.isArray(tripsRes.data) ? tripsRes.data : [];
      const busesData = Array.isArray(busesRes.data) ? busesRes.data : [];

      setTrips(tripsData);
      setBuses(busesData);

      const firstActiveBus = busesData.find((bus) => isBusActive(bus));

      if (firstActiveBus && !formData.bus_id) {
        setFormData((prev) => ({
          ...prev,
          bus_id: String(firstActiveBus.id),
        }));
      }
    } catch (err) {
      console.error("Error al cargar viajes o buses:", err);

      setError(
        err.response?.data?.message ||
          "No se pudieron cargar los viajes o la flota de buses."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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

  const getDateInputValue = (dateValue) => {
    if (!dateValue) return "";
    return String(dateValue).split("T")[0];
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

  const getDateTime = (dateValue, timeValue) => {
    const date = getDateInputValue(dateValue);
    const time = String(timeValue || "").slice(0, 5);

    if (!date || !time) return null;

    const dateTime = new Date(`${date}T${time}`);

    if (Number.isNaN(dateTime.getTime())) return null;

    return dateTime;
  };

  const filteredTrips = useMemo(() => {
    const term = search.trim().toLowerCase();

    return trips.filter((trip) => {
      const active = isTripActive(trip);

      if (statusFilter === "ACTIVOS" && !active) return false;
      if (statusFilter === "CANCELADOS" && active) return false;

      if (!term) return true;

      return (
        String(trip.origen || "").toLowerCase().includes(term) ||
        String(trip.destino || "").toLowerCase().includes(term) ||
        String(trip.bus?.placa || "").toLowerCase().includes(term) ||
        String(trip.bus?.tipo || "").toLowerCase().includes(term)
      );
    });
  }, [trips, search, statusFilter]);

  const totalTrips = trips.length;
  const activeTrips = trips.filter((trip) => isTripActive(trip)).length;
  const cancelledTrips = totalTrips - activeTrips;

  const upcomingTrips = trips.filter((trip) => {
    if (!isTripActive(trip)) return false;

    const dateTime = getDateTime(trip.fecha_salida, trip.hora_salida);

    if (!dateTime) return false;

    return dateTime >= new Date();
  }).length;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setFormData({
      origen: "",
      destino: "",
      fecha_salida: "",
      hora_salida: "",
      precio_base: "",
      bus_id: activeBuses[0]?.id ? String(activeBuses[0].id) : "",
    });
  };

  const validateForm = () => {
    const origen = formData.origen.trim();
    const destino = formData.destino.trim();

    if (!origen) return "El origen es obligatorio.";
    if (!destino) return "El destino es obligatorio.";

    if (origen.toLowerCase() === destino.toLowerCase()) {
      return "El origen y el destino no pueden ser iguales.";
    }

    if (!formData.fecha_salida) return "La fecha de salida es obligatoria.";
    if (!formData.hora_salida) return "La hora de salida es obligatoria.";

    const selectedDateTime = new Date(
      `${formData.fecha_salida}T${formData.hora_salida}`
    );

    if (Number.isNaN(selectedDateTime.getTime())) {
      return "La fecha u hora ingresada no es válida.";
    }

    if (selectedDateTime < new Date()) {
      return "La fecha y hora de salida no pueden estar en el pasado.";
    }

    if (!formData.precio_base || Number(formData.precio_base) <= 0) {
      return "El precio base debe ser mayor a 0.";
    }

    if (!formData.bus_id) {
      return "Debes asignar un bus al viaje.";
    }

    const selectedBus = buses.find(
      (bus) => Number(bus.id) === Number(formData.bus_id)
    );

    if (!selectedBus) {
      return "El bus seleccionado no existe.";
    }

    if (!isBusActive(selectedBus)) {
      return "No puedes asignar un bus inactivo.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);

      const payload = {
        origen: formData.origen.trim(),
        destino: formData.destino.trim(),
        fecha_salida: formData.fecha_salida,
        hora_salida: formData.hora_salida,
        precio_base: Number(formData.precio_base),
        bus_id: Number(formData.bus_id),
      };

      await API.post("/trips", payload);

      setSuccess("Viaje programado correctamente.");
      resetForm();
      fetchData();
    } catch (err) {
      console.error("Error al registrar viaje:", err);

      setError(
        err.response?.data?.message ||
          "No se pudo registrar el viaje. Verifica los datos ingresados."
      );
    } finally {
      setSaving(false);
    }
  };

  const openCancelModal = (trip) => {
    setTripToCancel(trip);
  };

  const closeCancelModal = () => {
    setTripToCancel(null);
  };

  const handleCancelTrip = async () => {
    if (!tripToCancel) return;

    try {
      setActionLoadingId(tripToCancel.id);
      setError("");
      setSuccess("");

      await API.patch(`/trips/${tripToCancel.id}/cancel`);

      setSuccess(`Viaje #${tripToCancel.id} cancelado correctamente.`);
      closeCancelModal();
      fetchData();
    } catch (err) {
      console.error("Error al cancelar viaje:", err);

      setError(
        err.response?.data?.message ||
          "No se pudo cancelar el viaje seleccionado."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const getTripStatusBadge = (trip) => {
    const active = isTripActive(trip);

    if (!active) {
      return (
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-[10px] font-black uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-red-500"></span>
          Cancelado
        </span>
      );
    }

    const dateTime = getDateTime(trip.fecha_salida, trip.hora_salida);

    if (dateTime && dateTime < new Date()) {
      return (
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-400 text-[10px] font-black uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-gray-400"></span>
          Finalizado
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 text-[10px] font-black uppercase tracking-wider">
        <span className="w-2 h-2 rounded-full bg-green-500"></span>
        Activo
      </span>
    );
  };

  const getBusBadge = (bus) => {
    if (!bus) {
      return (
        <span className="inline-flex px-3 py-1 rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400 text-xs font-black border border-gray-200 dark:border-zinc-700">
          Sin bus
        </span>
      );
    }

    return (
      <span className="inline-flex px-3 py-1 rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 text-xs font-black border border-gray-200 dark:border-zinc-700">
        {bus.placa} {bus.tipo ? `• ${bus.tipo}` : ""}
      </span>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-zinc-950 font-sans text-gray-800 dark:text-zinc-200 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 py-10 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-gray-200 dark:border-zinc-800 pb-8 mb-8">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-[#ff5a00] mb-2">
              Administración ERP
            </p>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white">
              Control de Viajes
            </h1>

            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2 max-w-2xl font-medium">
              Programa nuevas salidas, asigna buses activos y controla el estado
              de las rutas disponibles para la venta de pasajes.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/dashboard"
              className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 font-black px-5 py-3 rounded-xl transition text-xs uppercase tracking-wider shadow-sm cursor-pointer"
            >
              📊 Dashboard
            </Link>

            <Link
              to="/buses"
              className="bg-[#6a8e23] hover:bg-[#55721c] text-white font-black px-5 py-3 rounded-xl transition text-xs uppercase tracking-wider shadow-sm cursor-pointer"
            >
              🚌 Buses
            </Link>
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Total viajes
            </p>

            <h3 className="text-3xl font-black text-gray-900 dark:text-white mt-2">
              {totalTrips}
            </h3>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Activos
            </p>

            <h3 className="text-3xl font-black text-green-600 dark:text-green-400 mt-2">
              {activeTrips}
            </h3>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Próximos
            </p>

            <h3 className="text-3xl font-black text-[#ff5a00] mt-2">
              {upcomingTrips}
            </h3>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-gray-100 dark:border-zinc-800 shadow-sm">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
              Cancelados
            </p>

            <h3 className="text-3xl font-black text-red-600 dark:text-red-400 mt-2">
              {cancelledTrips}
            </h3>
          </div>
        </section>

        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
            ⚠️ {error}
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 p-4 rounded-2xl text-sm font-bold border border-green-200 dark:border-green-900/40">
            ✅ {success}
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          <section className="xl:col-span-4 bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-zinc-800">
            <div className="mb-6">
              <h2 className="text-xl font-black text-gray-900 dark:text-white">
                Programar Viaje
              </h2>

              <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-1">
                Registra una nueva salida comercial
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Origen
                </label>

                <input
                  type="text"
                  name="origen"
                  value={formData.origen}
                  onChange={handleChange}
                  placeholder="Ej. Cusco"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Destino
                </label>

                <input
                  type="text"
                  name="destino"
                  value={formData.destino}
                  onChange={handleChange}
                  placeholder="Ej. Lima"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                    Fecha
                  </label>

                  <input
                    type="date"
                    name="fecha_salida"
                    value={formData.fecha_salida}
                    onChange={handleChange}
                    min={minDate}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                    Hora
                  </label>

                  <input
                    type="time"
                    name="hora_salida"
                    value={formData.hora_salida}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Precio Base
                </label>

                <input
                  type="number"
                  name="precio_base"
                  value={formData.precio_base}
                  onChange={handleChange}
                  placeholder="Ej. 120.00"
                  min="1"
                  step="0.01"
                  required
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Bus Asignado
                </label>

                <select
                  name="bus_id"
                  value={formData.bus_id}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition cursor-pointer"
                >
                  <option value="">Seleccionar bus</option>

                  {activeBuses.map((bus) => (
                    <option key={bus.id} value={bus.id}>
                      {bus.placa} - {bus.tipo} ({bus.capacidad} asientos)
                    </option>
                  ))}
                </select>
              </div>

              {activeBuses.length === 0 && (
                <div className="bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400 p-4 rounded-2xl text-xs font-bold border border-orange-200 dark:border-orange-900/40">
                  No hay buses activos disponibles. Activa o registra una
                  unidad antes de programar viajes.
                </div>
              )}

              <button
                type="submit"
                disabled={saving || activeBuses.length === 0}
                className="w-full bg-[#6a8e23] hover:bg-[#55721c] disabled:opacity-60 disabled:cursor-not-allowed text-white font-black py-3.5 rounded-xl transition text-xs uppercase tracking-wider shadow-md cursor-pointer border-none"
              >
                {saving ? "Guardando..." : "Programar Viaje"}
              </button>
            </form>
          </section>

          <section className="xl:col-span-8 bg-white dark:bg-zinc-900 p-6 lg:p-8 rounded-[2rem] shadow-sm border border-gray-100 dark:border-zinc-800">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-black text-gray-900 dark:text-white">
                  Viajes Programados
                </h2>

                <p className="text-xs text-gray-400 dark:text-zinc-500 font-bold uppercase tracking-wider mt-1">
                  Lista de rutas creadas en el sistema
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar ruta, bus..."
                  className="w-full sm:w-60 px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23]"
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] cursor-pointer"
                >
                  <option value="TODOS">Todos</option>
                  <option value="ACTIVOS">Activos</option>
                  <option value="CANCELADOS">Cancelados</option>
                </select>

                <button
                  type="button"
                  onClick={fetchData}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 text-xs font-black uppercase tracking-wider transition cursor-pointer border border-gray-200 dark:border-zinc-700"
                >
                  Actualizar
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-16 flex justify-center">
                <div className="w-8 h-8 border-4 border-gray-200 dark:border-zinc-800 border-t-[#6a8e23] rounded-full animate-spin"></div>
              </div>
            ) : filteredTrips.length === 0 ? (
              <div className="py-16 text-center text-gray-400 dark:text-zinc-500 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
                <span className="text-4xl block mb-2">🛣️</span>
                <p className="font-bold">No se encontraron viajes registrados.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-2xl border border-gray-100 dark:border-zinc-800">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-50 dark:bg-zinc-800/60 border-b border-gray-100 dark:border-zinc-800">
                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        ID
                      </th>

                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Ruta
                      </th>

                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Salida
                      </th>

                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                        Bus
                      </th>

                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 text-center">
                        Estado
                      </th>

                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 text-right">
                        Precio
                      </th>

                      <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 text-right">
                        Acciones
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-50 dark:divide-zinc-800/50">
                    {filteredTrips.map((trip) => {
                      const active = isTripActive(trip);
                      const rowLoading = actionLoadingId === trip.id;

                      return (
                        <tr
                          key={trip.id}
                          className="hover:bg-gray-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                        >
                          <td className="p-4 font-black text-gray-400">
                            #{trip.id}
                          </td>

                          <td className="p-4">
                            <p className="font-black text-gray-900 dark:text-white">
                              {trip.origen} → {trip.destino}
                            </p>
                          </td>

                          <td className="p-4">
                            <p className="font-bold text-gray-700 dark:text-zinc-300">
                              {formatDate(trip.fecha_salida)}
                            </p>

                            <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 mt-1">
                              {formatTime(trip.hora_salida)}
                            </p>
                          </td>

                          <td className="p-4">{getBusBadge(trip.bus)}</td>

                          <td className="p-4 text-center">
                            {getTripStatusBadge(trip)}
                          </td>

                          <td className="p-4 text-right font-black text-[#ff5a00]">
                            {formatMoney(trip.precio_base)}
                          </td>

                          <td className="p-4">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  navigate(`/tickets?tripId=${trip.id}`)
                                }
                                className="px-3 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 hover:bg-blue-100 dark:hover:bg-blue-950/50 text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-wider transition cursor-pointer border border-blue-200 dark:border-blue-900/40"
                              >
                                Ver asientos
                              </button>

                              {active && (
                                <button
                                  type="button"
                                  disabled={rowLoading}
                                  onClick={() => openCancelModal(trip)}
                                  className="px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-60 border border-red-200 dark:border-red-900/40"
                                >
                                  Cancelar
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>

      {tripToCancel && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 max-w-md w-full shadow-2xl border border-gray-100 dark:border-zinc-800">
            <div className="text-5xl text-center mb-4">⚠️</div>

            <h3 className="text-2xl font-black text-gray-900 dark:text-white text-center">
              Cancelar viaje
            </h3>

            <p className="text-sm text-gray-500 dark:text-zinc-400 text-center mt-3 leading-relaxed">
              Estás por cancelar el viaje{" "}
              <strong>
                {tripToCancel.origen} → {tripToCancel.destino}
              </strong>
              . Esta acción marcará la salida como inactiva.
            </p>

            <div className="mt-8 space-y-3">
              <button
                type="button"
                onClick={handleCancelTrip}
                disabled={actionLoadingId === tripToCancel.id}
                className="w-full bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition border-none cursor-pointer"
              >
                {actionLoadingId === tripToCancel.id
                  ? "Cancelando..."
                  : "Sí, cancelar viaje"}
              </button>

              <button
                type="button"
                onClick={closeCancelModal}
                className="w-full bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider transition border border-gray-200 dark:border-zinc-700 cursor-pointer"
              >
                Volver
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}