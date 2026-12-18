// Mi cuota (18/12/2026, decisión de Alex): la cuota mensual de la app, cobrada por DKitchen con Stripe.
// Todo desde este panel, sin enlaces: «Activar mi cuota» abre el pago (mes en curso + tarjeta o SEPA
// domiciliada para el día 1), y el estado real (próximo cobro, cuotas pendientes, días de retraso) lo da
// el servicio de DKitchen, que comprueba que quien pregunta es administrador de esta app.
// No usa ninguna función de este proyecto (ya tiene las 12 de su plan).
import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

export const MI_CUOTA_ACTIVA = true;
export const miCuotaVisible = () =>
  MI_CUOTA_ACTIVA || (typeof window !== 'undefined' && !window.location.hostname.endsWith('nestorpizzas.es'));

const API = 'https://dkitchencorporate.es/api/cuota-nestor';

export interface EstadoCuota {
  alta: boolean;
  estado?: string;
  importe: number;
  proximoCobro?: number | null;
  pendientes?: { importe: number; desde: number; url: string | null }[];
  diasRetraso?: number;
}

const euros = (c: number) => (c / 100).toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
const fecha = (s: number) => new Date(s * 1000).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

async function llamar(metodo: 'GET' | 'POST', cuerpo?: unknown) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Tu sesión ha caducado. Vuelve a entrar en el panel.');
  const r = await fetch(API, {
    method: metodo,
    headers: { Authorization: `Bearer ${token}`, ...(cuerpo ? { 'Content-Type': 'application/json' } : {}) },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || 'No se pudo conectar con el servicio de la cuota.');
  return j;
}

/** Estado de la cuota, compartido por el aviso de arriba y la sección «Mi cuota». */
export function useEstadoCuota() {
  const [estado, setEstado] = useState<EstadoCuota | null>(null);
  const [error, setError] = useState('');
  const cargar = useCallback(() => {
    llamar('GET').then((j) => { setEstado(j); setError(''); }).catch((e) => setError(e.message));
  }, []);
  useEffect(() => {
    if (!miCuotaVisible()) return;
    cargar();
    const t = setInterval(cargar, 30 * 60 * 1000);
    return () => clearInterval(t);
  }, [cargar]);
  return { estado, error, cargar };
}

async function irA(accion: 'activar' | 'portal', setOcupado: (v: boolean) => void, setError: (v: string) => void) {
  setOcupado(true); setError('');
  try { const j = await llamar('POST', { accion }); window.location.href = j.url; }
  catch (e) { setError((e as Error).message); setOcupado(false); }
}

/** Días que faltan (en hora local) hasta una fecha de cobro. */
const diasHasta = (s: number) => {
  const dia = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return Math.round((dia(new Date(s * 1000)) - dia(new Date())) / 86400000);
};

/** Aviso fijo arriba del panel: cuota sin activar, cobro mañana o cuotas pendientes con días de retraso. */
export function AvisoCuota({ estado, onVer }: { estado: EstadoCuota | null; onVer: () => void }) {
  if (!estado || !miCuotaVisible()) return null;
  const pend = estado.pendientes ?? [];
  let texto = '';
  let rojo = false;
  if (pend.length) {
    const total = pend.reduce((a, p) => a + p.importe, 0);
    const dias = estado.diasRetraso ?? 0;
    texto = `Tienes ${pend.length === 1 ? 'una cuota pendiente' : `${pend.length} cuotas pendientes`} (${euros(total)}) · ${dias} ${dias === 1 ? 'día' : 'días'} de retraso. El cobro se reintenta solo; puedes pagarla ahora o cambiar la tarjeta.`;
    rojo = true;
  } else if (!estado.alta) {
    texto = 'Activa tu cuota mensual de la app para dejarla domiciliada.';
  } else if (estado.proximoCobro && diasHasta(estado.proximoCobro) === 1) {
    texto = `Mañana se cobra tu cuota de ${euros(estado.importe)}. Revisa que tu tarjeta o tu cuenta tenga saldo.`;
  } else return null;
  const c = rojo ? 'bg-red-500/15 border-red-500/40 text-red-100' : 'bg-amber-500/10 border-amber-500/30 text-amber-100';
  return (
    <div className={`mx-4 mt-3 rounded-2xl border px-4 py-3 text-sm flex flex-col sm:flex-row sm:items-center gap-3 justify-between print:hidden ${c}`}>
      <span className="leading-relaxed">{texto}</span>
      <button onClick={onVer} className="shrink-0 bg-white/10 hover:bg-white/20 border border-white/20 rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-wider">Ver mi cuota</button>
    </div>
  );
}

export default function AdminMiCuota({ estado, error, cargar }: ReturnType<typeof useEstadoCuota>) {
  const [ocupado, setOcupado] = useState(false);
  const [err, setErr] = useState('');
  const vuelta = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('cuota') : null;
  const pend = estado?.pendientes ?? [];

  const filas: [string, string][] = [
    ['Cuota', '69 € al mes, IVA incluido'],
    ['Desglose', '57,02 € + 11,98 € de IVA (21 %)'],
    ['Cuándo se cobra', 'El día 1 de cada mes, de forma automática'],
    ['Estado', !estado ? '…' : !estado.alta ? 'Sin activar' : pend.length ? `${pend.length} pendiente${pend.length > 1 ? 's' : ''} · ${estado.diasRetraso ?? 0} días de retraso` : 'Al día'],
    ['Próximo cobro', estado?.proximoCobro ? fecha(estado.proximoCobro) : '—'],
    ['Factura', 'Te llega por correo en cada cobro'],
  ];

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <div className="mb-6">
        <h2 className="font-display font-black text-2xl sm:text-3xl text-white uppercase tracking-wide">Mi cuota</h2>
        <p className="text-zinc-400 text-sm mt-1">
          La cuota de tu app de pedidos: la app, su publicación, la base de datos, la pasarela de pago, el soporte y los arreglos. Es <b className="text-green-400">vitalicia</b>: no sube nunca.
        </p>
      </div>

      {vuelta === 'ok' && <div className="mb-4 rounded-2xl border border-green-500/40 bg-green-500/10 text-green-200 text-sm px-4 py-3">Pago recibido. Tu cuota queda domiciliada: se cobrará sola el día 1 de cada mes y te llegará la factura por correo.</div>}
      {(error || err) && <div className="mb-4 rounded-2xl border border-red-500/40 bg-red-500/10 text-red-200 text-sm px-4 py-3">{err || error} <button onClick={cargar} className="underline ml-2">Reintentar</button></div>}

      <div className="grid md:grid-cols-[1fr_minmax(0,340px)] gap-6 items-start">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 space-y-3">
          {filas.map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 border-b border-zinc-800 last:border-0 pb-3 last:pb-0">
              <span className="text-xs text-zinc-400 uppercase tracking-wider font-bold">{k}</span>
              <span className={`text-sm font-bold text-right ${k === 'Estado' && pend.length ? 'text-red-400' : 'text-white'}`}>{v}</span>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          {estado && !estado.alta && (
            <div className="bg-zinc-900 border border-green-500/40 rounded-2xl p-4">
              <span className="font-bold text-white text-sm block">Activar mi cuota</span>
              <span className="text-xs text-zinc-400 block mt-1 leading-relaxed">
                Pagas hoy el mes en curso (69 €) con tu tarjeta o tu cuenta (SEPA), pones tus datos fiscales para la factura y desde ahí se cobra sola el día 1 de cada mes.
              </span>
              <button disabled={ocupado} onClick={() => irA('activar', setOcupado, setErr)}
                className="mt-3 w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold px-4 py-3 rounded-xl uppercase tracking-wider text-xs transition-all">
                {ocupado ? 'Abriendo el pago…' : 'Activar mi cuota'}
              </button>
            </div>
          )}
          {pend.map((p, i) => p.url && (
            <a key={i} href={p.url} target="_blank" rel="noopener noreferrer"
              className="block text-center bg-red-600 hover:bg-red-500 text-white font-bold px-4 py-3 rounded-xl uppercase tracking-wider text-xs transition-all">
              Pagar ahora la cuota pendiente ({euros(p.importe)})
            </a>
          ))}
          {estado?.alta && (
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
              <span className="font-bold text-white text-sm block">Facturas y forma de pago</span>
              <span className="text-xs text-zinc-400 block mt-1 leading-relaxed">Ves todos tus pagos, descargas cada factura y cambias la tarjeta o pasas a domiciliación SEPA.</span>
              <button disabled={ocupado} onClick={() => irA('portal', setOcupado, setErr)}
                className="mt-3 w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-bold px-4 py-3 rounded-xl uppercase tracking-wider text-xs transition-all">
                Ver mis pagos y facturas
              </button>
            </div>
          )}
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-xs text-amber-100 leading-relaxed">
            <b className="block text-amber-300 mb-1">Si un cobro no se completa</b>
            Se reintenta solo en los días siguientes y verás un aviso arriba del panel con los días de retraso, que desaparece en cuanto se paga. Un día antes de cada cobro también te avisamos aquí.
          </div>
        </div>
      </div>
    </div>
  );
}
