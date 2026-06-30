import React from "react";

export default function DashboardHeader({
  title = "Dashboard",
  subtitle = "Panel de control del sistema.",
  role = "Usuario",
  roleColor = "bg-[#6a8e23]",
}) {
  return (
    <section className="flex flex-col md:flex-row md:items-center justify-between gap-5 border-b border-gray-200 dark:border-zinc-800 pb-8">
      <div>
        <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight">
          {title}
        </h1>

        <p className="mt-2 text-sm sm:text-base font-medium text-gray-500 dark:text-zinc-400 max-w-2xl">
          {subtitle}
        </p>
      </div>

      <div className="flex items-center gap-3 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 px-5 py-3 rounded-2xl shadow-sm">
        <span className={`w-3 h-3 rounded-full ${roleColor}`}></span>

        <div>
          <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 dark:text-zinc-500">
            Tipo de acceso
          </p>

          <p className="text-xs sm:text-sm font-black uppercase tracking-wider text-gray-800 dark:text-zinc-200">
            {role}
          </p>
        </div>
      </div>
    </section>
  );
}