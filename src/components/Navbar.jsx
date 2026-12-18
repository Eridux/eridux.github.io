import { ShoppingBag, RefreshCw } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const Navbar = () => {
  const { totalItems, setIsCartOpen, dollarRate, loadingRate } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-dalia-cream/95 backdrop-blur border-b border-dalia-petal/30 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-dalia-wine tracking-wide">
            Tortas Dalia
          </h1>
          <p className="text-xs text-dalia-dark/70 flex items-center gap-1">
            Tasa BCV: {loadingRate ? <RefreshCw className="w-3 h-3 animate-spin" /> : `Bs. ${dollarRate.toFixed(2)}`}
          </p>
        </div>

        <button
          onClick={() => setIsCartOpen(true)}
          className="relative flex items-center gap-2 bg-dalia-wine hover:bg-dalia-berry text-white px-4 py-2 rounded-full transition shadow-md"
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="hidden sm:inline font-medium">Carrito</span>
          {totalItems > 0 && (
            <span className="absolute -top-2 -right-2 bg-dalia-gold text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow">
              {totalItems}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};