import { useState, useCallback, useRef } from 'react';
import { Alert } from 'react-native';
import chartExportService from '../services/chartExport.service.js';

/**
 * @param {React.RefObject} viewRef - ref do <ViewShot> que envolve o gráfico a ser capturado
 * @param {boolean} podeExportar - regra RN07: só habilita exportação após
 *   haver ao menos uma representação visual gerada com sucesso na tela
 */
export function useChartExport(viewRef, podeExportar) {
  const [exportando, setExportando] = useState(false);
  const dimensoesRef = useRef({ width: 0, height: 0 });

  const onChartLayout = useCallback((event) => {
    const { width, height } = event.nativeEvent.layout;
    dimensoesRef.current = { width, height };
  }, []);

  const exportar = useCallback(async (formatType, contexto) => {
    if (!podeExportar) {
      Alert.alert('Sem dados', 'Gere um gráfico antes de exportar.');
      return;
    }

    setExportando(true);
    try {
      await chartExportService.exportar(viewRef, formatType, contexto, dimensoesRef.current);
    } catch (error) {
      console.error('Erro ao exportar gráfico:', error);
      Alert.alert(
        'Falha na Exportação',
        error.message || 'Não foi possível gerar o arquivo do gráfico.'
      );
    } finally {
      setExportando(false);
    }
  }, [viewRef, podeExportar]);

  return {
    exportando,
    exportar,
    onChartLayout,
    podeExportar,
  };
}