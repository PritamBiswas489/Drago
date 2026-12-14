import {StyleSheet} from 'react-native';
import {COLORS} from '../../theme/colors';

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  list: {
    padding: 16,
    paddingBottom: 8,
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
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E8EDF1',
    flexDirection: 'row',
    gap: 14,
    marginBottom: 14,
    padding: 12,
    shadowColor: '#18364B',
    shadowOffset: {width: 0, height: 3},
    shadowOpacity: 0.08,
    shadowRadius: 7,
    elevation: 2,
  },
  image: {
    width: 104,
    height: 116,
    borderRadius: 12,
    backgroundColor: '#EEF3F8',
  },
  imagePlaceholder: {
    width: 104,
    height: 116,
    borderRadius: 12,
    backgroundColor: '#EEF3F8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  details: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    color: COLORS.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  price: {
    color: COLORS.ink,
    fontSize: 19,
    fontWeight: '800',
    marginTop: 5,
  },
  option: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 4,
  },
  itemActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  quantityControl: {
    height: 34,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quantity: {
    minWidth: 25,
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  removeText: {
    color: '#B42318',
    fontSize: 12,
    fontWeight: '600',
  },
  summary: {
    marginHorizontal: 16,
    marginTop: 4,
    padding: 18,
    backgroundColor: '#EEF4FA',
    borderRadius: 18,
  },
  line: {
    color: COLORS.ink,
    flexDirection: 'row',
    fontSize: 16,
    marginBottom: 10,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8,
  },
  total: {
    color: COLORS.ink,
    fontSize: 21,
    fontWeight: '900',
  },
  bottom: {
    padding: 18,
  },
});

export default styles;
