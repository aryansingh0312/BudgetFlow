import { useState, useCallback } from 'react';
import { insightService } from '../services/insightService';

const useInsights = () => {
  const [insights, setInsights] = useState([]);
  const [period, setPeriod] = useState(null);
  const [generatedAt, setGeneratedAt] = useState(null);
  const [source, setSource] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generateInsights = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await insightService.generate();
      const { insights: data, period: p, generatedAt: ts, source: src } = response.data.data;
      setInsights(data || []);
      setPeriod(p || null);
      setGeneratedAt(ts || null);
      setSource(src || null);
    } catch (err) {
      const status = err.response?.status;
      const msg = err.response?.data?.message;
      if (status === 429) {
        setError(msg || 'AI rate limit reached. Please wait a minute and try again.');
      } else {
        setError(msg || 'Failed to generate insights. Please try again.');
      }
      setInsights([]);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    insights,
    period,
    generatedAt,
    source,
    loading,
    error,
    generateInsights,
  };
};

export default useInsights;
