import EstatisticaStrategy from '../estatistica.strategy.js';

class RamosFolhasStrategy extends EstatisticaStrategy {

    executar(dados) {

        const valoresOriginais = dados
            .flatMap(linha => linha)
            .map(Number)
            .filter(v => !isNaN(v));


        const totalElementos = valoresOriginais.length;


        // LIMITAÇÃO VISUAL DO DIAGRAMA
        const limiteVisualizacao = 20;


        const valores = valoresOriginais
            .slice(0, limiteVisualizacao)
            .sort((a, b) => a - b);

        console.log("TOTAL DATASET:", totalElementos);

        console.log(
            "VALORES USADOS NO DIAGRAMA:",
            valores
        );

        const ramosFolhas = {};


        valores.forEach(valor => {

            const texto = valor.toString();

            let ramo;
            let folha;


            if (texto.includes(".")) {

                const partes = texto.split(".");

                ramo = Number(partes[0]);

                // primeira casa decimal
                folha = Number(partes[1][0]);


            } else {


                if (texto.length === 1) {

                    ramo = 0;
                    folha = Number(texto);


                } else {

                    ramo = Number(texto.slice(0, -1));
                    folha = Number(texto.slice(-1));

                }

            }



            if (!ramosFolhas[ramo]) {

                ramosFolhas[ramo] = [];

            }


            ramosFolhas[ramo].push(folha);


        });



        return {

            diagramaRamosFolhas:

                Object.keys(ramosFolhas)
                    .map(ramo => ({

                        ramo: Number(ramo),

                        folhas:
                            ramosFolhas[ramo]
                                .sort((a, b) => a - b)

                    }))
                    .sort((a, b) => a.ramo - b.ramo),


            infoRamosFolhas: {

                totalElementos,

                elementosExibidos: valores.length,

                amostra:
                    totalElementos > limiteVisualizacao

            }

        };


    }

}


export default RamosFolhasStrategy;