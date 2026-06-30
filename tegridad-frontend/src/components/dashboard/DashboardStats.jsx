import React, { useEffect, useState } from "react";
import API from "../../services/api";

function StatCard({ title, value, subtitle, icon, loading }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-black text-gray-900 dark:text-white">
            {loading ? (
              <span className="inline-block w-24 h-8 bg-gray-200 dark:bg-zinc-800 rounded-xl animate-pulse"></span>
            ) : (
              value
            )}
          </h3>

          <p className="mt-2 text-xs font-bold text-gray-500 dark:text-zinc-400">
            {subtitle}
          </p>
        </div>

        <div className="w-14 h-14 rounded-2xl bg-gray-50 dark:bg-zinc-800 flex items-center justify-center text-2xl border border-gray-100 dark:border-zinc-700">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function DashboardStats() {
  const [stats, setStats] = useState({
    totalRecaudado: 0,
    totalPasajes: 0,
    totalBuses: 0,
    totalViajes: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
      minimumFractionDigits: 2,
    }).format(Number(amount || 0));
  };

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await API.get("/tickets/stats");

        setStats({
          totalRecaudado: res.data?.totalRecaudado || 0,
          totalPasajes: res.data?.totalPasajes || 0,
          totalBuses: res.data?.totalBuses || 0,
          totalViajes: res.data?.totalViajes || 0,
        });
      } catch (err) {
        console.error("Error al cargar estadísticas del dashboard:", err);
        setError("No se pudieron cargar las estadísticas del sistema.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/40 text-red-600 dark:text-red-400 p-5 rounded-2xl text-sm font-bold">
        ⚠️ {error}
      </div>
    );
  }

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-black text-gray-900 dark:text-white">
          Resumen General
        </h2>
        <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium mt-1">
          Indicadores principales del sistema administrativo.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Recaudación Total"
          value={formatMoney(stats.totalRecaudado)}
          subtitle="Ingresos registrados por pasajes pagados"
          icon="💰"
          loading={loading}
        />

        <StatCard
          title="Pasajes Vendidos"
          value={stats.totalPasajes}
          subtitle="Boletos emitidos y confirmados"
          icon="🎫"
          loading={loading}
        />

        <StatCard
          title="Buses Registrados"
          value={stats.totalBuses}
          subtitle="Unidades disponibles en la flota"
          icon="🚌"
          loading={loading}
        />

        <StatCard
          title="Viajes Programados"
          value={stats.totalViajes}
          subtitle="Rutas registradas en el sistema"
          icon="🛣️"
          loading={loading}
        />
      </div>
    </section>
  );
}