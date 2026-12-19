import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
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
import { toast } from 'sonner';
import { db, auth } from '../util/firebase';

const OrdersContext = createContext();

export const PAYMENT_STATUS_LABELS = {
  reservado: 'Reservado',
  abonado: 'Abonado',
  pagado: 'Pagado',
  fiado: 'Fiado',
};

export const DELIVERY_STATUS_LABELS = {
  pendiente: 'En preparación',
  en_camino: 'Delivery en camino',
  entregado: 'Entregado',
};

export const OrdersProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [user, setUser] = useState(null);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  const remindedIdsRef = useRef(new Set());
  const prevDeliveryRef = useRef(new Map());

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const q = query(collection(db, 'orders'), orderBy('createdAtMs', 'desc'));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setOrders(list);
        setLoadingOrders(false);
      },
      () => {
        setLoadingOrders(false);
        toast.error('No se pudieron sincronizar los pedidos con Firebase.');
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];

    orders.forEach((order) => {
      if (
        order.paymentStatus !== 'pagado' &&
        order.dueDate &&
        order.dueDate <= today &&
        !remindedIdsRef.current.has(order.id)
      ) {
        remindedIdsRef.current.add(order.id);
        toast.warning(
          `Recordatorio de pago · Pedido #${order.code}: hoy es la fecha acordada (${order.dueDate}).`,
          { duration: 8000 }
        );
      }

      const prevStatus = prevDeliveryRef.current.get(order.id);
      if (prevStatus && prevStatus !== 'en_camino' && order.deliveryStatus === 'en_camino') {
        toast.success(
          `🛵 Delivery iniciado · Pedido #${order.code}. Llega en ~${order.etaMinutes || 15} min.`,
          { duration: 7000 }
        );
      }
      prevDeliveryRef.current.set(order.id, order.deliveryStatus);
    });
  }, [orders]);

  useEffect(() => {
    if (!user) return;
    const active = orders.filter(
      (o) => o.deliveryStatus === 'en_camino' && (o.deliveryProgress || 0) < 100
    );
    if (active.length === 0) return;

    const timer = setInterval(async () => {
      for (const order of active) {
        const nextProgress = Math.min(100, (order.deliveryProgress || 0) + 5);
        const totalMin = Math.max(5, Math.round((order.delivery?.distanceKm || 3) * 4));
        const etaMinutes =
          nextProgress >= 100
            ? 0
            : Math.max(1, Math.round(totalMin * (1 - nextProgress / 100)));

        const ref = doc(db, 'orders', order.id);
        await updateDoc(ref, {
          deliveryProgress: nextProgress,
          etaMinutes,
          deliveryStatus: nextProgress >= 100 ? 'entregado' : 'en_camino',
        });
      }
    }, 5000);

    return () => clearInterval(timer);
  }, [orders, user]);

  const loginAdmin = async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
    toast.success('Sesión de administrador iniciada.');
  };

  const logoutAdmin = async () => {
    await signOut(auth);
    toast.info('Sesión cerrada.');
  };

  const createOrder = async (newOrder) => {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    const etaMinutes = newOrder.delivery
      ? Math.max(8, Math.round(newOrder.delivery.distanceKm * 4))
      : 0;

    const payload = {
      code,
      createdAt: serverTimestamp(),
      createdAtMs: Date.now(),
      deliveryStatus: 'pendiente',
      deliveryProgress: 0,
      etaMinutes,
      ...newOrder,
    };

    const docRef = await addDoc(collection(db, 'orders'), payload);
    toast.success(`Pedido #${code} guardado en Firebase.`);
    return { id: docRef.id, ...payload };
  };

  const updatePaymentStatus = async (orderId, paymentStatus, amountPaidUSD = null) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const paid =
      amountPaidUSD !== null
        ? Number(amountPaidUSD)
        : paymentStatus === 'pagado'
        ? target.totalUSD
        : target.amountPaidUSD;

    await updateDoc(doc(db, 'orders', orderId), {
      paymentStatus,
      amountPaidUSD: paid,
    });
    toast.info(`Estado actualizado a: ${PAYMENT_STATUS_LABELS[paymentStatus]}`);
  };

  const updateDeliveryStatus = async (orderId, deliveryStatus) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;

    if (deliveryStatus === 'en_camino') {
      const eta = target.delivery
        ? Math.max(8, Math.round(target.delivery.distanceKm * 4))
        : 15;
      await updateDoc(doc(db, 'orders', orderId), {
        deliveryStatus: 'en_camino',
        deliveryProgress: 10,
        etaMinutes: eta,
      });
      return;
    }

    if (deliveryStatus === 'entregado') {
      await updateDoc(doc(db, 'orders', orderId), {
        deliveryStatus: 'entregado',
        deliveryProgress: 100,
        etaMinutes: 0,
      });
      return;
    }

    await updateDoc(doc(db, 'orders', orderId), {
      deliveryStatus,
      deliveryProgress: 0,
    });
  };

  const deleteOrder = async (orderId) => {
    await deleteDoc(doc(db, 'orders', orderId));
    toast.success('Pedido eliminado.');
  };

  return (
    <OrdersContext.Provider
      value={{
        orders,
        user,
        loadingOrders,
        loginAdmin,
        logoutAdmin,
        createOrder,
        updatePaymentStatus,
        updateDeliveryStatus,
        deleteOrder,
        isTrackingOpen,
        setIsTrackingOpen,
        isAdminOpen,
        setIsAdminOpen,
      }}
    >
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => useContext(OrdersContext);