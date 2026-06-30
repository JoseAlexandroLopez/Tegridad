import React from "react";

export default function MapSection() {
  return (
    <div className="lg:col-span-7 relative">
      <div className="bg-gray-100 dark:bg-zinc-800 rounded-[2rem] overflow-hidden border-[6px] border-white dark:border-zinc-800 shadow-xl h-[600px] relative">
        <div className="absolute top-6 left-6 bg-white/95 dark:bg-zinc-900/90 backdrop-blur-sm px-4 py-3 rounded-xl shadow-lg z-10 flex items-center gap-3 border border-gray-100 dark:border-zinc-700">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
          </span>

          <div>
            <span className="text-sm font-black text-gray-800 dark:text-zinc-100 block leading-none">
              Ruta Activa
            </span>

            <span className="text-[10px] text-gray-500 dark:text-zinc-400 font-bold uppercase tracking-wider">
              Monitoreo Satelital GPS
            </span>
          </div>
        </div>

        <iframe
          src="https://www.google.com/maps/embed?pb=!1m28!1m12!1m3!1d15665484.58287515!2d-80.17066061327178!3d-12.78018302196657!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m13!3e0!4m5!1s0x916dd5d826598431%3A0x2aa996cc2318315d!2sCusco!3m2!1d-13.5226402!2d-71.9673369!4m5!1s0x9105c5f619ee3ec7%3A0x14206cb9cc452e4a!2sLima!3m2!1d-12.046374!2d-77.0427934!5e0!3m2!1ses!2spe!4v1717900000000!5m2!1ses!2spe"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Ruta de Cusco a Lima"
          className="grayscale-[20%] contrast-125 dark:invert dark:grayscale-[50%] dark:hue-rotate-180 transition-all duration-300"
        ></iframe>
      </div>
    </div>
  );
}