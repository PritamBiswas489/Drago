import {StyleSheet} from 'react-native';
import {COLORS} from '../../theme/colors';

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  list: {
    padding: 12,
    paddingBottom: 24,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    padding: 28,
  },
  emptyTitle: {
    color: COLORS.ink,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 16,
  },
  emptyText: {
    color: COLORS.muted,
    fontSize: 15,
    marginTop: 8,
    textAlign: 'center',
  },
  row: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderColor: COLORS.border,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    marginBottom: 12,
    padding: 12,
  },
  image: {
    width: 96,
    height: 100,
    borderRadius: 12,
    backgroundColor: '#EEF3F8',
  },
  imagePlaceholder: {
    width: 96,
    height: 100,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EEF3F8',
  },
  productInfo: {
    flex: 1,
  },
  name: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  price: {
    color: COLORS.orange,
    fontSize: 17,
    fontWeight: '800',
    marginTop: 8,
  },
  heartButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
