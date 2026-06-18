import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';

import { useDatasetController } from '../../hooks/useDatasetController.js';
import { getRamosFolhas } from '../../services/dataset.service.js';

import styles from './RamosEFolhas.styles.js';


const RamosEFolhasScreen = ({ navigation }) => {

  const [ramosEFolhas, setRamosEFolhas] = useState([]);
  const [infoRamosFolhas, setInfoRamosFolhas] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const { datasetAtivo } = useDatasetController();


  const carregarRamosFolhas = async () => {

    if (!datasetAtivo?.id) {
      setIsLoading(false);
      return;
    }

    try {

      setIsLoading(true);

      const data = await getRamosFolhas(datasetAtivo.id);

      console.log(
        "DIAGRAMA RECEBIDO:",
        JSON.stringify(data.diagramaRamosFolhas, null, 2)
      );

      setRamosEFolhas(
        data.diagramaRamosFolhas || []
      );

      setInfoRamosFolhas(
        data.infoRamosFolhas || null
      );

    } catch (error) {

      console.log("ERRO COMPLETO:", error);

      let mensagem = "Não foi possível gerar o diagrama.";

      if (error.response) {

        mensagem =
          error.response.data?.message ||
          `Erro ${error.response.status}`;

      } else if (error.message) {

        mensagem = error.message;

      }

      Alert.alert("Erro", mensagem);

      setRamosEFolhas([]);
      setInfoRamosFolhas(null);

    } finally {

      setIsLoading(false);

    }

  };


  useEffect(() => {

    carregarRamosFolhas();

  }, [datasetAtivo]);


  return (

    <View style={styles.container}>

      <View style={styles.header}>

        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >

          <Feather
            name="arrow-left"
            size={24}
            color="#4A9F43"
          />

        </TouchableOpacity>


        <Text style={styles.headerTitle}>
          Ramos e Folhas
        </Text>


        <View style={{ width: 40 }} />

      </View>


      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >

        <View style={styles.sectionContainer}>

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Exploração Bidimensional do Dataset
            </Text>

            <View style={styles.sectionLine} />

          </View>


          {infoRamosFolhas?.amostra && (

            <View style={styles.warningBox}>

              <Feather
                name="info"
                size={16}
                color="#A06A28"
              />

              <Text style={styles.warning}>
                Exibindo amostra dos primeiros {infoRamosFolhas.elementosExibidos} elementos de um total de {infoRamosFolhas.totalElementos} registros. Exemplo: se o registro for 12.283984 o ramo irá mostrar 12 | 2 (apenas a primeira casa decimal).
              </Text>

            </View>

          )}


          {isLoading ? (

            <View style={{ padding: 40, alignItems: 'center' }}>

              <ActivityIndicator
                size="large"
                color="#4A9F43"
              />

              <Text
                style={{
                  fontFamily: 'Poppins-Regular',
                  color: '#555',
                  marginTop: 12
                }}
              >
                Gerando diagrama...
              </Text>

            </View>


          ) : ramosEFolhas.length === 0 ? (

            <View style={{ padding: 20, alignItems: 'center' }}>

              <Feather
                name="alert-circle"
                size={32}
                color="#D4A373"
              />

              <Text
                style={{
                  fontFamily: 'Poppins-Regular',
                  color: '#555',
                  marginTop: 8,
                  textAlign: 'center'
                }}
              >
                Nenhum dado disponível para gerar o diagrama.
              </Text>

            </View>


          ) : (

            <View style={styles.diagramWrapper}>

              <View style={styles.diagramHeader}>

                <Text style={styles.ramoHeaderLabel}>
                  Ramo
                </Text>

                <Text style={styles.folhaHeaderLabel}>
                  Folhas
                </Text>

              </View>


              {ramosEFolhas.map((item, index) => (

                <View
                  key={`${item.ramo}-${index}`}
                  style={styles.diagramRow}
                >

                  <View style={styles.ramoContainer}>

                    <Text style={styles.ramoValue}>
                      {item.ramo}
                    </Text>

                  </View>


                  <View style={styles.verticalDivider} />


                  <View style={styles.folhasContainer}>

                    <Text style={styles.folhasValue}>
                      {item.folhas.join('  ')}
                    </Text>

                  </View>

                </View>

              ))}

            </View>

          )}

        </View>


        <View style={styles.sectionContainer}>

          <View style={styles.sectionHeader}>

            <Text style={styles.sectionTitle}>
              Entendimento do Modelo
            </Text>

            <View style={styles.sectionLine} />

          </View>


          <View style={styles.explanationBox}>

            <Text style={styles.explTitle}>
              Como ler este diagrama?
            </Text>


            <Text style={styles.explText}>
              O <Text style={styles.bold}>Ramo</Text> representa a parte principal do número e a <Text style={styles.bold}>Folha</Text> representa o último dígito.

              {'\n\n'}

              Em números decimais, a separação indica a divisão entre a parte inteira e decimal.
            </Text>


            <View style={styles.exampleCard}>

              <Feather
                name="eye"
                size={14}
                color="#A06A28"
              />


              <Text style={styles.exampleText}>

                <Text style={styles.bold}>
                  Exemplo:
                </Text>

                {' '}2 | 5 significa 2.5.

                {'\n'}

                Em dados inteiros:

                {' '}2 | 5 significa 25.

              </Text>

            </View>


          </View>

        </View>

      </ScrollView>

    </View>

  );

};


export default RamosEFolhasScreen;