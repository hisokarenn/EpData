import { StyleSheet, StatusBar } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: StatusBar.currentHeight || 44,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#76B672',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: '#333333',
    textAlign: 'center',
    marginRight: 40,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 40,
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
    fontSize: 14,
    color: '#333333',
    marginRight: 12,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  diagramWrapper: {
    backgroundColor: '#FAF7F0', // Tom creme sutil do EpData
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8C581',
    padding: 16,
    overflow: 'hidden',
  },
  diagramHeader: {
    flexDirection: 'row',
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E8C581',
    marginBottom: 12,
  },
  ramoHeaderLabel: {
    width: 60,
    fontFamily: 'Poppins-Bold',
    fontSize: 12,
    color: '#A06A28',
    textAlign: 'center',
  },
  folhaHeaderLabel: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: 12,
    color: '#A06A28',
    paddingLeft: 16,
  },
  diagramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  ramoContainer: {
    width: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ramoValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: '#1B4332', // Contraste forte no Ramo
  },
  verticalDivider: {
    width: 2,
    height: 32,
    backgroundColor: '#76B672', // Traço vertical clássico do diagrama
  },
  folhasContainer: {
    flex: 1,
    paddingLeft: 20,
    justifyContent: 'center',
  },
  folhasValue: {
    fontFamily: 'Poppins-Regular',
    fontSize: 16,
    color: '#555555',
    letterSpacing: 1, // Reforça o distanciamento uniforme entre os números
  },
  explanationBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#76B672',
  },
  explTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 13,
    color: '#333333',
    marginBottom: 4,
  },
  explText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#555555',
    lineHeight: 18,
  },
  exampleCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#E8C581',
    borderRadius: 8,
    padding: 10,
    marginTop: 12,
    alignItems: 'flex-start',
  },
  exampleText: {
    flex: 1,
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#A06A28',
    lineHeight: 16,
  },
  bold: {
    fontFamily: 'Poppins-Bold',
  },
  infoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    opacity: 0.5,
  },
  infoFooterText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 10,
    color: '#1B4332',
    marginLeft: 4,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF7E6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    gap: 8
  },

  warning: {
    flex: 1,
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#A06A28'
  },
});

export default styles;