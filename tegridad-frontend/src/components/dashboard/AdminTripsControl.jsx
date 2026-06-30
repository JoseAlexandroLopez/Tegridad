import React, { useEffect, useState } from "react";
import API from "../../services/api";

export default function AdminTripsControl() {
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [tripsRes, busesRes] = await Promise.all([
        API.get("/trips"),
        API.get("/buses"),
      ]);

      setTrips(Array.isArray(tripsRes.data) ? tripsRes.data : []);
      setBuses(Array.isArray(busesRes.data) ? busesRes.data : []);
    } catch (err) {
      console.error("Error al cargar viajes o buses:", err);
      setError("No se pudieron cargar los viajes o buses registrados.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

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
      bus_id: "",
    });
  };

  const validateForm = () => {
    if (!formData.origen.trim()) {
      return "El origen es obligatorio.";
    }

    if (!formData.destino.trim()) {
      return "El destino es obligatorio.";
    }

    if (!formData.fecha_salida) {
      return "La fecha de salida es obligatoria.";
    }

    if (!formData.hora_salida) {
      return "La hora de salida es obligatoria.";
    }

    if (!formData.precio_base || Number(formData.precio_base) <= 0) {
      return "El precio base debe ser mayor a 0.";
    }

    if (!formData.bus_id) {
      return "Debes asignar un bus al viaje.";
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
      console.error("Error al crear viaje:", err);
      setError(
        err.response?.data?.message ||
          "No se pudo registrar el viaje. Verifica los datos ingresados."
      );
    } finally {
      setSaving(false);
    }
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

  const activeBuses = buses.filter((bus) => bus.estado !== false);

  return (
    <section className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 lg:p-8 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-colors duration-300">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">
            Control de Itinerarios
          </h2>

          <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mt-1">
            Registro y monitoreo de viajes programados
          </p>
        </div>

        <button
          type="button"
          onClick={fetchData}
          className="px-4 py-2 rounded-xl bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 text-xs font-black uppercase tracking-wider transition cursor-pointer border border-gray-200 dark:border-zinc-700"
        >
          Actualizar
        </button>
      </div>

      {error && (
        <div className="mb-5 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 p-4 rounded-2xl text-sm font-bold border border-red-200 dark:border-red-900/40">
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div className="mb-5 bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 p-4 rounded-2xl text-sm font-bold border border-green-200 dark:border-green-900/40">
          ✅ {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-4 bg-gray-50 dark:bg-zinc-800/30 p-5 rounded-3xl border border-gray-100 dark:border-zinc-800 mb-8"
      >
        <div className="xl:col-span-1">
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
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
          />
        </div>

        <div className="xl:col-span-1">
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
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
            Fecha
          </label>

          <input
            type="date"
            name="fecha_salida"
            value={formData.fecha_salida}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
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
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
            Precio Base
          </label>

          <input
            type="number"
            step="0.01"
            min="1"
            name="precio_base"
            value={formData.precio_base}
            onChange={handleChange}
            placeholder="S/. 0.00"
            required
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
            Bus
          </label>

          <select
            name="bus_id"
            value={formData.bus_id}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#6a8e23] transition cursor-pointer"
          >
            <option value="">Seleccionar bus</option>

            {activeBuses.map((bus) => (
              <option key={bus.id} value={bus.id}>
                {bus.placa} - {bus.tipo} ({bus.capacidad} asientos)
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2 xl:col-span-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full md:w-auto px-8 py-3 rounded-xl bg-[#6a8e23] hover:bg-[#55721c] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider transition cursor-pointer border-none shadow-md"
          >
            {saving ? "Guardando viaje..." : "Crear Viaje"}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-gray-200 dark:border-zinc-800 border-t-[#6a8e23] rounded-full animate-spin"></div>
        </div>
      ) : trips.length === 0 ? (
        <div className="py-12 text-center text-gray-400 dark:text-zinc-500 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
          <span className="text-4xl block mb-2">🛣️</span>
          <p className="font-bold">Todavía no hay viajes programados.</p>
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
                  Fecha
                </th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                  Hora
                </th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                  Bus
                </th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 text-right">
                  Precio
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-50 dark:divide-zinc-800/50">
              {trips.map((trip) => (
                <tr
                  key={trip.id}
                  className="hover:bg-gray-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                >
                  <td className="p-4 font-black text-gray-400">
                    #{trip.id}
                  </td>

                  <td className="p-4 font-black text-gray-900 dark:text-white">
                    {trip.origen} → {trip.destino}
                  </td>

                  <td className="p-4 font-bold text-gray-600 dark:text-zinc-300">
                    {formatDate(trip.fecha_salida)}
                  </td>

                  <td className="p-4 font-bold text-gray-600 dark:text-zinc-300">
                    {formatTime(trip.hora_salida)}
                  </td>

                  <td className="p-4">
                    <span className="inline-flex px-3 py-1 rounded-xl bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 text-xs font-black border border-gray-200 dark:border-zinc-700">
                      {trip.bus?.placa || "Sin bus"}
                      {trip.bus?.tipo ? ` • ${trip.bus.tipo}` : ""}
                    </span>
                  </td>

                  <td className="p-4 text-right font-black text-[#ff5a00]">
                    {formatMoney(trip.precio_base)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}