import {StyleSheet} from 'react-native';
import {COLORS} from '../../theme/colors';

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 28,
  },
  iconCircle: {
    width: 92,
    height: 92,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 46,
    marginBottom: 22,
  },
  successIconCircle: {
    backgroundColor: '#E8F7EE',
  },
  errorIconCircle: {
    backgroundColor: '#FDECEC',
  },
  cancelIconCircle: {
    backgroundColor: '#FFF3E8',
  },
  eyebrow: {
    color: COLORS.blue,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    color: COLORS.ink,
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 32,
    textAlign: 'center',
  },
  description: {
    color: COLORS.muted,
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
    textAlign: 'center',
  },
  detailsCard: {
    alignSelf: 'stretch',
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 24,
    paddingHorizontal: 18,
  },
  detailRow: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  detailLabel: {
    color: COLORS.muted,
    fontSize: 14,
  },
  detailValue: {
    color: COLORS.ink,
    flexShrink: 1,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'right',
  },
  detailDivider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  paidValue: {
    color: COLORS.green,
    textTransform: 'capitalize',
  },
  cancelledValue: {
    color: COLORS.orange,
  },
  primaryButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: 12,
    marginTop: 24,
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  primaryButtonText: {
    color: COLORS.surface,
    fontSize: 15,
    fontWeight: '800',
  },
  secondaryButton: {
    alignSelf: 'stretch',
    alignItems: 'center',
    borderColor: COLORS.border,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  secondaryButtonText: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '700',
  },
  storageError: {
    color: COLORS.red,
    fontSize: 13,
    marginTop: 14,
    textAlign: 'center',
  },
});

export default styles;
