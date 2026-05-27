import { StyleSheet, StatusBar } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: StatusBar.currentHeight || 44, // Garante que não corte na barra de notificações
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#76B672',
  },
  headerTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 18, // Reduzido de 22 para 18 (Padrão de Header unificado)
    color: '#333333',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 100, // Espaço extra para não sumir atrás da barra inferior (Tab Bar)
  },
  alertCard: {
    borderWidth: 1,
    borderColor: '#76B672',
    borderRadius: 16,
    padding: 20,
    marginBottom: 28,
    backgroundColor: '#ffffff',
  },
  alertTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 15, // Reduzido de 18 para 15
    color: '#333333',
    marginBottom: 6,
  },
  alertText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 13, // Reduzido de 14 para 13
    color: '#666666',
    lineHeight: 18,
  },
  sectionContainer: {
    marginBottom: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14, // Reduzido de 18 para 14
    color: '#333333',
    marginRight: 12,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#cccccc',
  },
  buttonCsv: {
    backgroundColor: '#4A9F43', // Tom de verde escuro do botão
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 12,
  },
  buttonManual: {
    backgroundColor: '#76B672', // Tom de verde médio do botão
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  buttonTextLight: {
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
    fontSize: 14, // Reduzido de 16 para 14
  },
  buttonCalculo: {
    backgroundColor: '#F7E3B5', // Tom amarelado/creme do Figma
    borderWidth: 1,
    borderColor: '#E8C581',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 22,
  },
  buttonTextDark: {
    fontFamily: 'Poppins-Bold',
    color: '#A06A28', // Tom marrom escuro do texto de cálculo
    fontSize: 14, // Reduzido de 16 para 14
  },
  calculoIconText: {
    fontFamily: 'Poppins-Bold',
    color: '#A06A28',
    fontSize: 16, // Reduzido de 18 para 16
  },
  buttonAprenderOutline: {
    borderWidth: 1,
    borderColor: '#D4A373', // Tom bronze/marrom do outline
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
    marginBottom: 12,
    backgroundColor: '#ffffff',
  },
  buttonTextAprender: {
    fontFamily: 'Poppins-SemiBold', // Peso médio limpo sem interferência do sistema
    color: '#555555',
    fontSize: 14, // Reduzido de 16 para 14
  },
  buttonAprenderGreenOutline: {
    borderWidth: 1,
    borderColor: '#4A9F43',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 20,
    paddingVertical: 18,
    backgroundColor: '#ffffff',
  },
});

export default styles;