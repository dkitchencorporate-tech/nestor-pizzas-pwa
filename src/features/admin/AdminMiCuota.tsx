// Mi cuota (17/12/2026): la cuota mensual de la app, cobrada por DKitchen con Stripe.
// No llama a ninguna función del servidor (el proyecto ya usa las 12 de su plan): el historial,
// las facturas y la forma de pago viven en el portal de cliente de Stripe, al que se entra con el correo.
// Oculta en producción hasta que DKitchen la active (MI_CUOTA_ACTIVA); en las vistas previas se ve siempre.
export const MI_CUOTA_ACTIVA = false;
export const miCuotaVisible = () =>
  MI_CUOTA_ACTIVA || (typeof window !== 'undefined' && !window.location.hostname.endsWith('nestorpizzas.es'));

const PORTAL = 'https://billing.stripe.com/p/login/aFafZgbyZ2o40uY8BO4ZG00';

const proximoCobro = () => {
  const hoy = new Date();
  const d = new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1);
  const primero = new Date(2027, 0, 1);
  return (d < primero ? primero : d).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
};

const FILAS = [
  ['Cuota', '69 € al mes, IVA incluido'],
  ['Desglose', '57,02 € + 11,98 € de IVA (21 %)'],
  ['Cuándo se cobra', 'El día 1 de cada mes, de forma automática'],
  ['Próximo cobro', ''],
  ['Factura', 'Te llega por correo en cada cobro'],
];

export default function AdminMiCuota() {
  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="font-display font-black text-2xl sm:text-3xl text-white uppercase tracking-wide">Mi cuota</h2>
        <p className="text-zinc-400 text-sm mt-1">
          La cuota de tu app de pedidos. Es <b className="text-green-400">vitalicia</b>: no sube nunca.
        </p>
      </div>

      <div className="grid md:grid-cols-[1fr_minmax(0,340px)] gap-6 items-start">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-3">
          {FILAS.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 border-b border-zinc-800 last:border-0 pb-3 last:pb-0">
              <span className="text-xs text-zinc-400 uppercase tracking-wider font-bold">{k}</span>
              <span className="text-sm text-white font-bold text-right">{v || proximoCobro()}</span>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
            <span className="font-bold text-white text-sm block">Facturas y forma de pago</span>
            <span className="text-xs text-zinc-400 block mt-1 leading-relaxed">
              Ves todos tus pagos, descargas cada factura y cambias la cuenta o la tarjeta. Entras con tu correo y te llega un código.
            </span>
            <a
              href={PORTAL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block text-center bg-green-600 hover:bg-green-500 text-white font-bold px-4 py-3 rounded-xl uppercase tracking-wider text-xs transition-all"
            >
              Ver mis pagos y facturas
            </a>
          </div>
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-100 leading-relaxed">
            <b className="block text-amber-300 mb-1">Si un cobro no se completa</b>
            Te llega un correo con el enlace para pagarlo, y el cobro se reintenta solo durante unos días. Si cambias de cuenta o de tarjeta, actualízala aquí antes del día 1.
          </div>
        </div>
      </div>
    </div>
  );
}
