import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path, G } from 'react-native-svg';
import { Stack } from 'expo-router';

const { width, height } = Dimensions.get('window');

const backgroundColor = '#7CB342';
const textAndBorderColor = '#7CB342';
const exitButtonColor = '#D32F2F';

export default function WelcomeScreen() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={styles.containerMarcaDagua}>
        <MaterialCommunityIcons 
          name="chart-bell-curve-cumulative" 
          size={800} 
          color="rgba(255, 255, 255, 0.1)" 
        />
      </View>

      <View style={styles.secaoSuperior}>
        <View style={styles.containerLogo}>
          <MaterialCommunityIcons name="chart-timeline-variant-shimmer" size={100} color="white" />
          <View style={styles.badgeSeta}>
            <MaterialCommunityIcons name="arrow-up" size={30} color="white" />
          </View>
        </View>
        <Text style={styles.tituloApp}>EpData</Text>
      </View>

      <View style={styles.secaoInferior}>
        <Svg
          height={height * 0.4}
          width={width}
          viewBox={`0 0 ${width} 260`}
          style={styles.curvaSvg}
        >
          <G>
            <Path
              d={`M0,130 Q${width / 2},20 ${width},130 L${width},300 L0,300 Z`}
              fill="white"
            />
          </G>
        </Svg>

        <View style={styles.containerBotoes}>
          <TouchableOpacity 
            activeOpacity={0.7}
            style={styles.botaoComecar}
            onPress={() => console.log('COMEÇAR')}
          >
            <Text style={styles.textoBotaoComecar}>COMEÇAR</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.botaoSair}
            onPress={() => console.log('SAIR')}
          >
            <Text style={styles.textoBotaoSair}>SAIR</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: backgroundColor,
  },
  containerMarcaDagua: {
    position: 'absolute',
    top: -400,
    left: -100,
  },
  secaoSuperior: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -height * 0.1,
  },
  containerLogo: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 5,
    borderColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeSeta: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  tituloApp: {
    fontSize: 42,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 20,
    letterSpacing: 1.2,
  },
  secaoInferior: {
    position: 'absolute',
    bottom: 0,
    width: width,
    height: height * 0.35,
    justifyContent: 'flex-end',
  },
  curvaSvg: {
    position: 'absolute',
    bottom: 0,
  },
  containerBotoes: {
    alignItems: 'center',
    width: '100%',
    paddingBottom: 50,
  },
  botaoComecar: {
    borderWidth: 2,
    borderColor: textAndBorderColor,
    width: width * 0.7,
    height: 55,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
    backgroundColor: 'transparent',
    marginBottom: 15,
  },
  textoBotaoComecar: {
    color: textAndBorderColor,
    fontSize: 18,
    fontWeight: 'bold',
  },
  botaoSair: {
    padding: 10,
  },
  textoBotaoSair: {
    color: exitButtonColor,
    fontSize: 16,
    fontWeight: 'bold',
  },
});