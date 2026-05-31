import { useContext } from 'react';
import { DatasetContext } from '../context/DatasetContext.jsx';

export const useStatistics = () => {
  const context = useContext(DatasetContext);

  if (!context) {
    throw new Error('useStatistics deve ser usado dentro de um DatasetProvider');
  }

  // CORREÇÃO BUG 3: era 'resultadosCalculated' (typo), correto é 'resultadosCalculados'
  const { resultadosCalculados, datasetAtivo } = context;

  const getTabelaFrequencias = () => {
    return resultadosCalculados?.tabelaFrequencias || [];
  };

  const getMedidasDescritivas = () => {
    return resultadosCalculados?.dadosGerais || {
      media: 0,
      mediana: 0,
      moda: [],
      variancia: 0,
      desvioPadrao: 0,
      coeficienteVariacao: 0,
      amplitudeTotal: 0,
      numeroClasses: 0,
      amplitudeClasse: 0
    };
  };

  const getDiagramaRamosFolhas = () => {
    return resultadosCalculados?.diagramaRamosFolhas || [];
  };

  return {
    isDataLoaded: !!resultadosCalculados,
    totalElementos: resultadosCalculados?.dadosGerais?.totalElementos || datasetAtivo?.linhas || 0,
    tabelaFrequencias: getTabelaFrequencias(),
    medidas: getMedidasDescritivas(),
    ramosEFolhas: getDiagramaRamosFolhas(),
    resultadosCalculados // expõe o objeto completo também
  };
};
