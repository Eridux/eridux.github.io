import { useState } from 'react';
import { X, LogOut, Trash2, Lock, RefreshCw } from 'lucide-react';
import { useOrders } from '../context/OrdersContext';

const PAYMENT_STATUSES = [
  { value: 'reservado', label: 'Reservado' },
  { value: 'abonado', label: 'Abonado' },
  { value: 'pagado', label: 'Pagado' },
  { value: 'fiado', label: 'Fiado' },
];

const DELIVERY_STATUSES = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_camino', label: 'En camino' },
  { value: 'entregado', label: 'Entregado' },
];

export default function OwnerPanelModal({ isOpen, onClose }) {
  const {
    orders,
    loadingOrders,
    ownerUser,
    loginOwner,
    logoutOwner,
    updateOrder,
    deleteOrder,
  } = useOrders();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setSubmitting(true);
    try {
      await loginOwner(email, password);
      setPassword('');
    } catch {
      setAuthError('Correo o contraseña incorrectos.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (orderId, field, value) => {
    await updateOrder(orderId, { [field]: value });
  };

  const handleDelete = async (orderId) => {
    if (!window.confirm('¿Eliminar este pedido definitivamente?')) return;
    await deleteOrder(orderId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-rose-600" />
            <h2 className="text-lg font-bold text-neutral-900">
              Panel de Dueño — Tortas Dalia
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {ownerUser && (
              <button
                type="button"
                onClick={logoutOwner}
                className="flex items-center gap-1.5 rounded-xl bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Cuerpo */}
        <div className="flex-1 overflow-y-auto p-5">
          {!ownerUser ? (
            <form onSubmit={handleLogin} className="mx-auto max-w-sm space-y-4 py-6">
              <p className="text-center text-sm text-neutral-600">
                Inicia sesión con tu cuenta de administrador para gestionar los pedidos.
              </p>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-rose-500"
                  placeholder="tu-correo@gmail.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-neutral-700">
                  Contraseña
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-rose-500"
                  placeholder="••••••••"
                />
              </div>
              {authError && (
                <p className="text-center text-xs font-medium text-red-600">{authError}</p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
              >
                {submitting ? 'Entrando...' : 'Entrar al panel'}
              </button>
            </form>
          ) : loadingOrders ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-neutral-500">
              <RefreshCw className="h-4 w-4 animate-spin" />
              Cargando pedidos...
            </div>
          ) : orders.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-500">
              Todavía no hay pedidos registrados.
            </p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-neutral-500">
                        #{order.id.slice(0, 8)}
                      </span>
                      <h3 className="text-sm font-bold text-neutral-900">
                        {order.customerName || 'Cliente sin nombre'}
                      </h3>
                      {order.totalUsd != null && (
                        <p className="text-xs font-semibold text-rose-700">
                          Total: ${Number(order.totalUsd).toFixed(2)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(order.id)}
                      title="Eliminar pedido"
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-neutral-600">
                      Estado de pago
                      <select
                        value={order.paymentStatus || 'reservado'}
                        onChange={(e) =>
                          handleUpdate(order.id, 'paymentStatus', e.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none focus:border-rose-500"
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-xs font-semibold text-neutral-600">
                      Estado de entrega
                      <select
                        value={order.deliveryStatus || 'pendiente'}
                        onChange={(e) =>
                          handleUpdate(order.id, 'deliveryStatus', e.target.value)
                        }
                        className="mt-1 w-full rounded-xl border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-800 outline-none focus:border-rose-500"
                      >
                        {DELIVERY_STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>
                            {s.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}