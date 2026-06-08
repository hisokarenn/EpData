import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Linking } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useCachedFetch } from '../../hooks/useCachedFetch.js'; // Importa o otimizador do MVC
import styles from './Aulas.styles.js';

const AulasScreen = ({ navigation }) => {
  // Consome dinamicamente os dados reais da API do backend
  const { data: modulos, loading, error } = useCachedFetch('/aprendizado/aulas');

  const [aulaSelecionada, setAulaSelecionada] = useState(null);

  useEffect(() => {

    if (
      modulos &&
      modulos.length > 0 &&
      !aulaSelecionada
    ) {

      setAulaSelecionada(
        modulos[0]
      );

    }

  }, [modulos]);

  const abrirVideo = async (url) => {

    if (!url) {
      return;
    }

    try {

      const supported =
        await Linking.canOpenURL(url);

      if (supported) {
        await Linking.openURL(url);
      }

    } catch (error) {

      console.log(
        'Erro ao abrir vídeo:',
        error
      );

    }
  };

  return (
    <View style={styles.container}>
      {/* Header Unificado com Seta de Voltar para a Home */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.navigate('MainApp', { screen: 'HomeTab' })}>
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Módulos e Aulas</Text>

        <TouchableOpacity style={styles.iconButton}>
          <Feather name="bookmark" size={20} color="#4A9F43" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* Player de Vídeo Simulador (Card Principal do Design) */}
        <View style={styles.videoCard}>
          <MaterialCommunityIcons
            name="play-circle"
            size={54}
            color="#ffffff"
          />

          <Text style={styles.videoTag}>
            {aulaSelecionada?.duration}
          </Text>

          <Text style={styles.videoTitle}>
            {aulaSelecionada?.title ||
              "Selecione um módulo abaixo"}
          </Text>

        </View>

        {/* Seção de Conteúdo da Playlist */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Conteúdo do Curso</Text>
            <View style={styles.sectionLine} />
          </View>

          {/* Tratamento visual de Carregamento e Erros de Conexão */}
          {loading && <ActivityIndicator size="large" color="#4A9F43" style={{ marginTop: 20 }} />}

          {error && (
            <Text style={[styles.aulaTitle, { color: '#8B0000', textAlign: 'center', marginTop: 10 }]}>
              {error}
            </Text>
          )}

          {!loading &&
            !error &&
            Array.isArray(modulos) &&
            modulos.map((aula) => (
              <TouchableOpacity
                key={aula.id}
                style={[
                  styles.aulaItem,
                  aula.watched && styles.aulaItemWatched,
                  aulaSelecionada?.id === aula.id &&
                  styles.aulaSelecionada
                ]}
                activeOpacity={0.8}
                onPress={() => {
                  setAulaSelecionada(aula);
                  abrirVideo(aula.videoUrl);
                }}
              >
                <View style={styles.aulaInfo}>
                  <MaterialCommunityIcons
                    name={aula.watched ? "checkbox-marked-circle" : "play-circle-outline"}
                    size={22}
                    color={aula.watched ? "#4A9F43" : "#666666"}
                    style={styles.aulaIcon}
                  />
                  <View style={styles.textContainer}>
                    <Text
                      style={[
                        styles.aulaTitle,
                        aula.watched &&
                        styles.aulaTitleWatched,
                        aulaSelecionada?.id === aula.id &&
                        styles.aulaTitleSelecionada
                      ]}
                    >
                      {aula.title}
                    </Text>

                    <Text style={styles.aulaDuration}>
                      {aula.duration}
                    </Text>
                  </View>
                </View>

                <Feather
                  name={
                    aulaSelecionada?.id === aula.id
                      ? "play-circle"
                      : aula.watched
                        ? "refresh-cw"
                        : "chevron-right"
                  }
                  size={16}
                  color={
                    aulaSelecionada?.id === aula.id
                      ? "#4A9F43"
                      : "#999999"
                  }
                />
              </TouchableOpacity>
            ))}
        </View>

      </ScrollView>
    </View>
  );
};

export default AulasScreen;