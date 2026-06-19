import AiService from '../services/ai.service.js';
import ConcreteExportCreator from '../patterns/factory/concrete.creator.js';
import DatasetService from '../services/dataset.service.js';
import DatasetModel from '../models/dataset.model.js';
import CalculadoraEstatisticaContext from '../patterns/strategy/calculadora-estatistica.context.js';
import AmostralNaoAgrupado from '../patterns/strategy/dados-amostrais/amostral.nao-agrupado.js';
import AmostralAgrupado from '../patterns/strategy/dados-amostrais/amostral_agrupado.js';
import PopulacionalNaoAgrupado from '../patterns/strategy/dados-populacionais/populacional.nao-agrupado.js';
import PopulacionalAgrupado from '../patterns/strategy/dados-populacionais/populacional.agrupado.js';
import RamosFolhasStrategy from '../patterns/strategy/visualizacoes/RamosFolhasStrategy.js';

class DatasetController {
  async createManual(req, res) {
    try {

      const { label, values } = req.body;
      if (!label || !values) {
        return res.status(400).json({
          error: true,
          message: "Parâmetros inválidos. O corpo da requisição deve conter 'label' e 'values'."
        });
      }

      const resultado = await DatasetService.processManualData(label, values);
      return res.status(201).json(resultado);

    } catch (error) {

      return res.status(400).json({
        error: true,
        message: error.message
      });
    }
  }

  async getById(req, res) {
    try {

      const { id } = req.params;

      const dataset =
        await DatasetService.getDatasetById(id);

      return res.status(200).json({
        success: true,
        dataset
      });

    } catch (error) {

      return res.status(404).json({
        error: true,
        message: error.message
      });

    }
  }

  async update(req, res) {
    try {

      const { id } = req.params;

      const {
        label,
        values
      } = req.body;

      const resultado =
        await DatasetService.updateDataset(
          id,
          label,
          values
        );

      return res.status(200).json(resultado);

    } catch (error) {

      return res.status(400).json({
        error: true,
        message: error.message
      });

    }
  }

  async uploadFile(req, res) {
    console.log('ARQUIVO RECEBIDO:', req.file);
    try {

      if (!req.file) {
        return res.status(400).json({
          error: true,
          message: 'Nenhum arquivo enviado pelo frontend.'
        });
      }

      const datasetSummary =
        await DatasetService.validateAndProcessCSV(
          req.file.path
        );

      return res.status(200).json({
        success: true,
        message: 'Arquivo importado com sucesso.',
        datasetSummary
      });

    } catch (error) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          error: true,
          message: 'Arquivo excede o limite de 5 MB.'
        });
      }
      console.error(
        'Controller Error (Upload Arquivo):',
        error.message
      );

      return res.status(422).json({
        error: true,
        message: error.message
      });
    }
  }

  async generateRamosFolhas(req, res) {

    try {

      const { id } = req.params;

      const dataset =
        await DatasetModel.findValuesById(id);


      if (!dataset) {
        return res.status(404).json({
          error: true,
          message: "Dataset não encontrado"
        });
      }


      const matrix =
        JSON.parse(dataset.raw_data);


      const strategy =
        new RamosFolhasStrategy();


      const resultado =
        strategy.executar(matrix);


      return res.status(200).json({
        success: true,
        datasetId: id,
        ...resultado
      });


    } catch (error) {

      return res.status(400).json({
        error: true,
        message: error.message
      });

    }

  }

  async calculateStatistics(req, res, next) {
    try {
      const { id } = req.params;
      // O front-end agora envia 'strategyType' (AGRUPADOS/NAO_AGRUPADOS) e 'isAmostra' (true/false)
      const { strategyType, isAmostra } = req.body;

      const dataset =
        await DatasetModel.findValuesById(id);

      const metadata =
        await DatasetModel.findMetadataById(id);

      if (!dataset) {
        return res.status(404).json({
          error: true,
          message: 'Dataset não encontrado.'
        });
      }

      const matrix =
        JSON.parse(dataset.raw_data);

      let estrategia;

      // Roteamento inteligente baseado na nova arquitetura de diretórios
      if (isAmostra) {
        estrategia = strategyType === 'AGRUPADOS'
          ? new AmostralAgrupado()
          : new AmostralNaoAgrupado();
      } else {
        estrategia = strategyType === 'AGRUPADOS'
          ? new PopulacionalAgrupado()
          : new PopulacionalNaoAgrupado();
      }

      const calculadora = new CalculadoraEstatisticaContext(estrategia);
      const output = calculadora.calcular(matrix);
      console.log('ESTATISTICAS:', output);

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

    console.log('BODY RECEBIDO:', req.body);

    try {

      const { question, datasetId, estatisticas } = req.body;

      console.log(
        'TAMANHO BODY:',
        JSON.stringify(req.body).length
      );

      if (!question) {
        return res.status(400).json({
          error: true,
          message: 'A pergunta do usuário não pode estar vazia.'
        });
      }

      let datasetContext = null;

      if (estatisticas) {

        const metadata = datasetId
          ? await DatasetModel.findMetadataById(datasetId)
          : null;

        datasetContext = {
          nomeDataset:
            metadata?.label || 'Dataset',

          resultados:
            estatisticas
        };
      }

      const aiResponse =
        await AiService.generateResponse(
          question,
          datasetContext
        );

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

  async exportar(req, res) {
    try {
      const { id } = req.params;

      // BLINDAGEM: Tenta capturar o formato de todas as fontes possíveis do HTTP
      const formatType = req.query.format || req.body.formatType || req.body.format;

      if (!formatType) {
        return res.status(400).json({ error: "O formato de exportação (CSV/XLSX) é obrigatório." });
      }

      const arquivo = await DatasetService.exportarDataset(id, formatType);

      // Injeta os headers HTTP para forçar o download limpo no aplicativo/browser
      res.setHeader('Content-Type', arquivo.mimeType);
      res.setHeader('Content-Disposition', `attachment; filename=${arquivo.nomeArquivo}`);

      return res.status(200).send(arquivo.conteudo);
    } catch (error) {
      return res.status(400).json({ error: error.message });
    }
  }

}

export default new DatasetController();