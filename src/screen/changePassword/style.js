import { StyleSheet } from 'react-native';
import { COLORS } from '../../theme/colors';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FA',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 16,
  },
  contentCompact: {
    paddingTop: 8,
  },
  introCard: {
    alignItems: 'center',
    backgroundColor: '#EAF4FB',
    borderRadius: 18,
    paddingHorizontal: 20,
    paddingVertical: 22,
    marginBottom: 16,
  },
  introIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  title: {
    color: COLORS.navy,
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.muted,
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
    marginTop: 6,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#E6EDF2',
    padding: 18,
  },
  formCardCompact: {
    padding: 12,
  },
  field: {
    marginBottom: 16,
  },
  fieldCompact: {
    marginBottom: 10,
  },
  fieldLabel: {
    color: COLORS.ink,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  inputWrap: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DCE5EB',
    borderRadius: 13,
    backgroundColor: '#FBFCFD',
    paddingHorizontal: 14,
  },
  inputWrapCompact: {
    minHeight: 48,
  },
  input: {
    flex: 1,
    minHeight: 52,
    color: COLORS.ink,
    fontSize: 15,
    marginLeft: 10,
    paddingVertical: 0,
  },
  inputCompact: {
    minHeight: 46,
  },
  visibilityButton: {
    width: 38,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF0F1',
    borderRadius: 12,
    gap: 8,
    padding: 12,
    marginBottom: 14,
  },
  errorText: {
    flex: 1,
    color: '#B92D38',
    fontSize: 13,
    lineHeight: 19,
  },
  submitButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: COLORS.orange,
    borderRadius: 13,
    paddingHorizontal: 16,
    marginTop: 2,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});

export default styles;
