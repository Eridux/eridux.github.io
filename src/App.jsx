import { useState } from 'react';
import { ShoppingBag, Search, Lock } from 'lucide-react';
import { useCart } from './context/CartContext';
import { useOrders } from './context/OrdersContext';
import { CakeDetailModal } from "./components/CakeDetailModal";
import { CartDrawer } from './components/CartDrawer';
import { OrderTrackingModal } from './components/OrderTrackingModal';
import { AdminOrdersModal } from './components/AdminOrdersModal';

export default function App() {
  const { addToCart, totalItems, setIsCartOpen } = useCart();
  const { setIsTrackingOpen, setIsAdminOpen } = useOrders();
  const [selectedCake, setSelectedCake] = useState(null);
  const dollarRate = 50; // Reemplaza con tu hook/fetch de tasa BCV

  // ... tus cards de tortas deben llamar onClick={() => setSelectedCake(cake)}

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="sticky top-0 z-30 flex items-center justify-between bg-white/90 px-4 py-3 shadow-xs backdrop-blur-xs">
        <h1 className="text-lg font-extrabold text-rose-700">Tortas Dalia</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsTrackingOpen(true)}
            className="rounded-xl border border-neutral-200 p-2 text-neutral-700 hover:bg-neutral-100"
            title="Rastrear pedido"
          >
            <Search className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsAdminOpen(true)}
            className="rounded-xl border border-neutral-200 p-2 text-neutral-700 hover:bg-neutral-100"
            title="Panel de dueño"
          >
            <Lock className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white"
          >
            <ShoppingBag className="h-4 w-4" />
            {totalItems > 0 && <span>{totalItems}</span>}
          </button>
        </div>
      </header>

      {/* Aquí va tu catálogo de tortas */}

      <CakeDetailModal
        cake={selectedCake}
        dollarRate={dollarRate}
        onClose={() => setSelectedCake(null)}
        onAddToCart={addToCart}
      />
      <CartDrawer dollarRate={dollarRate} />
      <OrderTrackingModal />
      <AdminOrdersModal />
    </div>
  );
}