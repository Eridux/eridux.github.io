import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { db, auth } from '../util/firebase';

const OrdersContext = createContext(null);

export function OrdersProvider({ children }) {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ownerUser, setOwnerUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Escuchar sesión de Firebase Authentication (dueño)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setOwnerUser(user || null);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Sincronización en tiempo real con Firestore (colección "orders")
  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setOrders(list);
        setLoadingOrders(false);
      },
      (error) => {
        console.error('Error escuchando pedidos en Firestore:', error);
        setLoadingOrders(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Crear nuevo pedido desde el carrito
  const createOrder = useCallback(async (orderData) => {
    const payload = {
      ...orderData,
      paymentStatus: orderData.paymentStatus || 'reservado', // reservado | abonado | pagado | fiado
      deliveryStatus: orderData.deliveryStatus || 'pendiente', // pendiente | en_camino | entregado
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const docRef = await addDoc(collection(db, 'orders'), payload);
    return docRef.id;
  }, []);

  // Consultar un pedido puntual por su ID/código (para tracking del cliente)
  const getOrderById = useCallback(async (orderId) => {
    if (!orderId) return null;
    const snap = await getDoc(doc(db, 'orders', orderId.trim()));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  }, []);

  // Actualizar estado o datos de un pedido (solo dueño autenticado)
  const updateOrder = useCallback(async (orderId, updates) => {
    const ref = doc(db, 'orders', orderId);
    await updateDoc(ref, {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  }, []);

  // Eliminar un pedido (solo dueño autenticado)
  const deleteOrder = useCallback(async (orderId) => {
    await deleteDoc(doc(db, 'orders', orderId));
  }, []);

  // Login / Logout del dueño
  const loginOwner = useCallback(async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  }, []);

  const logoutOwner = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <OrdersContext.Provider
      value={{
        orders,
        loadingOrders,
        ownerUser,
        authLoading,
        createOrder,
        getOrderById,
        updateOrder,
        deleteOrder,
        loginOwner,
        logoutOwner,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
}

export function useOrders() {
  const ctx = useContext(OrdersContext);
  if (!ctx) {
    throw new Error('useOrders debe usarse dentro de <OrdersProvider>');
  }
  return ctx;
}