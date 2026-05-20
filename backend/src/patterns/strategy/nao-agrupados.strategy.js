import EstatisticaStrategy from './estatistica.strategy.js';

class NaoAgrupadosStrategy extends EstatisticaStrategy {
  executar(dados) {
    // Extrai os dados da matriz salvos pelo SQLite e transforma em um vetor linear limpo e ordenado
    const valoresBrutos = dados.flatMap(linha => linha);
    const valores = [...valoresBrutos].sort((a, b) => a - b);
    const n = valores.length;

    if (n === 0) throw new Error("Dataset vazio. Impossível realizar cálculos.");

    // ==========================================
    // 1. AMPLITUDE E ESTRUTURAÇÃO DE CLASSES (Sturges)
    // ==========================================
    const valorMin = valores[0];
    const valorMax = valores[n - 1];
    const amplitudeTotal = parseFloat((valorMax - valorMin).toFixed(4));

    // Fórmula de Sturges: k = 1 + 3.322 * log10(n)
    const numeroClasses = n > 1 ? Math.round(1 + 3.322 * Math.log10(n)) : 1;
    // Amplitude do intervalo de cada classe (h = At / k)
    const amplitudeClasse = numeroClasses > 0 ? parseFloat((amplitudeTotal / numeroClasses).toFixed(4)) : 0;

    // ==========================================
    // 2. CÁLCULOS SOBRE DADOS AMOSTRAIS E POPULACIONAIS
    // ==========================================
    const soma = valores.reduce((acc, val) => acc + val, 0);
    const media = parseFloat((soma / n).toFixed(4));

    // Mediana posicional
    let mediana;
    const meio = Math.floor(n / 2);
    if (n % 2 === 0) {
      mediana = (valores[meio - 1] + valores[meio]) / 2;
    } else {
      mediana = valores[meio];
    }
    mediana = parseFloat(mediana.toFixed(4));

    // Moda (Pode ser amodal, unimodal ou multimodal)
    const frequencias = {};
    let maxFreq = 0;
    valores.forEach(v => {
      frequencias[v] = (frequencias[v] || 0) + 1;
      if (frequencias[v] > maxFreq) maxFreq = frequencias[v];
    });

    let modas = [];
    if (maxFreq > 1) {
      modas = Object.keys(frequencias)
        .filter(k => frequencias[k] === maxFreq)
        .map(Number);
    }
    const resultadoModa = modas.length === 0 ? "Amodal" : modas;

    // Desvios para Variâncias
    const somaDesviosQuadrado = valores.reduce((acc, val) => acc + Math.pow(val - media, 2), 0);

    // Dados Amostrais (Divisor: n - 1)
    const varianciaAmostral = n > 1 ? parseFloat((somaDesviosQuadrado / (n - 1)).toFixed(4)) : 0;
    const desvioPadraoAmostral = parseFloat(Math.sqrt(varianciaAmostral).toFixed(4));

    // Dados Populacionais (Divisor: n)
    const varianciaPopulacional = parseFloat((somaDesviosQuadrado / n).toFixed(4));
    const desvioPadraoPopulacional = parseFloat(Math.sqrt(varianciaPopulacional).toFixed(4));

    // ==========================================
    // 3. TABELA DE DISTRIBUIÇÃO DE FREQUÊNCIAS (Para dados contínuos por classes)
    // ==========================================
    const tabelaFrequencias = [];
    let limiteInferior = valorMin;
    let acumulado = 0;

    for (let i = 0; i < numeroClasses; i++) {
      const limiteSuperior = parseFloat((limiteInferior + amplitudeClasse).toFixed(4));
      
      // Conta os elementos no intervalo [limiteInferior, limiteSuperior)
      // Na última classe, inclui o limite superior [limiteInferior, limiteSuperior]
      const elementosNaClasse = valores.filter(v => {
        if (i === numeroClasses - 1) {
          return v >= limiteInferior && v <= limiteSuperior;
        }
        return v >= limiteInferior && v < limiteSuperior;
      });

      const freqAbsoluta = elementosNaClasse.length;
      acumulado += freqAbsoluta;
      const freqRelativa = parseFloat((freqAbsoluta / n).toFixed(4));

      tabelaFrequencias.push({
        classe: i + 1,
        intervalo: `[${limiteInferior.toFixed(2)} ⊢ ${limiteSuperior.toFixed(2)})`,
        fi: freqAbsoluta, // Frequência Absoluta
        fr: freqRelativa,  // Frequência Relativa
        Fac: acumulado     // Frequência Acumulada
      });

      limiteInferior = limiteSuperior;
    }

    // ==========================================
    // 4. DIAGRAMA DE RAMOS E FOLHAS (Stem-and-Leaf)
    // ==========================================
    const ramosFolhas = {};
    valoresBrutos.forEach(v => {
      // Considera inteiros ou arredonda para fins de mapeamento visual básico
      const numStr = Math.floor(v).toString();
      let ramo = "0";
      let folha = numStr;

      if (numStr.length > 1) {
        ramo = numStr.slice(0, -1);
        folha = numStr.slice(-1);
      }

      if (!ramosFolhas[ramo]) ramosFolhas[ramo] = [];
      ramosFolhas[ramo].push(Number(folha));
    });

    // Ordena as folhas de cada ramo
    const diagramaRamosFolhas = Object.keys(ramosFolhas).map(ramo => {
      return {
        ramo: Number(ramo),
        folhas: ramosFolhas[ramo].sort((a, b) => a - b)
      };
    });

    // ==========================================
    // 5. RETORNO ESTRUTURADO COM FÓRMULAS (RF07)
    // ==========================================
    return {
      tipoDados: "Não Agrupados (Dados Brutos)",
      estatisticasGerais: {
        totalElementos: n,
        minimo: valorMin,
        maximo: valorMax,
        amplitudeTotal,
        numeroClasses,
        amplitudeClasse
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
      tabelaFrequencias,
      diagramaRamosFolhas,
      formulas: {
        amplitude: "A = X_max - X_min",
        sturges: "k = 1 + 3.322 * log10(n)",
        amplitudeClasse: "h = A / k",
        media: "X̄ = ∑x / n",
        mediana: n % 2 === 0 ? "Md = (X_(n/2) + X_(n/2 + 1)) / 2" : "Md = X_((n+1)/2)",
        varianciaAmostral: "S² = ∑(x - X̄)² / (n - 1)",
        desvioPadraoAmostral: "S = √S²",
        varianciaPopulacional: "σ² = ∑(x - μ)² / N",
        desvioPadraoPopulacional: "σ = √σ²"
      }
    };
  }
}

export default NaoAgrupadosStrategy;