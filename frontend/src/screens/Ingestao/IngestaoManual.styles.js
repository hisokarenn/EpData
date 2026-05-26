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
  scrollContent: {
    paddingHorizontal: scale(24),
    paddingTop: verticalScale(24),
    paddingBottom: verticalScale(40),
  },
  inputContainer: {
    marginBottom: verticalScale(24),
  },
  inputLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: fontScale(13),
    color: '#555555',
    marginBottom: verticalScale(10),
    lineHeight: verticalScale(18),
  },
  textArea: {
    fontFamily: 'Poppins-Regular',
    width: '100%',
    height: verticalScale(220), // Escalado dinamicamente para não engolir a tela em celulares pequenos
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: scale(14),
    padding: scale(16),
    fontSize: fontScale(13),
    backgroundColor: '#fafafa',
    color: '#333333',
  },
  textAreaDisabled: {
    backgroundColor: '#eeeeee',
    color: '#888888',
    borderColor: '#cccccc',
  },
  buttonSalvar: {
    backgroundColor: '#4A9F43',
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