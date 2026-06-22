import { StyleSheet, StatusBar } from 'react-native';

export default StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FDF8',
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FDF8',
  },

  /* ── Header ── */
  header: {
    paddingTop: StatusBar.currentHeight ? StatusBar.currentHeight + 8 : 52,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0F0DC',
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#F4FAF3',
  },

  headerTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: 18,
    color: '#1B4332',
    flex: 1,
    textAlign: 'center',
  },

  editIconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    backgroundColor: '#F4FAF3',
  },

  /* ── Scroll ── */
  scrollContent: {
    padding: 20,
    paddingBottom: 50,
    gap: 16,
  },

  /* ── Identity Card ── */
  identityCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1.5,
    borderColor: '#76B672',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },

  identityIconArea: {
    width: 60,
    height: 60,
    backgroundColor: '#E8F5E9',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  identityInfo: {
    flex: 1,
    justifyContent: 'center',
  },

  datasetNameText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 16,
    color: '#1B4332',
    marginBottom: 8,
    lineHeight: 22,
  },

  nameInput: {
    fontFamily: 'Poppins-Bold',
    fontSize: 16,
    color: '#1B4332',
    borderBottomWidth: 2,
    borderBottomColor: '#4A9F43',
    paddingVertical: 4,
    marginBottom: 8,
  },

  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },

  badgeSource: {
    backgroundColor: '#D8F3DC',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },

  badgeText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11,
    color: '#2D6A4F',
  },

  badgeCount: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F4FAF3',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: '#B7E4C7',
  },

  badgeCountText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 11,
    color: '#40916C',
  },

  /* ── Values Section ── */
  valuesSection: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E0F0DC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },

  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  sectionTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    color: '#1B4332',
  },

  sectionHint: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#888',
  },

  dataInput: {
    fontFamily: 'Poppins-Regular',
    fontSize: 13,
    color: '#333',
    minHeight: 180,
    maxHeight: 320,
    borderRadius: 12,
    padding: 14,
    lineHeight: 22,
    borderWidth: 1.5,
  },

  dataInputReadOnly: {
    backgroundColor: '#F4FAF3',
    borderColor: '#D8EFD6',
    color: '#444',
  },

  dataInputEditable: {
    backgroundColor: '#FFFDE7',
    borderColor: '#F9A825',
    color: '#333',
  },

  editHint: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#888',
    marginTop: 8,
    lineHeight: 16,
  },

  /* ── Actions ── */
  actionsGroup: {
    gap: 10,
  },

  btnPrimary: {
    backgroundColor: '#4A9F43',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 24,
    shadowColor: '#4A9F43',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  btnPrimaryText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 15,
    color: '#fff',
  },

  btnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderWidth: 1.5,
    borderColor: '#ccc',
    backgroundColor: '#fff',
  },

  btnOutlineText: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
    color: '#666',
  },

  btnDisabled: {
    opacity: 0.5,
  },

  /* ── Export Section ── */
  exportSection: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E0F0DC',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },

  exportSubtitle: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#777',
    marginBottom: 14,
    lineHeight: 18,
  },

  exportButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },

  exportBtn: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 14,
    paddingVertical: 16,
    borderWidth: 1.5,
  },

  exportBtnCSV: {
    backgroundColor: '#E8F5E9',
    borderColor: '#76B672',
  },

  exportBtnXLSX: {
    backgroundColor: '#D8F3DC',
    borderColor: '#4A9F43',
  },

  exportBtnCSVText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
    color: '#2E7D32',
    marginTop: 4,
  },

  exportBtnXLSXText: {
    fontFamily: 'Poppins-Bold',
    fontSize: 14,
    color: '#1B4332',
    marginTop: 4,
  },

  exportBtnExt: {
    fontFamily: 'Poppins-Regular',
    fontSize: 11,
    color: '#888',
    marginTop: 2,
  },

  /* ── Footer ── */
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F4FAF3',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#B7E4C7',
  },

  footerInfoText: {
    fontFamily: 'Poppins-Regular',
    fontSize: 12,
    color: '#555',
    flex: 1,
    lineHeight: 18,
  },
});
