import EstatisticaStrategy from '../estatistica.strategy.js';

class PopulacionalNaoAgrupado extends EstatisticaStrategy {
  executar(dados) {
    const valoresBrutos = dados.flatMap(linha => linha);
    const valores = [...valoresBrutos].sort((a, b) => a - b);
    const N = valores.length;

    if (N === 0) throw new Error("Dataset populacional vazio.");

    // Amplitude e Sturges para a estrutura de classes gráfica
    const valorMin = valores[0];
    const valorMax = valores[N - 1];
    const amplitudeTotal = parseFloat((valorMax - valorMin).toFixed(4));
    const numeroClasses = N > 1 ? Math.round(1 + 3.322 * Math.log10(N)) : 1;
    const amplitudeClasse = numeroClasses > 0 ? parseFloat((amplitudeTotal / numeroClasses).toFixed(4)) : 0;

    // Tendência Central
    const soma = valores.reduce((acc, val) => acc + val, 0);
    const media = parseFloat((soma / N).toFixed(4));

    let mediana;
    const meio = Math.floor(N / 2);
    if (N % 2 === 0) {
      mediana = (valores[meio - 1] + valores[meio]) / 2;
    } else {
      mediana = valores[meio];
    }
    mediana = parseFloat(mediana.toFixed(4));

    const frequencias = {};
    let maxFreq = 0;
    valores.forEach(v => {
      frequencias[v] = (frequencias[v] || 0) + 1;
      if (frequencias[v] > maxFreq) maxFreq = frequencias[v];
    });
    let modas = [];
    if (maxFreq > 1) {
      modas = Object.keys(frequencias).filter(k => frequencias[k] === maxFreq).map(Number);
    }
    const resultadoModa = modas.length === 0 ? "Amodal" : modas;

    // Dispersão Populacional (Divisor: N absoluto)
    const somaDesviosQuadrado = valores.reduce((acc, val) => acc + Math.pow(val - media, 2), 0);
    const variancia = parseFloat((somaDesviosQuadrado / N).toFixed(4));
    const desvioPadrao = parseFloat(Math.sqrt(variancia).toFixed(4));
    const cv = media > 0 ? parseFloat(((desvioPadrao / media) * 100).toFixed(4)) : 0;

    // Geração da tabela auxiliar para o front
    const tabelaFrequencias = [];
    let limiteInferior = valorMin;
    let acumulado = 0;

    for (let i = 0; i < numeroClasses; i++) {
      const limiteSuperior = parseFloat((limiteInferior + amplitudeClasse).toFixed(4));
      const elementosNaClasse = valores.filter(v => i === numeroClasses - 1 ? (v >= limiteInferior && v <= limiteSuperior) : (v >= limiteInferior && v < limiteSuperior));
      
      const freqAbsoluta = elementosNaClasse.length;
      acumulado += freqAbsoluta;
      const pontoMedio = parseFloat(((limiteInferior + limiteSuperior) / 2).toFixed(4));

      tabelaFrequencias.push({
        classe: i + 1,
        intervalo: `${limiteInferior.toFixed(2)} ├ ${limiteSuperior.toFixed(2)}`,
        fi: freqAbsoluta,
        fr: parseFloat(((freqAbsoluta / N) * 100).toFixed(4)),
        Fac: acumulado,
        FacPorcentagem: parseFloat(((acumulado / N) * 100).toFixed(4)),
        xi: pontoMedio,
        xi2: parseFloat(Math.pow(pontoMedio, 2).toFixed(4))
      });
      limiteInferior = limiteSuperior;
    }

    const ramosFolhas = {};
    valoresBrutos.forEach(v => {
      const numStr = Math.floor(v).toString();
      let ramo = "0", folha = numStr;
      if (numStr.length > 1) { ramo = numStr.slice(0, -1); folha = numStr.slice(-1); }
      if (!ramosFolhas[ramo]) ramosFolhas[ramo] = [];
      ramosFolhas[ramo].push(Number(folha));
    });
    const diagramaRamosFolhas = Object.keys(ramosFolhas).map(ramo => ({ ramo: Number(ramo), folhas: ramosFolhas[ramo].sort((a, b) => a - b) }));

    return {
      tipoDados: "Populacional (Dados Brutos)",
      dadosGerais: { totalElementos: N, amplitudeTotal, numeroClasses, amplitudeClasse, media, mediana, moda: resultadoModa, variancia, desvioPadrao, coeficienteVariacao: cv },
      tabelaFrequencias,
      diagramaRamosFolhas
    };
  }
}
export default PopulacionalNaoAgrupado;