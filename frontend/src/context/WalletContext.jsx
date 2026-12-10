import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const WalletContext = createContext(null);

export const WalletProvider = ({ children }) => {
  const { user } = useAuth();
  const [balanceInPaise, setBalanceInPaise] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [isFrozen, setIsFrozen] = useState(false);
  const [loading, setLoading] = useState(false);

  const refreshWallet = useCallback(async () => {
    if (!user) {
      setBalanceInPaise(0);
      setTransactions([]);
      return;
    }
    try {
      setLoading(true);
      const data = await api.get('/wallet');
      setBalanceInPaise(data.wallet?.balanceInPaise || 0);
      setIsFrozen(Boolean(data.wallet?.isFrozen));
      setTransactions(data.transactions || []);
    } catch (err) {
      console.error('Wallet fetch error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  // Initiates ICICI REST API payment and redirects user to ICICI PayPhi checkout
  const initiateTopUp = async (amountInRupees) => {
    const data = await api.post('/payments/icici/wallet-topup', { amountInRupees });
    if (data.redirectUrl) {
      window.location.href = data.redirectUrl;
    }
    return data;
  };

  return (
    <WalletContext.Provider
      value={{
        balanceInPaise,
        balanceInRupees: balanceInPaise / 100,
        transactions,
        isFrozen,
        loading,
        refreshWallet,
        initiateTopUp,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => useContext(WalletContext);