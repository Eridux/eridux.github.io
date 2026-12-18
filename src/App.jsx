import { Toaster } from 'sonner';
import { CartProvider } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { Home } from './pages/Home';

export default function App() {
  return (
    <CartProvider>
      <div className="min-h-screen flex flex-col">
        <Toaster position="bottom-right" richColors />
        <Navbar />
        <Home />
        <CartDrawer />

        <footer className="mt-auto py-6 text-center text-sm text-dalia-dark/60 border-t border-dalia-blush">
          © {new Date().getFullYear()} Tortas Dalia. Todos los derechos reservados.
        </footer>
      </div>
    </CartProvider>
  );
}