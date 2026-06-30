import React from "react";

export default function WhatsAppFloat() {
  const phoneNumber = "51927484492";

  const message =
    "Hola, necesito información sobre los viajes y pasajes de TEGRIDAD.";

  const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
    message
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Contactar por WhatsApp"
      className="fixed bottom-6 right-6 z-[9999] group"
    >
      <div className="relative">
        <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-30"></span>

        <div className="relative w-16 h-16 rounded-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center shadow-2xl shadow-green-900/30 transition-all duration-300 group-hover:scale-110 border-4 border-white dark:border-zinc-900">
          <span className="text-3xl">💬</span>
        </div>

        <div className="absolute right-20 top-1/2 -translate-y-1/2 bg-white dark:bg-zinc-900 text-gray-800 dark:text-white px-4 py-3 rounded-2xl shadow-xl border border-gray-100 dark:border-zinc-800 opacity-0 pointer-events-none group-hover:opacity-100 transition-all duration-300 w-52 hidden sm:block">
          <p className="text-xs font-black uppercase tracking-widest text-green-600 dark:text-green-400">
            WhatsApp
          </p>

          <p className="text-sm font-bold mt-1">
            ¿Necesitas ayuda? Escríbenos.
          </p>
        </div>
      </div>
    </a>
  );
}