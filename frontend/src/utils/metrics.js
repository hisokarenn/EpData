import { Dimensions, PixelRatio } from 'react-native';

// Pega a largura e altura reais da tela do celular em uso
const { width, height } = Dimensions.get('window');

// Medidas base (geralmente usamos o tamanho de um celular médio como referência)
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

/**
 * Escala elementos horizontais (Larguras, Margens laterais)
 */
export const scale = (size) => (width / guidelineBaseWidth) * size;

/**
 * Escala elementos verticais (Alturas, Margens superior/inferior)
 */
export const verticalScale = (size) => (height / guidelineBaseHeight) * size;

/**
 * Escala o tamanho das fontes respeitando a configuração de acessibilidade do usuário
 */
export const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;
export const fontScale = (size) => size * PixelRatio.getFontScale();

export default {
  width,
  height,
  scale,
  verticalScale,
  moderateScale,
  fontScale,
};