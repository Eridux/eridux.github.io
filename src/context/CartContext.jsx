import { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { fetchDollarRate } from '../util/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [dollarRate, setDollarRate] = useState(40.0);
  const [loadingRate, setLoadingRate] = useState(true);

  useEffect(() => {
    const loadRate = async () => {
      const rate = await fetchDollarRate();
      setDollarRate(rate);
      setLoadingRate(false);
    };
    loadRate();
  }, []);

  const addToCart = (cake) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === cake.id);
      if (existing) {
        toast.success(`Se añadió otra "${cake.name}" al carrito`);
        return prev.map((item) =>
          item.id === cake.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      toast.success(`"${cake.name}" agregada al carrito`);
      return [...prev, { ...cake, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
    toast.info('Producto eliminado del carrito');
  };

  const updateQuantity = (id, amount) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + amount } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalUSD = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        isCartOpen,
        setIsCartOpen,
        dollarRate,
        loadingRate,
        addToCart,
        removeFromCart,
        updateQuantity,
        totalUSD,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);