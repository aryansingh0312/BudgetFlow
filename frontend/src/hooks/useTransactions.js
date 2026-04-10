import { useState, useCallback } from 'react';
import { transactionService } from '../services/transactionService';

const useTransactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary]           = useState(null);
  const [loading, setLoading]           = useState(false);
  const [error, setError]               = useState(null);

  const fetchTransactions = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await transactionService.getAll(filters);
      setTransactions(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      const { data } = await transactionService.getSummary();
      setSummary(data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch summary');
    }
  }, []);

  const addTransaction = async (formData) => {
    const { data } = await transactionService.create(formData);
    setTransactions((prev) => [data.data, ...prev]);
    return data.data;
  };

  const editTransaction = async (id, formData) => {
    const { data } = await transactionService.update(id, formData);
    setTransactions((prev) => prev.map((t) => (t._id === id ? data.data : t)));
    return data.data;
  };

  const removeTransaction = async (id) => {
    await transactionService.remove(id);
    setTransactions((prev) => prev.filter((t) => t._id !== id));
  };

  return {
    transactions, summary, loading, error,
    fetchTransactions, fetchSummary,
    addTransaction, editTransaction, removeTransaction,
  };
};

export default useTransactions;
