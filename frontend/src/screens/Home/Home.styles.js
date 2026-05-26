import { StyleSheet, StatusBar } from 'react-native';
// Assumindo que o ficheiro metrics.js está na pasta utils na raiz do src
import { scale, verticalScale, fontScale } from '../../utils/metrics'; 

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: StatusBar.currentHeight || verticalScale(44), // Garante que não corte na barra de notificações
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(24), // Margem lateral responsiva
    paddingBottom: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#76B672',
  },
  headerTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(18), // Fonte responsiva
    color: '#333333',
  },
  scrollContent: {
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(100), // Espaço extra dinâmico para a Tab Bar
  },
  alertCard: {
    borderWidth: 1,
    borderColor: '#76B672',
    borderRadius: scale(16), // Curvatura adaptável
    padding: scale(20),
    marginBottom: verticalScale(28),
    backgroundColor: '#ffffff',
  },
  alertTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(15),
    color: '#333333',
    marginBottom: verticalScale(6),
  },
  alertText: {
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(13),
    color: '#666666',
    lineHeight: verticalScale(18),
  },
  sectionContainer: {
    marginBottom: verticalScale(28),
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  sectionTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(14),
    color: '#333333',
    marginRight: scale(12),
  },
  sectionLine: {
    flex: 1, // Já é totalmente responsivo
    height: 1,
    backgroundColor: '#cccccc',
  },
  buttonCsv: {
    backgroundColor: '#4A9F43',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: scale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(18),
    marginBottom: verticalScale(12),
  },
  buttonManual: {
    backgroundColor: '#76B672',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: scale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(18),
  },
  buttonTextLight: {
    fontFamily: 'Poppins-Bold',
    color: '#ffffff',
    fontSize: fontScale(14),
  },
  buttonCalculo: {
    backgroundColor: '#F7E3B5',
    borderWidth: 1,
    borderColor: '#E8C581',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: scale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(22), // O botão principal de cálculo manterá o destaque proporcional
  },
  buttonTextDark: {
    fontFamily: 'Poppins-Bold',
    color: '#A06A28',
    fontSize: fontScale(14),
  },
  calculoIconText: {
    fontFamily: 'Poppins-Bold',
    color: '#A06A28',
    fontSize: fontScale(16),
  },
  buttonAprenderOutline: {
    borderWidth: 1,
    borderColor: '#D4A373',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: scale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(18),
    marginBottom: verticalScale(12),
    backgroundColor: '#ffffff',
  },
  buttonTextAprender: {
    fontFamily: 'Poppins-SemiBold',
    color: '#555555',
    fontSize: fontScale(14),
  },
  buttonAprenderGreenOutline: {
    borderWidth: 1,
    borderColor: '#4A9F43',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: scale(14),
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(18),
    backgroundColor: '#ffffff',
  },
});

export default styles;