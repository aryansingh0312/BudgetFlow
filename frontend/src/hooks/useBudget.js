import { useEffect, useState, useCallback } from 'react';
import { budgetService } from '../services/budgetService';

const useBudget = () => {
  const [budget, setBudgetState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch current month's budget
  const fetchBudget = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await budgetService.getCurrent();
      setBudgetState(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch budget');
      setBudgetState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch budget for specific month
  const fetchBudgetByMonth = useCallback(async (month, year) => {
    try {
      setLoading(true);
      setError(null);
      const response = await budgetService.getByMonth(month, year);
      setBudgetState(response.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch budget');
      setBudgetState(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Set or update budget
  const updateBudget = useCallback(async (limit, month, year, note = '') => {
    try {
      setError(null);
      const response = await budgetService.setBudget({
        limit,
        month,
        year,
        note,
      });
      setBudgetState(response.data.data);
      return response.data.data;
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to set budget';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, []);

  // Delete budget
  const deleteBudget = useCallback(async (id) => {
    try {
      setError(null);
      await budgetService.delete(id);
      setBudgetState(null);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Failed to delete budget';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  }, []);

  // Fetch on mount
  useEffect(() => {
    fetchBudget();
  }, [fetchBudget]);

  return {
    budget,
    loading,
    error,
    fetchBudget,
    fetchBudgetByMonth,
    updateBudget,
    deleteBudget,
  };
};

export default useBudget;
