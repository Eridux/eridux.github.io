import { useState } from 'react';
import { X, Trash2, Plus, Minus, MessageCircle, Mail } from 'lucide-react';
import { useCart } from '../context/CartContext';
import {
  BUSINESS_PHONES,
  BUSINESS_EMAILS,
  getWhatsAppLink,
  getMailtoLink,
} from '../util/contact';

export const CartDrawer = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    totalUSD,
    dollarRate,
  } = useCart();

  const [selectedPhone, setSelectedPhone] = useState(BUSINESS_PHONES[0].number);
  const [selectedEmail, setSelectedEmail] = useState(BUSINESS_EMAILS[0].address);

  if (!isCartOpen) return null;

  const totalBs = (totalUSD * dollarRate).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="p-5 border-b border-dalia-blush flex items-center justify-between bg-dalia-cream">
          <h2 className="text-xl font-serif font-bold text-dalia-wine">Tu Pedido</h2>
          <button
            onClick={() => setIsCartOpen(false)}
            className="text-dalia-wine hover:bg-dalia-blush p-2 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Lista de productos */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center text-dalia-dark/60 py-16">
              Tu carrito está vacío. ¡Agrega una deliciosa torta!
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 p-3 rounded-xl border border-dalia-blush bg-dalia-cream/40"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-16 h-16 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-dalia-wine">{item.name}</h4>
                  <p className="text-xs text-dalia-dark/70 mb-2">
                    ${item.price.toFixed(2)} c/u
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 bg-white border border-dalia-blush rounded-lg px-2 py-1">
                      <button onClick={() => updateQuantity(item.id, -1)}>
                        <Minus className="w-3 h-3 text-dalia-wine" />
                      </button>
                      <span className="text-xs font-bold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, 1)}>
                        <Plus className="w-3 h-3 text-dalia-wine" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-500 hover:text-red-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Checkout */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-dalia-blush bg-dalia-cream space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-lg font-bold text-dalia-dark">
                <span>Total USD:</span>
                <span>${totalUSD.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-dalia-wine font-medium">
                <span>Total Bs (Tasa {dollarRate.toFixed(2)}):</span>
                <span>Bs. {totalBs}</span>
              </div>
            </div>

            {/* WhatsApp */}
            <div className="space-y-2">
              {BUSINESS_PHONES.length > 1 && (
                <select
                  value={selectedPhone}
                  onChange={(e) => setSelectedPhone(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-dalia-petal/50 bg-white text-dalia-dark focus:outline-none focus:ring-2 focus:ring-dalia-wine"
                >
                  {BUSINESS_PHONES.map((phone) => (
                    <option key={phone.id} value={phone.number}>
                      {phone.label} (+{phone.number})
                    </option>
                  ))}
                </select>
              )}
              <a
                href={getWhatsAppLink(cart, totalUSD, dollarRate, selectedPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-3 rounded-xl transition shadow"
              >
                <MessageCircle className="w-5 h-5" /> Pedir por WhatsApp
              </a>
            </div>

            {/* Correo */}
            <div className="space-y-2">
              {BUSINESS_EMAILS.length > 1 && (
                <select
                  value={selectedEmail}
                  onChange={(e) => setSelectedEmail(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-dalia-petal/50 bg-white text-dalia-dark focus:outline-none focus:ring-2 focus:ring-dalia-wine"
                >
                  {BUSINESS_EMAILS.map((mail) => (
                    <option key={mail.id} value={mail.address}>
                      {mail.label} ({mail.address})
                    </option>
                  ))}
                </select>
              )}
              <a
                href={getMailtoLink(cart, totalUSD, dollarRate, selectedEmail)}
                className="flex items-center justify-center gap-2 bg-dalia-wine hover:bg-dalia-berry text-white font-medium py-3 rounded-xl transition shadow"
              >
                <Mail className="w-5 h-5" /> Pedir por Correo
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};