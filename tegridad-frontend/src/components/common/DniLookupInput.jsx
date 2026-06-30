import React, { useState } from "react";
import API from "../../services/api";

export default function DniLookupInput({
  value,
  onChange,
  onFound,
  label = "DNI",
  placeholder = "Ingrese DNI",
  disabled = false,
}) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSearch = async () => {
    const dni = String(value || "").trim();

    setMessage("");

    if (!/^\d{8}$/.test(dni)) {
      setMessage("El DNI debe tener 8 dígitos.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.get(`/dni/${dni}`);
      const person = response.data?.data;

      if (!person) {
        setMessage("No se encontró información para este DNI.");
        return;
      }

      onFound?.(person);

      const mode = response.data?.mode === "DEMO" ? "modo demo" : "consulta real";
      setMessage(`Datos encontrados correctamente (${mode}).`);
    } catch (error) {
      console.error("Error al consultar DNI:", error);

      const errorMessage =
        error.response?.data?.message ||
        "No se pudo consultar el DNI ingresado.";

      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <label className="block text-xs font-black uppercase tracking-wider text-gray-500 dark:text-zinc-400 mb-2">
        {label}
      </label>

      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          disabled={disabled || loading}
          onChange={(e) => {
            const cleanValue = e.target.value.replace(/\D/g, "").slice(0, 8);
            onChange?.(cleanValue);
          }}
          placeholder={placeholder}
          maxLength="8"
          className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-bold outline-none focus:ring-2 focus:ring-[#6a8e23]"
        />

        <button
          type="button"
          disabled={disabled || loading}
          onClick={handleSearch}
          className="px-4 py-3 rounded-xl bg-[#6a8e23] hover:bg-[#55721c] disabled:opacity-60 disabled:cursor-not-allowed text-white text-xs font-black uppercase tracking-wider transition whitespace-nowrap"
        >
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </div>

      {message && (
        <p className="mt-2 text-xs font-bold text-gray-500 dark:text-zinc-400">
          {message}
        </p>
      )}
    </div>
  );
}