import React, { useEffect, useState } from "react";
import API from "../../services/api";

export default function AdminBusesControl() {
  const [buses, setBuses] = useState([]);

  const [formData, setFormData] = useState({
    placa: "",
    capacidad: "",
    tipo: "Estándar",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBuses = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await API.get("/buses");
      setBuses(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error al cargar buses:", err);
      setError("No se pudo cargar la flota de buses.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBuses();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const resetForm = () => {
    setFormData({
      placa: "",
      capacidad: "",
      tipo: "Estándar",
    });
  };

  const validateForm = () => {
    const placa = formData.placa.trim().toUpperCase();
    const placaRegex = /^[A-Z0-9]{3}-[A-Z0-9]{3}$/;

    if (!placaRegex.test(placa)) {
      return "La placa debe tener el formato correcto. Ejemplo: ABC-123.";
    }

    if (!formData.capacidad || Number(formData.capacidad) < 10) {
      return "La capacidad debe ser como mínimo 10 asientos.";
    }

    if (Number(formData.capacidad) > 80) {
      return "La capacidad no debe superar los 80 asientos.";
    }

    if (!formData.tipo) {
      return "Debes seleccionar el tipo de servicio del bus.";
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
        placa: formData.placa.trim().toUpperCase(),
        capacidad: Number(formData.capacidad),
        tipo: formData.tipo,
      };

      await API.post("/buses", payload);

      setSuccess(`Bus ${payload.placa} registrado correctamente.`);
      resetForm();
      fetchBuses();
    } catch (err) {
      console.error("Error al registrar bus:", err);
      setError(
        err.response?.data?.message ||
          "No se pudo registrar el bus. Verifica los datos ingresados."
      );
    } finally {
      setSaving(false);
    }
  };

  const isBusActive = (bus) => {
    return bus.estado === true || bus.estado === 1;
  };

  const handleToggleStatus = async (bus) => {
    const currentStatus = isBusActive(bus);
    const nextStatus = !currentStatus;

    try {
      setActionLoadingId(bus.id);
      setError("");
      setSuccess("");

      await API.put(`/buses/${bus.id}`, {
        estado: nextStatus,
      });

      setSuccess(
        nextStatus
          ? `Bus ${bus.placa} activado correctamente.`
          : `Bus ${bus.placa} marcado como inactivo.`
      );

      fetchBuses();
    } catch (err) {
      console.error("Error al actualizar estado del bus:", err);
      setError(
        err.response?.data?.message ||
          "No se pudo actualizar el estado del bus."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteBus = async (bus) => {
    const confirmDelete = window.confirm(
      `¿Seguro que deseas eliminar el bus ${bus.placa}?`
    );

    if (!confirmDelete) return;

    try {
      setActionLoadingId(bus.id);
      setError("");
      setSuccess("");

      await API.delete(`/buses/${bus.id}`);

      setSuccess(`Bus ${bus.placa} eliminado correctamente.`);
      fetchBuses();
    } catch (err) {
      console.error("Error al eliminar bus:", err);
      setError(
        err.response?.data?.message ||
          "No se pudo eliminar el bus. Puede tener viajes asignados."
      );
    } finally {
      setActionLoadingId(null);
    }
  };

  const getTipoBadge = (tipo) => {
    switch (tipo) {
      case "VIP Cama":
        return "bg-purple-100 dark:bg-purple-950/40 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-900/40";
      case "Ejecutivo":
        return "bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/40";
      case "Panorámico":
        return "bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40";
      default:
        return "bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 border-gray-200 dark:border-zinc-700";
    }
  };

  return (
    <section className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 lg:p-8 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-colors duration-300">
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-black text-gray-900 dark:text-white">
            Administración de Buses
          </h2>

          <p className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mt-1">
            Registro, control y estado operativo de la flota
          </p>
        </div>

        <button
          type="button"
          onClick={fetchBuses}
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
        className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 bg-gray-50 dark:bg-zinc-800/30 p-5 rounded-3xl border border-gray-100 dark:border-zinc-800 mb-8"
      >
        <div>
          <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
            Placa
          </label>

          <input
            type="text"
            name="placa"
            value={formData.placa}
            onChange={handleChange}
            placeholder="Ej. ABC-123"
            maxLength="7"
            required
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#ff5a00] transition uppercase"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
            Capacidad
          </label>

          <input
            type="number"
            name="capacidad"
            value={formData.capacidad}
            onChange={handleChange}
            placeholder="Ej. 40"
            min="10"
            max="80"
            required
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#ff5a00] transition"
          />
        </div>

        <div>
          <label className="block text-[10px] font-black text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
            Tipo de Servicio
          </label>

          <select
            name="tipo"
            value={formData.tipo}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 text-sm font-bold text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-[#ff5a00] transition cursor-pointer"
          >
            <option value="Estándar">Estándar</option>
            <option value="Ejecutivo">Ejecutivo</option>
            <option value="VIP Cama">VIP Cama</option>
            <option value="Panorámico">Panorámico</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full px-6 py-3 rounded-xl bg-[#ff5a00] hover:bg-[#e04f00] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider transition cursor-pointer border-none shadow-md"
          >
            {saving ? "Guardando..." : "Registrar Bus"}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="py-12 flex justify-center">
          <div className="w-8 h-8 border-4 border-gray-200 dark:border-zinc-800 border-t-[#ff5a00] rounded-full animate-spin"></div>
        </div>
      ) : buses.length === 0 ? (
        <div className="py-12 text-center text-gray-400 dark:text-zinc-500 border-2 border-dashed border-gray-100 dark:border-zinc-800 rounded-2xl">
          <span className="text-4xl block mb-2">🚌</span>
          <p className="font-bold">Todavía no hay buses registrados.</p>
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
                  Placa
                </th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
                  Servicio
                </th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 text-center">
                  Capacidad
                </th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 text-center">
                  Estado
                </th>
                <th className="p-4 text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500 text-right">
                  Acciones
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-50 dark:divide-zinc-800/50">
              {buses.map((bus) => {
                const active = isBusActive(bus);
                const rowLoading = actionLoadingId === bus.id;

                return (
                  <tr
                    key={bus.id}
                    className="hover:bg-gray-50/70 dark:hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="p-4 font-black text-gray-400">
                      #{bus.id}
                    </td>

                    <td className="p-4">
                      <span className="font-mono font-black text-gray-900 dark:text-white bg-gray-100 dark:bg-zinc-800 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-zinc-700">
                        {bus.placa}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${getTipoBadge(
                          bus.tipo
                        )}`}
                      >
                        {bus.tipo}
                      </span>
                    </td>

                    <td className="p-4 text-center font-black text-gray-700 dark:text-zinc-300">
                      {bus.capacidad} asientos
                    </td>

                    <td className="p-4 text-center">
                      {active ? (
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-100 dark:bg-green-950/40 text-green-700 dark:text-green-400 text-[10px] font-black uppercase tracking-wider">
                          <span className="w-2 h-2 rounded-full bg-green-500"></span>
                          Activo
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 dark:bg-red-950/40 text-red-700 dark:text-red-400 text-[10px] font-black uppercase tracking-wider">
                          <span className="w-2 h-2 rounded-full bg-red-500"></span>
                          Inactivo
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          disabled={rowLoading}
                          onClick={() => handleToggleStatus(bus)}
                          className="px-3 py-2 rounded-xl bg-gray-100 dark:bg-zinc-800 hover:bg-gray-200 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-300 text-[10px] font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-60 border border-gray-200 dark:border-zinc-700"
                        >
                          {active ? "Desactivar" : "Activar"}
                        </button>

                        <button
                          type="button"
                          disabled={rowLoading}
                          onClick={() => handleDeleteBus(bus)}
                          className="px-3 py-2 rounded-xl bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wider transition cursor-pointer disabled:opacity-60 border border-red-200 dark:border-red-900/40"
                        >
                          Eliminar
                        </button>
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
  );
}