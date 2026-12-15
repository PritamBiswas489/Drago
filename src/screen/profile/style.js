import {StyleSheet, Dimensions, Platform, StatusBar} from 'react-native';
import {COLORS} from '../../theme/colors';

const {height: SCREEN_HEIGHT} = Dimensions.get('window');
const NAVY = '#04364D';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: NAVY,
  },
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scroll: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 20,
    backgroundColor: COLORS.background,
  },
  profileBackground: {
    width: '100%',
    height: Math.min(325, SCREEN_HEIGHT * 0.4),
    backgroundColor: NAVY,
    overflow: 'hidden',
  },
  statusBarSpacer: {
    height: Platform.OS === 'android' ? StatusBar.currentHeight || 24 : 44,
  },
  header: {
    height: 58,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 48,
    height: 48,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
  headerRightSpace: {
    width: 48,
    height: 48,
  },
  profile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 14,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  name: {
    color: '#FFFFFF',
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '800',
    marginTop: 10,
    includeFontPadding: false,
  },
  email: {
    color: '#D5EAF4',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 3,
    includeFontPadding: false,
  },
  menu: {
    marginTop: 18,
    marginHorizontal: 16,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E6EDF2',
    borderRadius: 22,
    shadowColor: '#0A2638',
    shadowOffset: {width: 0, height: 5},
    shadowOpacity: 0.07,
    shadowRadius: 14,
    elevation: 2,
  },
  sectionTitle: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.3,
    marginBottom: 8,
    marginHorizontal: 4,
  },
  row: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#EDF1F4',
    columnGap: 12,
    paddingVertical: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.paleBlue,
  },
  rowText: {
    flex: 1,
  },
  label: {
    color: COLORS.ink,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '700',
    includeFontPadding: false,
  },
  rowDescription: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 3,
  },
  countBadge: {
    minWidth: 26,
    height: 26,
    paddingHorizontal: 7,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF0E8',
  },
  countText: {
    color: COLORS.orange,
    fontSize: 12,
    fontWeight: '800',
  },
  logoutRow: {
    borderBottomWidth: 0,
    minHeight: 78,
    marginTop: 4,
  },
  logoutIconWrap: {
    backgroundColor: '#FFF0F0',
  },
  logoutLabel: {
    color: '#D94C4C',
  },
});

export default styles;
