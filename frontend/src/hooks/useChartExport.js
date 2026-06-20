// src/hooks/useChartExport.js
//
// "Controller" (no sentido MVC do projeto, espelhando useDatasetController):
// expõe para a tela apenas o necessário — estado de loading, a função
// exportar(formato) e o handler onChartLayout — escondendo toda a
// orquestração (captura, factory, strategy, singleton service) descrita em
// chartExport.service.js.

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

  // RNF07 (300 DPI): o ref do <ViewShot> não expõe measure() — sua API
  // imperativa só tem capture() (captureRef continua funcionando normalmente
  // com esse ref, é a forma oficial da lib; só measure() que não existe).
  // Por isso medimos a view de forma declarativa via onLayout (dimensões
  // lógicas/dp) e guardamos num ref — não em state — para não causar
  // re-render a cada captura e para sempre lermos o valor mais atual no
  // momento do export, sem precisar listar "dimensoes" como dependência do
  // useCallback abaixo.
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
    // RNF07: anexar no onLayout da view do gráfico (ex: <ViewShot onLayout={onChartLayout}>)
    onChartLayout,
    // RN07: exposto pronto para a UI desabilitar o botão/ícone de download
    podeExportar,
  };
}