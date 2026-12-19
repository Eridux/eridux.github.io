import { useState } from 'react';
import { X, LogOut, Trash2, Lock } from 'lucide-react';
import {
  useOrders,
  PAYMENT_STATUS_LABELS,
  DELIVERY_STATUS_LABELS,
} from '../context/OrdersContext';

export const AdminOrdersModal = () => {
  const {
    orders,
    user,
    loadingOrders,
    loginAdmin,
    logoutAdmin,
    updatePaymentStatus,
    updateDeliveryStatus,
    deleteOrder,
    isAdminOpen,
    setIsAdminOpen,
  } = useOrders();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isAdminOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await loginAdmin(email, password);
      setPassword('');
    } catch {
      setError('Correo o contraseña incorrectos.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-rose-600" />
            <h2 className="text-lg font-bold text-neutral-900">Panel de dueño</h2>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={logoutAdmin}
                className="flex items-center gap-1 rounded-xl bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-200"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsAdminOpen(false)}
              className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!user ? (
            <form onSubmit={handleLogin} className="mx-auto max-w-sm space-y-3 py-6">
              <input
                type="email"
                required
                placeholder="Correo de administrador"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-rose-500"
              />
              <input
                type="password"
                required
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-rose-500"
              />
              {error && <p className="text-xs text-red-600">{error}</p>}
              <button
                type="submit"
                className="w-full rounded-xl bg-rose-600 py-2.5 text-sm font-bold text-white hover:bg-rose-700"
              >
                Iniciar sesión
              </button>
            </form>
          ) : loadingOrders ? (
            <p className="py-12 text-center text-sm text-neutral-500">Cargando pedidos...</p>
          ) : orders.length === 0 ? (
            <p className="py-12 text-center text-sm text-neutral-500">No hay pedidos aún.</p>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono text-neutral-500">#{order.code}</div>
                      <div className="text-sm font-bold text-neutral-900">
                        {order.customerName}
                      </div>
                      <div className="text-xs font-semibold text-rose-700">
                        Total: ${Number(order.totalUSD || 0).toFixed(2)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteOrder(order.id)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <select
                      value={order.paymentStatus}
                      onChange={(e) => updatePaymentStatus(order.id, e.target.value)}
                      className="rounded-xl border border-neutral-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {Object.entries(PAYMENT_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                    <select
                      value={order.deliveryStatus}
                      onChange={(e) => updateDeliveryStatus(order.id, e.target.value)}
                      className="rounded-xl border border-neutral-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {Object.entries(DELIVERY_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};