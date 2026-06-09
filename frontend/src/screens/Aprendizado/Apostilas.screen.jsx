import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useCachedFetch } from '../../hooks/useCachedFetch.js';
import styles from './Apostilas.styles.js';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const ApostilasScreen = ({ navigation }) => {
  const { data: apostilas, loading, error } =
    useCachedFetch('/aprendizado/apostilas');

  const BASE_URL =
    process.env.EXPO_PUBLIC_API_URL || 'http://192.168.1.110:3000';

  // ABRIR PDF NO NAVEGADOR
  const abrirPdf = async (arquivoUrl) => {
    try {
      const urlCompleta = `${BASE_URL}${arquivoUrl}`;
      await Linking.openURL(urlCompleta);
    } catch (error) {
      console.log('Erro ao abrir PDF:', error);
    }
  };

  // BAIXAR PDF CORRIGIDO
  const baixarPdf = async (apostila) => {
    try {
      if (!apostila?.fileUrl) {
        Alert.alert('Erro', 'Arquivo inválido');
        return;
      }

      const url = `${BASE_URL}${apostila.fileUrl}`;

      console.log('URL PDF:', url);

      const destino =
        FileSystem.cacheDirectory + `apostilas/${apostila.title}.pdf`;

      const resultado = await FileSystem.downloadAsync(url, destino);

      console.log('Download OK:', resultado.uri);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(resultado.uri);
      }
    } catch (error) {
      console.error('Erro download:', error);
      Alert.alert('Erro', 'Falha ao baixar PDF');
    }
  };

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() =>
            navigation.navigate('MainApp', { screen: 'HomeTab' })
          }
        >
          <Feather name="arrow-left" size={24} color="#4A9F43" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Material de Apoio</Text>

        <TouchableOpacity style={styles.iconButton}>
          <Feather name="download-cloud" size={20} color="#4A9F43" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* CARD INFO */}
        <View style={styles.infoCard}>
          <View style={styles.infoCardTextContainer}>
            <Text style={styles.infoCardTitle}>Leitura Ativa</Text>
            <Text style={styles.infoCardSubtitle}>
              Estude no seu ritmo com PDFs e roteiros estruturados.
            </Text>
          </View>

          <MaterialCommunityIcons
            name="book-open-page-variant"
            size={40}
            color="#4A9F43"
          />
        </View>

        {/* LISTA */}
        <View style={styles.sectionContainer}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Apostilas e PDFs</Text>
            <View style={styles.sectionLine} />
          </View>

          {loading && (
            <ActivityIndicator size="large" color="#4A9F43" />
          )}

          {error && (
            <Text style={{ color: 'red', textAlign: 'center' }}>
              {error}
            </Text>
          )}

          {!loading &&
            !error &&
            Array.isArray(apostilas) &&
            apostilas.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.materialItem,
                  item.read && styles.materialItemRead,
                ]}
                onPress={() => baixarPdf(item)}
              >
                <View style={styles.materialInfo}>
                  <MaterialCommunityIcons
                    name="file-pdf-box"
                    size={32}
                    color={item.read ? '#4A9F43' : '#D11A2A'}
                    style={styles.materialIcon}
                  />

                  <View style={styles.textContainer}>
                    <Text style={styles.materialTitle}>
                      {item.title}
                    </Text>

                    {/* DESCRIÇÃO CORRIGIDA */}
                    <Text style={styles.materialDescription}>
                      {item.description}
                    </Text>

                    <Text style={styles.materialSize}>
                      {item.size}
                    </Text>
                  </View>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                    item.read
                      ? styles.badgeRead
                      : styles.badgeUnread,
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      item.read
                        ? styles.badgeTextRead
                        : styles.badgeTextUnread,
                    ]}
                  >
                    {item.read ? 'Lido' : 'Baixar'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default ApostilasScreen;