import React from "react";
import { useNavigate } from "react-router-dom";

function ActionCard({ title, description, icon, buttonText, onClick, color }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start gap-4">
        <div
          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl ${color}`}
        >
          {icon}
        </div>

        <div className="flex-1">
          <h3 className="text-base font-black text-gray-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-1 text-xs font-medium text-gray-500 dark:text-zinc-400 leading-relaxed">
            {description}
          </p>

          <button
            type="button"
            onClick={onClick}
            className="mt-5 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-gray-900 dark:bg-zinc-800 hover:bg-black dark:hover:bg-zinc-700 text-white text-[11px] font-black uppercase tracking-wider transition cursor-pointer border border-transparent dark:border-zinc-700"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-black text-gray-900 dark:text-white">
          Accesos Rápidos
        </h2>

        <p className="text-sm text-gray-500 dark:text-zinc-400 font-medium mt-1">
          Herramientas principales para la gestión operativa del sistema.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <ActionCard
          title="Gestionar Buses"
          description="Registra nuevas unidades, revisa la flota disponible y controla su estado operativo."
          icon="🚌"
          buttonText="Ir a Buses"
          onClick={() => navigate("/buses")}
          color="bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
        />

        <ActionCard
          title="Programar Viajes"
          description="Crea nuevas rutas, asigna unidades y administra las salidas programadas."
          icon="🛣️"
          buttonText="Ir a Viajes"
          onClick={() => navigate("/trips")}
          color="bg-orange-50 dark:bg-orange-950/30 text-orange-700 dark:text-orange-400"
        />

        <ActionCard
          title="Emitir Ticket"
          description="Selecciona una salida activa, revisa asientos disponibles y emite el pasaje."
          icon="🎫"
          buttonText="Emitir Ticket"
          onClick={() => navigate("/emit-ticket")}
          color="bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400"
        />

        <ActionCard
          title="Ventas"
          description="Revisa tickets emitidos, pagos, reservas, cancelaciones y recaudación."
          icon="💰"
          buttonText="Ver Ventas"
          onClick={() => navigate("/sales")}
          color="bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400"
        />
      </div>
    </section>
  );
}