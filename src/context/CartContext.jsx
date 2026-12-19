import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [dollarRate, setDollarRate] = useState(0);
  const [loadingRate, setLoadingRate] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchRate = async () => {
      try {
        const res = await fetch('https://ve.dolarapi.com/v1/dolares/oficial');
        const data = await res.json();
        const rate = Number(data?.promedio ?? data?.venta ?? 0);
        if (!cancelled && rate > 0) {
          setDollarRate(rate);
        }
      } catch {
        // Si falla la red, dollarRate queda en 0 y la UI no revienta
      } finally {
        if (!cancelled) setLoadingRate(false);
      }
    };

    fetchRate();
    return () => {
      cancelled = true;
    };
  }, []);

  const addToCart = (item) => {
    const key =
      item.cartItemId ||
      `${item.id}-${item.sizeId || 'medium'}-${item.orderMode || 'whole'}`;
    setCart((prev) => {
      const existing = prev.find((p) => (p.cartItemId || p.id) === key);
      if (existing) {
        return prev.map((p) =>
          (p.cartItemId || p.id) === key
            ? { ...p, quantity: p.quantity + (item.quantity || 1) }
            : p
        );
      }
      return [...prev, { ...item, cartItemId: key, quantity: item.quantity || 1 }];
    });
    toast.success(
      item.orderMode === 'portion'
        ? `Porción reservada: ${item.name}`
        : `Agregado al carrito: ${item.name}`
    );
  };

  const updateQuantity = (cartItemId, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (cartItemId) => {
    setCart((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const clearCart = () => setCart([]);

  const totalUSD = useMemo(
    () => cart.reduce((sum, item) => sum + Number(item.price || 0) * item.quantity, 0),
    [cart]
  );

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const hasPortionReservation = useMemo(
    () => cart.some((item) => item.orderMode === 'portion' || item.isReservationOnly),
    [cart]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalUSD,
        totalItems,
        hasPortionReservation,
        dollarRate,
        loadingRate,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);