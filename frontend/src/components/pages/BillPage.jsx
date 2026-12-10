import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import ThermalBillTicket from '../ui/ThermalBillTicket';
import { useAuth } from '../../context/AuthContext';

const BillPage = () => {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const res = await api.get(`/orders/track/${encodeURIComponent(orderNumber)}`);
        if (res?.order) {
          setOrder(res.order);
          return;
        }
      } catch {}

      const localOrders = JSON.parse(localStorage.getItem('pir_local_orders') || '[]');
      const match = localOrders.find(
        (o) => o.orderNumber?.toUpperCase() === String(orderNumber).toUpperCase()
      );
      if (match) {
        setOrder(match);
      } else {
        setError(`Bill / Ticket ${orderNumber} not found.`);
      }
    };
    loadOrder();
  }, [orderNumber]);

  if (error) {
    return (
      <section className="min-h-screen bg-black text-white pt-36 px-6 flex flex-col items-center justify-center gap-4">
        <p className="text-sm font-mono text-[#D4020B]">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="px-6 py-3 rounded-full bg-white text-black text-xs font-bold uppercase tracking-widest cursor-pointer"
        >
          Back to Profile
        </button>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-black text-white pt-28 pb-16 px-4">
      <ThermalBillTicket
        order={order}
        user={user}
        onClose={() => navigate('/profile')}
      />
    </section>
  );
};

export default BillPage;
