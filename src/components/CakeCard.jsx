import { ShoppingCart, Eye } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CakeCard = ({ cake, onViewDetails }) => {
  const { addToCart, dollarRate } = useCart();
  const priceBs = (cake.price * dollarRate).toFixed(2);

  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition border border-dalia-blush flex flex-col">
      <div className="relative h-52 overflow-hidden bg-dalia-blush">
        <img
          src={cake.image}
          alt={cake.name}
          className="w-full h-full object-cover hover:scale-105 transition duration-500"
        />
        <span className="absolute top-3 left-3 bg-dalia-wine/90 text-white text-xs px-3 py-1 rounded-full">
          {cake.category}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-serif font-bold text-dalia-wine mb-1">
            {cake.name}
          </h3>
          <p className="text-sm text-dalia-dark/70 mb-4">
            {cake.shortDesc}
          </p>
        </div>

        <div>
          <div className="flex items-baseline justify-between mb-4">
            <span className="text-2xl font-bold text-dalia-dark">
              ${cake.price.toFixed(2)}
            </span>
            <span className="text-xs font-medium text-dalia-wine bg-dalia-blush px-2 py-1 rounded">
              Bs. {priceBs}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onViewDetails(cake)}
              className="flex items-center justify-center gap-1 border border-dalia-wine text-dalia-wine hover:bg-dalia-blush text-sm font-medium py-2 rounded-xl transition"
            >
              <Eye className="w-4 h-4" /> Detalles
            </button>
            <button
              onClick={() => addToCart(cake)}
              className="flex items-center justify-center gap-1 bg-dalia-wine hover:bg-dalia-berry text-white text-sm font-medium py-2 rounded-xl transition"
            >
              <ShoppingCart className="w-4 h-4" /> Agregar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};