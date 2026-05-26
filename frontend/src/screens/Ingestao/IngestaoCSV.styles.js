import { StyleSheet, StatusBar } from 'react-native';
// Assumindo que o ficheiro metrics.js está na pasta utils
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
    marginRight: scale(8),
  },
  headerTitle: {
    flex: 1,
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(18),
    color: '#333333',
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(24),
  },
  uploadBox: {
    width: '100%',
    height: verticalScale(140), // A caixa de upload adapta a altura ao celular
    borderWidth: 2,
    borderColor: '#76B672',
    borderStyle: 'dashed',
    borderRadius: scale(16),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4FBF4',
    padding: scale(16),
    marginBottom: verticalScale(24),
  },
  uploadBoxDisabled: {
    borderColor: '#cccccc',
    backgroundColor: '#fafafa',
  },
  uploadBoxText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: fontScale(14),
    color: '#4A9F43',
    marginTop: verticalScale(10),
    textAlign: 'center',
  },
  uploadBoxTextDisabled: {
    color: '#999999',
  },
  activeDatasetCard: {
    width: '100%',
    backgroundColor: '#D8F3DC', 
    borderRadius: scale(16),
    padding: scale(16),
    borderWidth: 1,
    borderColor: '#76B672',
    flexDirection: 'row',
    alignItems: 'center',
  },
  fileIconWrapper: {
    marginRight: scale(12),
  },
  fileMetaContainer: {
    flex: 1,
    marginRight: scale(8),
  },
  datasetLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: fontScale(11),
    color: '#40916C',
    marginBottom: verticalScale(2),
  },
  datasetName: {
    fontFamily: 'Poppins-Bold',
    fontSize: fontScale(14),
    color: '#1B4332',
    marginBottom: verticalScale(2),
  },
  datasetMeta: {
    fontFamily: 'Poppins-Regular',
    fontSize: fontScale(11),
    color: '#52B788',
  },
  deleteButton: {
    padding: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default styles;