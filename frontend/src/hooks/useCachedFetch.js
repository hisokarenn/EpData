import { useState, useEffect, useCallback } from 'react';
import axiosInstance from '../api/axios.instance.js';

export const useCachedFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get(url);
      setData(response.data);
    } catch (err) {
      console.error(`Erro ao buscar dados da rota ${url}:`, err);
      setError(err.message || 'Falha na comunicação com o servidor');
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Retorna os dados, o estado de carregamento e uma função para recarregar (refetch)
  return { data, loading, error, refetch: fetchData };
};