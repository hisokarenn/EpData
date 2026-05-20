import AiService from '../services/ai.service.js';
import ConcreteExportCreator from '../patterns/factory/concrete.creator.js';
import DatasetService from '../services/dataset.service.js';
import DatasetModel from '../models/dataset.model.js';
import CalculadoraEstatisticaContext from '../patterns/strategy/calculadora-estatistica.context.js';
import NaoAgrupadosStrategy from '../patterns/strategy/nao-agrupados.strategy.js';
import AgrupadosStrategy from '../patterns/strategy/agrupados.strategy.js';

class DatasetController {
  async createManual(req, res, next) {
    try {
      const { label, values } = req.body;

      if (!label || !values || !Array.isArray(values)) {
        return res.status(400).json({ 
          error: true, 
          message: 'Dados incompletos ou formato de lista inválido.' 
        });
      }

      // Processa, valida e persiste os dados manuais
      const result = await DatasetService.processManualData(label, values);

      return res.status(201).json({
        success: true,
        message: 'Dados manuais validados e prontos para análise.',
        data: result
      });
    } catch (error) {
      return res.status(400).json({ error: true, message: error.message });
    }
  }

  async uploadFile(req, res, next) {
    try {
      if (!req.file) {
        return res.status(400).json({ 
          error: true, 
          message: 'Nenhum arquivo enviado.' 
        });
      }

      const datasetSummary = await DatasetService.validateAndProcessCSV(req.file.path);

      return res.status(200).json({
        success: true,
        message: 'Arquivo processado, higienizado e validado com sucesso.',
        datasetSummary
      });
    } catch (error) {
      return res.status(422).json({ error: true, message: error.message });
    }
  }

  async calculateStatistics(req, res, next) {
    try {
      const { id } = req.params;
      const { strategyType } = req.body;
    
      const rows = await DatasetModel.findValuesById(id);
      const metadata = await DatasetModel.findMetadataById(id);

      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: true, message: 'Dataset não encontrado no repositório.' });
      }

      const matrix = [];
      rows.forEach(row => {
        if (!matrix[row.row_index]) matrix[row.row_index] = [];
        matrix[row.row_index][row.col_index] = row.value;
      });

      let estrategia;
      if (strategyType === 'AGRUPADOS') {
        estrategia = new AgrupadosStrategy();
      } else {
        estrategia = new NaoAgrupadosStrategy();
      }

      const calculadora = new CalculadoraEstatisticaContext(estrategia);
      const output = calculadora.calcular(matrix);

      return res.status(200).json({
        success: true,
        datasetId: id,
        label: metadata?.label || 'Dataset',
        ...output
      });

    } catch (error) {
      return res.status(400).json({ error: true, message: error.message });
    }
  }

  async exportArtifact(req, res, next) {
    try {
      const { formatType, dadosCalculados } = req.body;

      if (!formatType || !dadosCalculados) {
        return res.status(400).json({ 
          error: true, 
          message: 'Parâmetros insuficientes para geração do artefato.' 
        });
      }

      const artefatoGerado = ConcreteExportCreator.processarExportacao(formatType, dadosCalculados);

      return res.status(200).json({
        success: true,
        message: `Artefato estatístico gerado com sucesso via Factory Method.`,
        artefato: artefatoGerado
      });

    } catch (error) {
      return res.status(422).json({ error: true, message: error.message });
    }
  }

  async askAssistant(req, res, next) {
    try {
      const { question, datasetId } = req.body;

      if (!question) {
        return res.status(400).json({ error: true, message: 'A pergunta do usuário não pode estar vazia.' });
      }

      let datasetContext = null;

      if (datasetId) {
        // CORREÇÃO 2: Alterado de id para datasetId
        const rows = await DatasetModel.findValuesById(datasetId);
        const headersRow = await DatasetModel.findMetadataById(datasetId);

        if (rows && rows.length > 0) {
          const matrix = [];
          rows.forEach(row => {
            if (!matrix[row.row_index]) matrix[row.row_index] = [];
            matrix[row.row_index][row.col_index] = row.value;
          });
          datasetContext = {
            headers: [headersRow?.label || 'coluna_dados'],
            matrix
          };
        }
      }

      const aiResponse = await AiService.generateResponse(question, datasetContext);

      return res.status(200).json({
        success: true,
        response: aiResponse
      });

    } catch (error) {
      next(error);
    }
  }

  async getAll(req, res, next) {
    try {
      const datasets = await DatasetModel.findAll();
      return res.status(200).json({ success: true, datasets });
    } catch (error) {
      next(error);
    }
  }

  async delete(req, res, next) {
    try {
      const { id } = req.params;
      const result = await DatasetModel.deleteById(id);
      
      if (result.changes === 0) {
        return res.status(404).json({ error: true, message: 'Dataset não encontrado.' });
      }
      return res.status(200).json({ success: true, message: 'Dataset e seus valores excluídos com sucesso.' });
    } catch (error) {
      next(error);
    }
  }
}

export default new DatasetController();