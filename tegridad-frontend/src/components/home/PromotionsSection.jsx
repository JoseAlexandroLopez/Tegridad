import React from "react";

export default function PromotionsSection({
  promotions,
  user,
  activeCoupon,
  onApplyCoupon,
  onLogin,
}) {
  return (
    <section
      id="promociones"
      className="py-24 px-6 max-w-7xl mx-auto mt-6 scroll-mt-24"
    >
      <div className="flex flex-col md:flex-row justify-between items-center mb-12">
        <div className="text-center md:text-left">
          <h2 className="text-3xl font-black text-gray-900 dark:text-white">
            🎁 Club de Beneficios y Promociones
          </h2>

          <p className="text-gray-500 dark:text-zinc-400 mt-2 font-medium">
            Los usuarios registrados acceden a cupones exclusivos para sus
            viajes.
          </p>
        </div>

        {activeCoupon && (
          <div className="mt-4 md:mt-0 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl px-4 py-2 flex items-center gap-2 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>

            <span className="text-xs font-bold text-green-700 dark:text-green-400">
              Cupón Activo: <strong className="underline">{activeCoupon}</strong>
            </span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {promotions.map((promo) => {
          const isSelected = activeCoupon === promo.code;

          return (
            <div
              key={promo.id}
              className={`bg-white dark:bg-zinc-900 rounded-3xl shadow-md border relative overflow-hidden flex flex-col justify-between transition-all ${
                isSelected
                  ? "border-green-500 dark:border-green-500 ring-4 ring-green-100 dark:ring-green-900/30"
                  : "border-gray-100 dark:border-zinc-800"
              }`}
            >
              <div className="p-6 bg-gradient-to-r from-gray-50 to-white dark:from-zinc-800 dark:to-zinc-900 border-b border-dashed border-gray-200 dark:border-zinc-700 relative">
                <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-gray-50 dark:bg-zinc-950 rounded-full border border-gray-100 dark:border-zinc-800"></div>

                <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-gray-50 dark:bg-zinc-950 rounded-full border border-gray-100 dark:border-zinc-800"></div>

                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-wider block">
                      CUPÓN
                    </span>

                    <h3 className="text-lg font-black text-gray-800 dark:text-zinc-100 mt-0.5">
                      {promo.title}
                    </h3>
                  </div>

                  <span className="bg-orange-50 dark:bg-orange-900/20 text-[#ff5a00] font-black text-xs px-3 py-1 rounded-lg border border-orange-100 dark:border-orange-900/30">
                    {promo.discount}
                  </span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
                <p className="text-sm text-gray-500 dark:text-zinc-400 leading-relaxed">
                  {promo.desc}
                </p>

                {user ? (
                  isSelected ? (
                    <button className="w-full bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-transparent dark:border-green-800 font-black text-xs py-3 rounded-xl cursor-default flex items-center justify-center gap-1.5 uppercase tracking-wider">
                      ✨ Cupón Activado
                    </button>
                  ) : (
                    <button
                      onClick={() => onApplyCoupon(promo.code)}
                      className="w-full bg-gray-900 dark:bg-zinc-800 hover:bg-black dark:hover:bg-zinc-700 text-white font-black text-xs py-3 rounded-xl transition shadow-md uppercase tracking-wider border border-transparent dark:border-zinc-600 cursor-pointer"
                    >
                      Activar Cupón
                    </button>
                  )
                ) : (
                  <div className="bg-gray-50 dark:bg-zinc-800/50 border border-gray-200/60 dark:border-zinc-700 rounded-xl p-3 flex items-center gap-3">
                    <span className="text-xl">🔒</span>

                    <div className="flex-1">
                      <span className="text-[11px] font-bold text-gray-400 dark:text-zinc-500 block leading-none">
                        Solo usuarios registrados
                      </span>

                      <button
                        onClick={onLogin}
                        className="text-[11px] font-black text-[#ff5a00] hover:underline mt-1 block"
                      >
                        Inicia sesión para usarlo ➔
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}