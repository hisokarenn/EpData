import EstatisticaStrategy from './estatistica.strategy.js';

class AgrupadosStrategy extends EstatisticaStrategy {
  executar(dados) {
    // Espera uma matriz onde cada linha é: [valor_ou_ponto_medio, frequencia_absoluta]
    // Exemplo: [[10, 5], [20, 8], [30, 3]]
    if (!dados || dados.length === 0) {
      throw new Error("Dataset agrupado vazio. Impossível realizar os cálculos.");
    }

    // ==========================================
    // 1.PRÉ-PROCESSAMENTO: CÁLCULO DO N TOTAL E SOMA PONDERADA
    // ==========================================
    let N = 0; // Frequência total absoluta (∑fi)
    let somaPonderada = 0; // ∑(xi * fi)

    dados.forEach(([xi, fi]) => {
      if (fi < 0) throw new Error("A frequência absoluta não pode ser negativa.");
      N += fi;
      somaPonderada += xi * fi;
    });

    if (N === 0) throw new Error("A frequência total acumulada (N) não pode ser zero.");

    // Média Ponderada (Igual para Amostra e População)
    const media = parseFloat((somaPonderada / N).toFixed(4));

    // ==========================================
    // 2. MEDIANA E MODA PARA DADOS AGRUPADOS (Estimativas de Frequência)
    // ==========================================
    // Montando frequências acumuladas para auxiliar nos cálculos posicionais
    let Fac = 0;
    const dadosComFac = dados.map(([xi, fi]) => {
      Fac += fi;
      return { xi, fi, Fac };
    });

    // Estimativa da Mediana por Ponto Médio Ponderado
    const posicaoMediana = N / 2;
    const classeMediana = dadosComFac.find(c => c.Fac >= posicaoMediana) || dadosComFac[dadosComFac.length - 1];
    const mediana = classeMediana.xi; // Abstração simplificada por ponto médio ponderado

    // Estimativa da Moda (Identifica o valor com a maior frequência absoluta - Classe Modal)
    let maiorFi = -1;
    let modas = [];
    dadosComFac.forEach(c => {
      if (c.fi > maiorFi) {
        maiorFi = c.fi;
        modas = [c.xi];
      } else if (c.fi === maiorFi && maiorFi > 0) {
        modas.push(c.xi);
      }
    });
    const resultadoModa = modas.length === dadosComFac.length ? "Amodal" : modas;

    // ==========================================
    // 3. TABELA DE DISPERSÃO E VARIABILIDADE (Didática/Educacional)
    // ==========================================
    let somaDesviosPonderadosQuadrado = 0; // ∑(fi * (xi - X̄)²)
    
    const tabelaDispersao = dadosComFac.map(({ xi, fi }) => {
      const desvio = parseFloat((xi - media).toFixed(4)); // (xi - X̄)
      const desvioQuadrado = parseFloat(Math.pow(desvio, 2).toFixed(4)); // (xi - X̄)²
      const fiDesviosQuadrado = parseFloat((fi * desvioQuadrado).toFixed(4)); // fi * (xi - X̄)²
      
      somaDesviosPonderadosQuadrado += fiDesviosQuadrado;

      return {
        xi,
        fi,
        desvio,
        desvioQuadrado,
        fiDesviosQuadrado
      };
    });

    // ==========================================
    // 4. VARIÂNCIAS E DESVIOS PADRÕES (AMOSTRAL VS POPULACIONAL)
    // ==========================================
    // Dados Amostrais (Divisor: N - 1) - Correção de Bessel para amostras
    const varianciaAmostral = N > 1 ? parseFloat((somaDesviosPonderadosQuadrado / (N - 1)).toFixed(4)) : 0;
    const desvioPadraoAmostral = parseFloat(Math.sqrt(varianciaAmostral).toFixed(4));

    // Dados Populacionais (Divisor: N)
    const varianciaPopulacional = parseFloat((somaDesviosPonderadosQuadrado / N).toFixed(4));
    const desvioPadraoPopulacional = parseFloat(Math.sqrt(varianciaPopulacional).toFixed(4));

    // ==========================================
    // 5. RETORNO ESTRUTURADO COM AS FÓRMULAS (RF07)
    // ==========================================
    return {
      tipoDados: "Agrupados (Tabela de Frequências)",
      estatisticasGerais: {
        frequenciaTotal: N,
        somaPonderada
      },
      dadosAmostrais: {
        media,
        mediana,
        moda: resultadoModa,
        variancia: varianciaAmostral,
        desvioPadrao: desvioPadraoAmostral
      },
      dadosPopulacionais: {
        media,
        mediana,
        moda: resultadoModa,
        variancia: varianciaPopulacional,
        desvioPadrao: desvioPadraoPopulacional
      },
      tabelaDispersao, // Alinhado com a tela de Tabelas do Figma
      formulas: {
        mediaPonderada: "X̄ = ∑(xi * fi) / ∑fi",
        varianciaAmostral: "S² = ∑(fi * (xi - X̄)²) / (n - 1)",
        desvioPadraoAmostral: "S = √S²",
        varianciaPopulacional: "σ² = ∑(fi * (xi - μ)²) / N",
        desvioPadraoPopulacional: "σ = √σ²"
      }
    };
  }
}

export default AgrupadosStrategy;