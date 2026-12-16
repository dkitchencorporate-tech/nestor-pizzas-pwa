// QR de la app: siempre disponible para descargar o imprimir desde el panel.
// Los archivos viven en /public/qr y apuntan a https://nestorpizzas.es
// (con utm_source=qr para medir las visitas que llegan desde el cartel).
const ARCHIVOS = [
  {
    titulo: 'Cartel para imprimir (A5)',
    detalle: 'Listo para el mostrador, la puerta o las cajas de reparto.',
    href: '/qr/nestorpizzas-cartel-qr.png',
    nombre: 'NestorPizzas-cartel-QR.png'
  },
  {
    titulo: 'QR en alta calidad (PNG)',
    detalle: 'Para redes sociales, flyers o pegatinas.',
    href: '/qr/nestorpizzas-qr.png',
    nombre: 'NestorPizzas-QR.png'
  },
  {
    titulo: 'QR vectorial (SVG)',
    detalle: 'Para la imprenta: se amplía sin perder calidad.',
    href: '/qr/nestorpizzas-qr.svg',
    nombre: 'NestorPizzas-QR.svg'
  }
];

export default function AdminQR() {
  const imprimir = () => {
    const w = window.open('/qr/nestorpizzas-cartel-qr.png', '_blank');
    if (w) w.addEventListener('load', () => w.print());
  };

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="font-display font-black text-2xl sm:text-3xl text-white uppercase tracking-wide">QR de la app</h2>
        <p className="text-zinc-400 text-sm mt-1">
          Tus clientes lo escanean y entran directos a pedir en <b className="text-green-400">nestorpizzas.es</b>. Descárgalo cuando quieras.
        </p>
      </div>

      <div className="grid md:grid-cols-[minmax(0,320px)_1fr] gap-6 items-start">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-4">
          <img src="/qr/nestorpizzas-cartel-qr-mini.jpg" alt="Cartel con el QR de Néstor Pizzas" className="w-full rounded-2xl" />
          <button
            onClick={imprimir}
            className="mt-4 w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 rounded-xl uppercase tracking-wider text-xs transition-all"
          >
            Imprimir cartel
          </button>
        </div>

        <div className="space-y-3">
          {ARCHIVOS.map(a => (
            <div key={a.href} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 flex items-center justify-between gap-4">
              <div>
                <span className="font-bold text-white text-sm block">{a.titulo}</span>
                <span className="text-xs text-zinc-400">{a.detalle}</span>
              </div>
              <a
                href={a.href}
                download={a.nombre}
                className="shrink-0 bg-green-600 hover:bg-green-500 text-white font-bold px-4 py-2.5 rounded-xl uppercase tracking-wider text-xs transition-all"
              >
                Descargar
              </a>
            </div>
          ))}
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-100 leading-relaxed">
            <b className="block text-amber-300 mb-1">Dónde ponerlo para que traiga pedidos</b>
            En el mostrador y en la puerta, pegado en cada caja de reparto, en los flyers y en tus estados de WhatsApp e Instagram. Cada cliente que pide por la app vuelve a pedir más fácil la próxima vez.
          </div>
        </div>
      </div>
    </div>
  );
}
