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
    paddingHorizontal: 20,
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
  tableWrapper: {
    borderWidth: 1,
    borderColor: '#76B672',
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  tableContainer: {
    padding: 8,
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#1B4332', // Diferenciação visual para dispersão
    borderRadius: 8,
    paddingVertical: 12,
  },
  headerCell: {
    fontFamily: 'Poppins-Bold',
    fontSize: 12,
    color: '#ffffff',
    textAlign: 'center',
  },
  tableBodyRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    alignItems: 'center',
  },
  bodyCell: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#555555',
    textAlign: 'center',
  },
  tableTotalRow: {
    flexDirection: 'row',
    backgroundColor: '#FDFCF0',
    paddingVertical: 14,
    borderTopWidth: 2,
    borderTopColor: '#D4A373',
    alignItems: 'center',
  },
  totalCell: {
    fontFamily: 'Poppins-Bold',
    fontSize: 12,
    color: '#1B4332',
    textAlign: 'center',
  },
  legendContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#D4A373', // Cor bronze para simbolizar cálculos
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 10,
  },
  legendText: {
    flex: 1,
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#555555',
    lineHeight: 18,
  },
  legendBold: {
    fontFamily: 'Poppins-Bold',
    color: '#333333',
  },
});

export default styles;