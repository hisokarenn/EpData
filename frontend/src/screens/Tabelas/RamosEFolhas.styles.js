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
    paddingHorizontal: scale(24),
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
  diagramWrapper: {
    backgroundColor: '#FAF7F0',
    borderRadius: scale(16),
    borderWidth: 1,
    borderColor: '#E8C581',
    padding: scale(16),
    overflow: 'hidden',
  },
  diagramHeader: {
    flexDirection: 'row',
    paddingBottom: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#E8C581',
    marginBottom: verticalScale(12),
  },
  ramoHeaderLabel: {
    width: scale(60),
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(12),
    color: '#A06A28',
    textAlign: 'center',
  },
  folhaHeaderLabel: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(12),
    color: '#A06A28',
    paddingLeft: scale(16),
  },
  diagramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(6),
  },
  ramoContainer: {
    width: scale(60),
    alignItems: 'center',
    justifyContent: 'center',
  },
  ramoValue: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(18),
    color: '#1B4332',
  },
  verticalDivider: {
    width: scale(2),
    height: verticalScale(32),
    backgroundColor: '#76B672',
  },
  folhasContainer: {
    flex: 1,
    paddingLeft: scale(20),
    justifyContent: 'center',
  },
  folhasValue: {
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(16),
    color: '#555555',
    letterSpacing: 1,
  },
  explanationBox: {
    backgroundColor: '#F8F9FA',
    borderRadius: scale(12),
    padding: scale(16),
    borderLeftWidth: scale(4),
    borderLeftColor: '#76B672',
  },
  explTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(13),
    color: '#333333',
    marginBottom: verticalScale(4),
  },
  explText: {
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(12),
    color: '#555555',
    lineHeight: verticalScale(18),
  },
  exampleCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#E8C581',
    borderRadius: scale(8),
    padding: scale(10),
    marginTop: verticalScale(12),
    alignItems: 'flex-start',
  },
  exampleText: {
    flex: 1,
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(11),
    color: '#A06A28',
    lineHeight: verticalScale(16),
  },
  bold: {
    fontFamily: 'Poppins-Bold',
  },
  infoFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(8),
    opacity: 0.5,
  },
  infoFooterText: {
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(10),
    color: '#1B4332',
    marginLeft: scale(4),
  },
});

export default styles;