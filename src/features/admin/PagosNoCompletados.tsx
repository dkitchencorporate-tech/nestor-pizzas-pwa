import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';

// Pagos con tarjeta que el cliente empezó y no terminó en las últimas 12 horas
// (rechazo del banco, verificación sin confirmar o pago abandonado), sin los
// que ese mismo cliente ya pagó después. Sirve para llamarle y salvar el pedido.
interface Incompleto {
  id: string;
  createdAt: string;
  status: string;
  amount: number;
  clientName: string;
  clientPhone: string;
  items: string;
}

const MOTIVO: Record<string, string> = {
  failed: 'Pago rechazado',
  expired: 'Pago caducado',
  pending: 'Pago sin terminar'
};

export default function PagosNoCompletados() {
  const [lista, setLista] = useState<Incompleto[]>([]);
  const [abierto, setAbierto] = useState(false);

  const cargar = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) return;
      const r = await fetch('/api/sumup-verify-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ listIncomplete: true })
      });
      if (!r.ok) return;
      const data = await r.json();
      setLista(Array.isArray(data.incompletos) ? data.incompletos : []);
    } catch {
      /* sin conexión: se reintenta en la próxima vuelta */
    }
  };

  useEffect(() => {
    cargar();
    const t = setInterval(cargar, 60000);
    return () => clearInterval(t);
  }, []);

  if (lista.length === 0) return null;

  return (
    <div className="mx-3 sm:mx-6 mt-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 text-amber-100">
      <button onClick={() => setAbierto(!abierto)} className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="font-bold text-sm">
          Pagos no completados hoy: <span className="text-amber-300">{lista.length}</span>
          <span className="block text-xs font-normal text-amber-200/80">Clientes que intentaron pagar con tarjeta y no terminaron. Llámales para no perder el pedido.</span>
        </span>
        <span className="text-xs font-bold uppercase tracking-wider shrink-0">{abierto ? 'Ocultar' : 'Ver'}</span>
      </button>
      {abierto && (
        <div className="px-4 pb-4 space-y-2">
          {lista.map(p => (
            <div key={p.id} className="flex items-center justify-between gap-3 bg-black/30 rounded-xl px-3 py-2.5">
              <div className="min-w-0">
                <span className="text-sm font-bold text-white block truncate">
                  {p.clientName || 'Cliente'} · {Number(p.amount).toFixed(2).replace('.', ',')} €
                </span>
                <span className="text-xs text-amber-200/80 block truncate">
                  {new Date(p.createdAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} · {MOTIVO[p.status] || p.status} · {p.items}
                </span>
              </div>
              {p.clientPhone && (
                <a href={`tel:${p.clientPhone}`} className="shrink-0 bg-green-600 hover:bg-green-500 text-white text-xs font-bold px-3 py-2 rounded-lg uppercase tracking-wider">
                  Llamar
                </a>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
