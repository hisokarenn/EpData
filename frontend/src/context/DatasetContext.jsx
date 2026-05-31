import React, { createContext, useState, useEffect } from 'react';
import DatasetApi from '../api/endpoints/dataset.api.js';

export const DatasetContext = createContext();

export const DatasetProvider = ({ children }) => {
  const [datasetAtivo, setDatasetAtivo] = useState(null);
  const [resultadosCalculados, setResultadosCalculados] = useState(null);
  const [historicoDatasets, setHistoricoDatasets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    DatasetApi.buscarHistorico()
      // CORREÇÃO BUG 7: backend retorna { success, datasets: [...] }
      .then(dados => setHistoricoDatasets(dados?.datasets || dados || []))
      .catch(err => console.error("Erro ao carregar histórico inicial:", err));
  }, []);

  return (
    <DatasetContext.Provider value={{
      datasetAtivo,
      setDatasetAtivo,
      resultadosCalculados,
      setResultadosCalculados,
      historicoDatasets,
      setHistoricoDatasets,
      loading,
      setLoading
    }}>
      {children}
    </DatasetContext.Provider>
  );
};
