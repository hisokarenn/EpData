import { StyleSheet, StatusBar } from 'react-native';
import { scale, verticalScale, fontScale } from '../../utils/metrics';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: StatusBar.currentHeight || verticalScale(44),
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(16),
    paddingBottom: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#76B672',
  },
  backButton: {
    padding: scale(8),
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(18),
    color: '#333333',
    textAlign: 'center',
    marginRight: scale(40),
  },
  scrollContent: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(40),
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
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  tableWrapper: {
    borderWidth: 1,
    borderColor: '#76B672',
    borderRadius: scale(12),
    backgroundColor: '#ffffff',
  },
  tableContainer: {
    padding: scale(8),
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#76B672',
    borderRadius: scale(8),
    paddingVertical: verticalScale(12),
  },
  headerCell: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(13),
    color: '#ffffff',
    textAlign: 'center',
  },
  tableBodyRow: {
    flexDirection: 'row',
    paddingVertical: verticalScale(14),
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    alignItems: 'center',
  },
  bodyCell: {
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(12),
    color: '#555555',
    textAlign: 'center',
  },
  tableTotalRow: {
    flexDirection: 'row',
    backgroundColor: '#FDFCF0',
    paddingVertical: verticalScale(14),
    borderTopWidth: scale(2),
    borderTopColor: '#E8C581',
    alignItems: 'center',
  },
  totalCell: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(13),
    color: '#A06A28',
    textAlign: 'center',
  },
  legendContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: scale(14),
    padding: scale(16),
    borderLeftWidth: scale(4),
    borderLeftColor: '#76B672',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: verticalScale(14),
  },
  bullet: {
    width: scale(8),
    height: scale(8),
    borderRadius: scale(4),
    marginTop: verticalScale(6),
    marginRight: scale(10),
  },
  legendText: {
    flex: 1,
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(12),
    color: '#555555',
    lineHeight: verticalScale(18),
  },
  legendBold: {
    fontFamily: 'Poppins-Bold',
    color: '#333333',
  },
});

export default styles;