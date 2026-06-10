import { useContext } from 'react';
import { Alert, Platform } from 'react-native';
import { DatasetContext } from '../context/DatasetContext.jsx';
import DatasetApiDefault from '../api/endpoints/dataset.api.js';
import axiosInstance from '../api/axios.instance.js';

const DatasetApi = DatasetApiDefault;

export const useDatasetController = () => {
  const context = useContext(DatasetContext);

  if (!context) {
    throw new Error('useDatasetController deve ser usado dentro de um DatasetProvider');
  }

  const {
    datasetAtivo,
    setDatasetAtivo,
    resultadosCalculados,
    setResultadosCalculados,
    historicoDatasets,
    setHistoricoDatasets,
    loading,
    setLoading
  } = context;

  const handleIngestaoManual = async (label, values, onSuccess) => {
    setLoading(true);
    try {
      const response = await DatasetApi.enviarManual(label, values);

      if (response) {
        setDatasetAtivo({
          id: response.id,
          nome: response.nome || response.label || label,
          linhas: response.linhas,
          colunas: response.colunas || 1,
          sourceType: 'MANUAL'
        });

        const historicoResponse = await DatasetApi.buscarHistorico();
        setHistoricoDatasets(historicoResponse?.datasets || historicoResponse || []);

        if (onSuccess) onSuccess();
      }
    } catch (error) {
      console.error("Controller Error (Ingestão Manual):", error);
      Alert.alert("Erro na Ingestão", error.response?.data?.message || error.message || "Não foi possível sincronizar os dados.");
    } finally {
      setLoading(false);
    }
  };

  const handleExecutarCalculos = async (strategyType, onSuccess, isAmostra = false) => {
    if (!datasetAtivo?.id) {
      Alert.alert("Sem Dataset", "Carregue um dataset antes de calcular.");
      return;
    }

    setLoading(true);
    try {
      // Monta o body completo com strategyType e isAmostra conforme o controller espera
      const response = await axiosInstance.post(`/datasets/${datasetAtivo.id}/calcular`, {
        strategyType,   // 'NAO_AGRUPADOS' ou 'AGRUPADOS'
        isAmostra       // true = amostral, false = populacional
      });

      const resultados = response.data;
      setResultadosCalculados(resultados);

      if (onSuccess) onSuccess();
    } catch (error) {
      console.error("Controller Error (Cálculos):", error);
      Alert.alert(
        "Erro no Cálculo",
        error.response?.data?.message || error.message || "Falha ao processar o dataset."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRemoverDataset = async (id) => {
    try {
      await DatasetApi.excluirDataset(id);
      if (datasetAtivo?.id === id) {
        setDatasetAtivo(null);
        setResultadosCalculados(null);
      }
      // CORREÇÃO BUG 7
      const historicoResponse = await DatasetApi.buscarHistorico();
      setHistoricoDatasets(historicoResponse?.datasets || historicoResponse || []);
    } catch (error) {
      console.error("Controller Error (Remoção):", error);
      Alert.alert("Erro", "Não foi possível remover o dataset.");
    }
  };

  const handleUploadArquivo = async (
    fileUri,
    fileName,
    fileType,
    onSuccess
  ) => {
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append('file', {
        uri: Platform.OS === 'android'
          ? fileUri
          : fileUri.replace('file://', ''),
        name: fileName,
        type: fileType || 'application/octet-stream'
      });

      /* const response = await fetch(
         `${process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.110:3000/api'}/datasets/upload`,
         {
           method: 'POST',
           body: formData
         }
       );
 
       const responseData = await response.json();*/

      const url =
        `${process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.110:3000/api'}/datasets/upload`;

      console.log('URL UPLOAD:', url);

      const response = await fetch(url, {
        method: 'POST',
        body: formData
      });

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData?.message || 'Erro ao enviar arquivo.'
        );
      }

      if (!response.ok) {
        throw new Error(
          responseData?.message || 'Erro ao enviar arquivo.'
        );
      }

      setDatasetAtivo({
        id: responseData.datasetSummary.id,
        nome: responseData.datasetSummary.nome,
        linhas: responseData.datasetSummary.linhas,
        sourceType: 'CSV'
      });

      const historicoResponse =
        await DatasetApi.buscarHistorico();

      setHistoricoDatasets(
        historicoResponse?.datasets ||
        historicoResponse ||
        []
      );

      onSuccess?.();

    } catch (error) {
      console.error(error);

      Alert.alert(
        'Erro no Upload',
        error.message || 'Falha ao enviar arquivo.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBuscarDataset = async (id) => {

    try {

      const response =
        await DatasetApi.buscarDataset(
          id
        );

      return response.dataset;

    } catch (error) {

      Alert.alert(
        'Erro',
        'Não foi possível carregar o dataset.'
      );

      throw error;
    }
  };

  const handleAtualizarDataset = async (
    id,
    label,
    values
  ) => {

    setLoading(true);

    try {

      const response =
        await DatasetApi.atualizarDataset(
          id,
          label,
          values
        );

      if (
        datasetAtivo?.id === id
      ) {

        setDatasetAtivo({
          ...datasetAtivo,
          nome: label,
          linhas: values.length
        });

        setResultadosCalculados(null);

      }

      const historicoResponse =
        await DatasetApi.buscarHistorico();

      setHistoricoDatasets(
        historicoResponse?.datasets ||
        historicoResponse ||
        []
      );

      return response;

    } catch (error) {

      Alert.alert(
        'Erro',
        error.response?.data?.message ||
        'Falha ao atualizar dataset.'
      );

      throw error;

    } finally {

      setLoading(false);

    }
  };

  return {
    datasetAtivo,
    resultadosCalculados,
    loading,

    handleIngestaoManual,
    handleUploadArquivo,
    handleRemoverDataset,
    handleExecutarCalculos,

    handleBuscarDataset,
    handleAtualizarDataset,

    historicoDatasets
  };
};
