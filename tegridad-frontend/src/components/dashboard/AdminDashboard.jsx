import React from "react";

import DashboardHeader from "./DashboardHeader";
import DashboardStats from "./DashboardStats";
import QuickActions from "./QuickActions";
import RecentTrips from "./RecentTrips";
import RecentTickets from "./RecentTickets";
import AdminTripsControl from "./AdminTripsControl";
import AdminBusesControl from "./AdminBusesControl";

export default function AdminDashboard({ user }) {
  const userName = user?.nombres || user?.name || "Administrador";

  return (
    <div className="space-y-10 animate-fadeIn">
      {/* ENCABEZADO PRINCIPAL DEL ADMIN */}
      <DashboardHeader
        title={`Bienvenido, ${userName.split(" ")[0]}`}
        subtitle="Panel administrativo para gestionar viajes, buses, pasajes y operaciones de Tegridad S.A."
        role="Administrador ERP"
        roleColor="bg-purple-500"
      />

      {/* TARJETAS DE ESTADÍSTICAS */}
      <DashboardStats />

      {/* ACCESOS RÁPIDOS */}
      <QuickActions />

      {/* RESUMEN OPERATIVO */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <RecentTrips />
        <RecentTickets />
      </section>

      {/* CONTROL DE VIAJES */}
      <section>
        <AdminTripsControl />
      </section>

      {/* CONTROL DE BUSES */}
      <section>
        <AdminBusesControl />
      </section>
    </div>
  );
}