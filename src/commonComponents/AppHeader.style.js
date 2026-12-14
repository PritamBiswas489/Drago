import { StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';

const styles = StyleSheet.create({
  safeArea: {
    width: '100%',
    backgroundColor: COLORS.navy,
  },
  wrap: {
    width: '100%',
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
  },
  side: {
    width: 42,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '700',
    includeFontPadding: false,
    marginHorizontal: 6,
    textAlign: 'center',
  },
});

export default styles;
