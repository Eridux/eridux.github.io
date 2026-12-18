import { X, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CakeModal = ({ cake, onClose }) => {
  const { addToCart, dollarRate } = useCart();

  if (!cake) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-fade-in">
        <div className="relative h-56 bg-dalia-blush">
          <img
            src={cake.image}
            alt={cake.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-white/90 hover:bg-white text-dalia-wine p-2 rounded-full shadow"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <span className="text-xs font-semibold uppercase tracking-wider text-dalia-petal">
            {cake.category} • {cake.portions}
          </span>
          <h2 className="text-2xl font-serif font-bold text-dalia-wine mt-1 mb-3">
            {cake.name}
          </h2>
          <p className="text-dalia-dark/80 text-sm leading-relaxed mb-6">
            {cake.fullDesc}
          </p>

          <div className="flex items-center justify-between pt-4 border-t border-dalia-blush">
            <div>
              <p className="text-2xl font-bold text-dalia-dark">
                ${cake.price.toFixed(2)}
              </p>
              <p className="text-xs text-dalia-wine">
                Bs. {(cake.price * dollarRate).toFixed(2)}
              </p>
            </div>
            <button
              onClick={() => {
                addToCart(cake);
                onClose();
              }}
              className="flex items-center gap-2 bg-dalia-wine hover:bg-dalia-berry text-white px-6 py-3 rounded-xl font-medium transition shadow-md"
            >
              <ShoppingCart className="w-5 h-5" /> Agregar al carrito
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};