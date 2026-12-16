import React, { useEffect, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme/colors';
import styles from './style';

export default function ChangePasswordScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { logout, token } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const inputRefs = useRef({});
  const [passwordVisibility, setPasswordVisibility] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => {
      setIsKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => {
      setIsKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const togglePasswordVisibility = field => {
    setPasswordVisibility(current => ({
      ...current,
      [field]: !current[field],
    }));
  };

  const changePassword = async () => {
    if (isSubmitting) {
      return;
    }

    if (!currentPassword || !password || !confirmPassword) {
      setErrorMessage('Complete all password fields to continue.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('New password and confirmation do not match.');
      return;
    }

    if (!token) {
      setErrorMessage('Your session has expired. Please log in again.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await api.put(
        '/account/password',
        {
          current_password: currentPassword,
          password,
        },
        {
          withCredentials: false,
          headers: {
            Accept: 'application/json',
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data?.status !== 'success') {
        throw new Error(
          response.data?.message || 'Unable to change your password.',
        );
      }

      setCurrentPassword('');
      setPassword('');
      setConfirmPassword('');
      try {
        await logout();
      } catch (logoutError) {
        console.error(
          'Server logout failed after password change; clearing local session:',
          logoutError,
        );
        await logout({ localOnly: true });
      }
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      console.error('Password change failed:', error.message);
      setErrorMessage(
        error.response?.data?.message ||
          (error.response
            ? error.message
            : 'Could not connect to the server. Check your internet connection and try again.'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPasswordField = (field, label, value, onChangeText) => (
    <View style={[styles.field, isKeyboardVisible && styles.fieldCompact]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View
        style={[styles.inputWrap, isKeyboardVisible && styles.inputWrapCompact]}
      >
        <Icon name="lock-closed-outline" size={20} color={COLORS.muted} />
        <TextInput
          ref={ref => {
            inputRefs.current[field] = ref;
          }}
          style={[styles.input, isKeyboardVisible && styles.inputCompact]}
          value={value}
          onChangeText={onChangeText}
          placeholder={label}
          placeholderTextColor="#8B98A5"
          secureTextEntry={!passwordVisibility[field]}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!isSubmitting}
          returnKeyType={field === 'confirm' ? 'done' : 'next'}
          onSubmitEditing={() => {
            if (field === 'confirm') {
              changePassword();
              return;
            }

            inputRefs.current[field === 'current' ? 'new' : 'confirm']?.focus();
          }}
        />
        <TouchableOpacity
          style={styles.visibilityButton}
          onPress={() => togglePasswordVisibility(field)}
          accessibilityRole="button"
          accessibilityLabel={
            passwordVisibility[field] ? 'Hide password' : 'Show password'
          }
        >
          <Icon
            name={passwordVisibility[field] ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={COLORS.muted}
          />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <AppHeader title="Change Password" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            isKeyboardVisible && styles.contentCompact,
            { paddingBottom: insets.bottom + 24 },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          {!isKeyboardVisible ? (
            <View style={styles.introCard}>
              <View style={styles.introIcon}>
                <Icon
                  name="shield-checkmark-outline"
                  size={25}
                  color={COLORS.blue}
                />
              </View>
              <Text style={styles.title}>Secure your account</Text>
              <Text style={styles.subtitle}>
                Enter your current password, then choose a new one.
              </Text>
            </View>
          ) : null}

          <View
            style={[
              styles.formCard,
              isKeyboardVisible && styles.formCardCompact,
            ]}
          >
            {renderPasswordField(
              'current',
              'Current password',
              currentPassword,
              setCurrentPassword,
            )}
            {renderPasswordField('new', 'New password', password, setPassword)}
            {renderPasswordField(
              'confirm',
              'Confirm new password',
              confirmPassword,
              setConfirmPassword,
            )}

            {errorMessage ? (
              <View style={styles.errorBox}>
                <Icon name="alert-circle-outline" size={19} color="#C83D48" />
                <Text style={styles.errorText} accessibilityRole="alert">
                  {errorMessage}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[
                styles.submitButton,
                isSubmitting && styles.submitButtonDisabled,
              ]}
              onPress={changePassword}
              disabled={isSubmitting}
              accessibilityRole="button"
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? 'Updating password...' : 'Update Password'}
              </Text>
              <Icon name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
