import React from "react";
import { useNavigate } from "react-router-dom";

import DashboardHeader from "./DashboardHeader";
import TegriPuntosCard from "./TegriPuntosCard";
import UserTicketsHistory from "./UserTicketsHistory";

function UserActionCard({ icon, title, description, buttonText, onClick }) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-7 shadow-sm border border-gray-100 dark:border-zinc-800/80 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-start gap-5">
        <div className="w-16 h-16 rounded-2xl bg-green-50 dark:bg-green-950/30 flex items-center justify-center text-2xl">
          {icon}
        </div>

        <div className="flex-1">
          <h3 className="text-lg font-black text-gray-900 dark:text-white">
            {title}
          </h3>

          <p className="mt-2 text-sm font-medium text-gray-500 dark:text-zinc-400 leading-relaxed">
            {description}
          </p>

          <button
            type="button"
            onClick={onClick}
            className="mt-6 inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#6a8e23] hover:bg-[#55721c] text-white text-xs font-black uppercase tracking-wider transition cursor-pointer border-none"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UserDashboard({ user }) {
  const navigate = useNavigate();

  const currentUser = user || JSON.parse(localStorage.getItem("user") || "{}");

  const goToHomeSection = (sectionId) => {
    sessionStorage.setItem("scrollToSection", sectionId);
    navigate("/");
  };

  return (
    <div className="space-y-10">
      <DashboardHeader user={currentUser} />

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <TegriPuntosCard user={currentUser} />

        <UserActionCard
          icon="🎫"
          title="Comprar Pasaje"
          description="Busca salidas disponibles, selecciona tu asiento y reserva tu boleto de viaje."
          buttonText="Ver salidas"
          onClick={() => goToHomeSection("salidas")}
        />

        <UserActionCard
          icon="🚌"
          title="Rutas Disponibles"
          description="Consulta rutas programadas, horarios, precios y buses asignados."
          buttonText="Explorar"
          onClick={() => goToHomeSection("rutas-oficiales")}
        />
      </section>

      <UserTicketsHistory user={currentUser} />
    </div>
  );
}