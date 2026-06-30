import React from "react";

export default function HeroSection() {
  return (
    <header className="bg-gradient-to-br from-[#6a8e23] to-[#4c6619] dark:from-[#4c6619] dark:to-[#2d3d0f] text-white pt-20 pb-28 px-6 relative overflow-hidden transition-colors duration-300">
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        <div className="space-y-6">
          <span className="bg-yellow-400 text-yellow-900 dark:bg-yellow-500 dark:text-zinc-950 px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-sm">
            Viaja seguro, viaja premium
          </span>

          <h1 className="text-5xl lg:text-7xl font-black tracking-tight leading-tight text-white">
            El confort que <br />
            <span className="text-yellow-300">tú mereces.</span>
          </h1>

          <p className="text-green-50 text-lg max-w-md leading-relaxed font-medium">
            Conectamos Cusco y Lima con una experiencia moderna, segura y
            cómoda. Revisa las salidas disponibles y elige tu asiento al
            instante.
          </p>

          <div className="pt-4 flex flex-wrap gap-4">
            <a
              href="#salidas"
              className="inline-block bg-[#ff5a00] text-white px-8 py-4 rounded-2xl font-black text-sm hover:bg-[#e04f00] transition shadow-xl transform hover:-translate-y-1 text-center cursor-pointer"
            >
              VER SALIDAS
            </a>

            <a
              href="#promociones"
              className="inline-block bg-white/20 backdrop-blur text-white px-8 py-4 rounded-2xl font-bold text-sm hover:bg-white/30 transition border border-white/30 text-center cursor-pointer"
            >
              Ver Cupones
            </a>
          </div>
        </div>

        <div className="hidden lg:flex justify-end">
          <div className="border-8 border-white/10 rounded-3xl overflow-hidden shadow-2xl max-w-lg w-full transform rotate-2 hover:rotate-0 transition duration-500">
            <img
              src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800"
              alt="Bus Tegridad en ruta"
              className="w-full h-80 object-cover hover:scale-105 transition duration-700"
            />
          </div>
        </div>
      </div>
    </header>
  );
}