import React, { useEffect, useState } from "react";
import API from "../../services/api";

function WeatherCard({ location }) {
  const current = location.current || {};

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-zinc-800 hover:shadow-xl transition duration-300">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.25em] text-[#ff5a00]">
            {location.name}
          </p>

          <h3 className="mt-2 text-3xl font-black text-gray-900 dark:text-white">
            {current.temperature !== null && current.temperature !== undefined
              ? `${Math.round(current.temperature)}°C`
              : "--"}
          </h3>

          <p className="mt-1 text-sm font-bold text-gray-500 dark:text-zinc-400">
            {current.description || "Condición no disponible"}
          </p>
        </div>

        <div className="w-16 h-16 rounded-2xl bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center text-4xl">
          {current.icon || "🌤️"}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mt-6">
        <div className="bg-gray-50 dark:bg-zinc-800 rounded-2xl p-3 text-center">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Sensación
          </p>
          <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
            {current.apparentTemperature !== null &&
            current.apparentTemperature !== undefined
              ? `${Math.round(current.apparentTemperature)}°C`
              : "--"}
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-zinc-800 rounded-2xl p-3 text-center">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Humedad
          </p>
          <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
            {current.humidity !== null && current.humidity !== undefined
              ? `${current.humidity}%`
              : "--"}
          </p>
        </div>

        <div className="bg-gray-50 dark:bg-zinc-800 rounded-2xl p-3 text-center">
          <p className="text-[10px] font-black uppercase tracking-wider text-gray-400">
            Viento
          </p>
          <p className="mt-1 text-sm font-black text-gray-900 dark:text-white">
            {current.windSpeed !== null && current.windSpeed !== undefined
              ? `${Math.round(current.windSpeed)} km/h`
              : "--"}
          </p>
        </div>
      </div>

      <div className="mt-5 bg-green-50 dark:bg-green-950/20 border border-green-100 dark:border-green-900/40 rounded-2xl p-4">
        <p className="text-[10px] font-black uppercase tracking-wider text-green-700 dark:text-green-400">
          Recomendación de viaje
        </p>

        <p className="mt-1 text-xs font-bold text-green-800 dark:text-green-300 leading-relaxed">
          {current.recommendation || "Condiciones en evaluación."}
        </p>
      </div>
    </div>
  );
}

export default function WeatherSection() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const response = await API.get("/weather/cusco-lima");
        setWeatherData(response.data);
      } catch (error) {
        console.error("Error al cargar clima:", error);

        const message =
          error.response?.data?.message ||
          "No se pudo cargar la información climática.";

        setErrorMsg(message);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, []);

  return (
    <section
      id="clima-viaje"
      className="py-24 px-6 bg-gray-50 dark:bg-zinc-950 border-t border-gray-100 dark:border-zinc-800 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.25em] text-[#ff5a00]">
              API de clima
            </p>

            <h2 className="mt-3 text-3xl lg:text-4xl font-black text-gray-900 dark:text-white">
              Clima para tu viaje
            </h2>

            <p className="mt-3 text-gray-500 dark:text-zinc-400 font-medium max-w-2xl">
              Consulta referencial de condiciones climáticas en Cusco y Lima
              antes de realizar tu viaje.
            </p>
          </div>

          <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl px-5 py-4">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">
              Fuente
            </p>

            <p className="text-sm font-black text-gray-900 dark:text-white">
              Open-Meteo
            </p>
          </div>
        </div>

        {loading ? (
          <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-10 border border-gray-100 dark:border-zinc-800 text-center">
            <div className="w-12 h-12 border-4 border-gray-200 dark:border-zinc-800 border-t-[#ff5a00] rounded-full animate-spin mx-auto"></div>

            <p className="mt-4 text-sm font-black text-gray-500 dark:text-zinc-400">
              Cargando clima...
            </p>
          </div>
        ) : errorMsg ? (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 rounded-2xl px-5 py-4 text-sm font-bold">
            {errorMsg}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {(weatherData?.locations || []).map((location) => (
              <WeatherCard key={location.id} location={location} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}