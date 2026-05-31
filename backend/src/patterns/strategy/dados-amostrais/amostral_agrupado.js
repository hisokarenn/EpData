import EstatisticaStrategy from '../estatistica.strategy.js';

/**
 * Estratégia: Dados Amostrais Agrupados em Classes
 * Recebe a matrix crua do banco (N linhas x 1 coluna com valores numéricos),
 * aplica Sturges para montar as classes e calcula com divisor (n-1) de Bessel.
 */
class AmostralAgrupado extends EstatisticaStrategy {
  executar(matrixDados) {
    // 1. Achatar a matrix em vetor de valores brutos
    const valoresBrutos = matrixDados.flatMap(linha => linha).filter(v => v !== undefined && v !== null);
    if (valoresBrutos.length === 0) throw new Error("Dataset amostral agrupado vazio.");

    const valores = [...valoresBrutos].sort((a, b) => a - b);
    const n = valores.length;

    // 2. Sturges: número de classes e amplitude
    const valorMin = valores[0];
    const valorMax = valores[n - 1];
    const amplitudeTotal = parseFloat((valorMax - valorMin).toFixed(4));
    const numeroClasses = n > 1 ? Math.round(1 + 3.322 * Math.log10(n)) : 1;
    const h = numeroClasses > 0 ? parseFloat((amplitudeTotal / numeroClasses).toFixed(4)) : amplitudeTotal;

    // 3. Montar as classes com fi, xi, li, ls
    const classes = [];
    let limiteInferior = valorMin;
    let acumulado = 0;

    for (let i = 0; i < numeroClasses; i++) {
      const limiteSuperior = parseFloat((limiteInferior + h).toFixed(4));
      const isUltimaClasse = i === numeroClasses - 1;

      const elementosNaClasse = valores.filter(v =>
        isUltimaClasse
          ? v >= limiteInferior && v <= limiteSuperior
          : v >= limiteInferior && v < limiteSuperior
      );

      const fi = elementosNaClasse.length;
      acumulado += fi;
      const xi = parseFloat(((limiteInferior + limiteSuperior) / 2).toFixed(4));

      classes.push({
        li: limiteInferior,
        ls: limiteSuperior,
        fi,
        xi,
        Fac: acumulado
      });

      limiteInferior = limiteSuperior;
    }

    // 4. Filtrar classes vazias (podem aparecer em datasets pequenos com Sturges)
    const classesValidas = classes.filter(c => c.fi > 0);
    if (classesValidas.length === 0) throw new Error("Nenhuma classe com dados foi gerada.");

    // Recalcular Fac após filtro
    let fac = 0;
    classesValidas.forEach(c => { fac += c.fi; c.Fac = fac; });

    const nTotal = classesValidas.reduce((s, c) => s + c.fi, 0);

    // 5. Média ponderada
    const somaPonderada = classesValidas.reduce((s, c) => s + c.xi * c.fi, 0);
    const media = parseFloat((somaPonderada / nTotal).toFixed(4));

    // 6. Mediana interpolada amostral (L1 + ((n/2 - Fac_ant) / fi) * h)
    const posicaoMediana = nTotal / 2;
    const idxMed = classesValidas.findIndex(c => c.Fac >= posicaoMediana);
    const classeMediana = classesValidas[idxMed];
    const FacAntMed = idxMed > 0 ? classesValidas[idxMed - 1].Fac : 0;
    const mediana = parseFloat((
      classeMediana.li + ((posicaoMediana - FacAntMed) / classeMediana.fi) * (classeMediana.ls - classeMediana.li)
    ).toFixed(4));

    // 7. Moda de Czuber amostral
    let maxFi = -1, idxModal = 0;
    classesValidas.forEach((c, idx) => { if (c.fi > maxFi) { maxFi = c.fi; idxModal = idx; } });
    const classeModal = classesValidas[idxModal];
    const fiAnt = idxModal > 0 ? classesValidas[idxModal - 1].fi : 0;
    const fiPost = idxModal < classesValidas.length - 1 ? classesValidas[idxModal + 1].fi : 0;
    const d1 = classeModal.fi - fiAnt;
    const d2 = classeModal.fi - fiPost;
    const moda = (d1 + d2) > 0
      ? parseFloat((classeModal.li + (d1 / (d1 + d2)) * (classeModal.ls - classeModal.li)).toFixed(4))
      : classeModal.xi;

    // 8. Dispersão amostral (divisor n-1, Correção de Bessel)
    let somaDesviosPonderados = 0;
    const tabelaFrequencias = classesValidas.map((item, index) => {
      const desvio = item.xi - media;
      const fiDesvioQ = item.fi * Math.pow(desvio, 2);
      somaDesviosPonderados += fiDesvioQ;

      return {
        classe: index + 1,
        intervalo: `${item.li.toFixed(2)} ├ ${item.ls.toFixed(2)}`,
        fi: item.fi,
        fr: parseFloat(((item.fi / nTotal) * 100).toFixed(4)),
        Fac: item.Fac,
        FacPorcentagem: parseFloat(((item.Fac / nTotal) * 100).toFixed(4)),
        xi: item.xi,
        xi2: parseFloat(Math.pow(item.xi, 2).toFixed(4))
      };
    });

    const variancia = nTotal > 1 ? parseFloat((somaDesviosPonderados / (nTotal - 1)).toFixed(4)) : 0;
    const desvioPadrao = parseFloat(Math.sqrt(variancia).toFixed(4));
    const cv = media > 0 ? parseFloat(((desvioPadrao / media) * 100).toFixed(4)) : 0;

    return {
      tipoDados: "Amostral (Agrupados em Classes)",
      dadosGerais: {
        totalElementos: nTotal,
        amplitudeTotal,
        numeroClasses: classesValidas.length,
        amplitudeClasse: h,
        media,
        mediana,
        moda: `${moda} (Czuber)`,
        variancia,
        desvioPadrao,
        coeficienteVariacao: cv
      },
      tabelaFrequencias
    };
  }
}

export default AmostralAgrupado;
