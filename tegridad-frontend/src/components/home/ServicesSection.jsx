import React from "react";

const SERVICES = [
  {
    title: "Asientos 160° Premium",
    description:
      "Máximo confort con diseño ergonómico para un descanso profundo durante el viaje.",
    image:
      "https://cms.movilbus.pe/storage/01JQ4K9Z8Z445KGC34ZEMQ0JJC.png",
    alt: "Asientos premium",
  },
  {
    title: "Wi-Fi y Streaming",
    description:
      "Conexión a bordo y entretenimiento para que el trayecto sea más cómodo.",
    image:
      "https://static.mercadonegro.pe/wp-content/uploads/2018/03/22195139/wifi-on-board-autobus-1024x852.jpg",
    alt: "Entretenimiento a bordo",
  },
  {
    title: "Catering Exclusivo",
    description:
      "Atención a bordo con snacks y bebidas en nuestros principales trayectos.",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&q=80&w=400",
    alt: "Catering de viaje",
  },
];

export default function ServicesSection() {
  return (
    <section
      id="servicios"
      className="py-24 px-6 max-w-7xl mx-auto text-center border-t border-gray-100 dark:border-zinc-800 scroll-mt-24"
    >
      <h2 className="text-3xl font-black text-gray-800 dark:text-white">
        La Experiencia Tegridad
      </h2>

      <p className="text-gray-500 dark:text-zinc-400 mt-2 font-medium">
        Diseñado para que tu viaje sea parte de la experiencia.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
        {SERVICES.map((service) => (
          <div
            key={service.title}
            className="bg-white dark:bg-zinc-900 rounded-3xl p-6 shadow-sm hover:shadow-xl transition duration-300 border border-gray-100 dark:border-zinc-800"
          >
            <div className="h-48 bg-gray-100 dark:bg-zinc-800 rounded-2xl overflow-hidden mb-6">
              <img
                src={service.image}
                alt={service.alt}
                className="w-full h-full object-cover"
              />
            </div>

            <h3 className="text-xl font-black text-[#6a8e23] dark:text-[#84b32b]">
              {service.title}
            </h3>

            <p className="text-sm text-gray-500 dark:text-zinc-400 mt-2">
              {service.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}