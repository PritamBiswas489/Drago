import React, {useEffect, useRef, useState} from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Image,
  ImageBackground,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import PrimaryButton from '../../../commonComponents/PrimaryButton';
import {useAuth} from '../../../context/AuthContext';
import styles from './style';

export default function LoginScreen({navigation, route}) {
  const {login} = useAuth();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const passwordInputRef = useRef(null);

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

  const handleLogin = async () => {
    if (isSubmitting) {
      return;
    }

    if (!email.trim() || !password) {
      setErrorMessage('Enter your email address and password.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    try {
      await login(email.trim(), password);
      const returnTo = route.params?.returnTo;
      if (returnTo === 'Checkout') {
        navigation.replace('Checkout', {isGuestCheckout: false});
        return;
      }

      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'Main',
            params: returnTo ? {screen: returnTo} : undefined,
          },
        ],
      });
    } catch (error) {
      console.error('Login failed:', error);
      setErrorMessage(
        error.response?.data?.message || error.message || 'Unable to log in.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardAvoidingView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.page,
        {paddingBottom: Math.max(insets.bottom, 24)},
      ]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}>
      <ImageBackground
        source={require('../../../assets/images/splash/splash.png')}
        resizeMode="cover"
        style={[styles.hero, isKeyboardVisible && styles.heroCompact]}>
        <View style={styles.heroOverlay} />
        <TouchableOpacity
          style={[styles.backButton, {top: insets.top + 8}]}
          onPress={() =>
            navigation.canGoBack()
              ? navigation.goBack()
              : navigation.navigate('Main')
          }
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <Icon name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        {!isKeyboardVisible ? (
          <>
            <View style={styles.logoPanel}>
              <Image
                source={require('../../../assets/images/splash/logo 5.png')}
                resizeMode="contain"
                style={styles.logo}
                accessibilityLabel="Drago Custom Rods"
              />
            </View>
            <View style={styles.heroMessage}>
              <Icon name="water-outline" size={18} color="#BEEBFF" />
              <Text style={styles.heroCaption}>
                GEAR UP FOR YOUR NEXT ADVENTURE
              </Text>
            </View>
          </>
        ) : null}
      </ImageBackground>

      <View
        style={[
          styles.formCard,
          isKeyboardVisible && styles.formCardCompact,
        ]}>
        {!isKeyboardVisible ? (
          <Text style={styles.eyebrow}>SIGN IN</Text>
        ) : null}
        <Text style={styles.title}>Welcome back</Text>
        {!isKeyboardVisible ? (
          <Text style={styles.subtitle}>
            Sign in to manage your account and orders.
          </Text>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>EMAIL ADDRESS</Text>
          <View style={styles.inputWrap}>
            <Icon name="mail-outline" size={20} color="#8293A0" />
            <TextInput
              placeholder="you@example.com"
              placeholderTextColor="#9AA7B1"
              style={styles.input}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              value={email}
              onChangeText={setEmail}
              editable={!isSubmitting}
              returnKeyType="next"
              onSubmitEditing={() => passwordInputRef.current?.focus()}
            />
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>PASSWORD</Text>
          <View style={styles.inputWrap}>
            <Icon name="lock-closed-outline" size={20} color="#8293A0" />
            <TextInput
              ref={passwordInputRef}
              placeholder="Enter your password"
              placeholderTextColor="#9AA7B1"
              style={styles.input}
              secureTextEntry
              autoComplete="password"
              textContentType="password"
              value={password}
              onChangeText={setPassword}
              editable={!isSubmitting}
              returnKeyType="done"
              onSubmitEditing={handleLogin}
            />
          </View>
        </View>

        {errorMessage ? (
          <View style={styles.errorBox}>
            <Icon name="alert-circle-outline" size={19} color="#C83D48" />
            <Text style={styles.errorMessage} accessibilityRole="alert">
              {errorMessage}
            </Text>
          </View>
        ) : null}

        <PrimaryButton
          title={isSubmitting ? 'Signing In...' : 'Sign In'}
          onPress={handleLogin}
          style={styles.submitButton}
        />

        {route.params?.returnTo === 'Checkout' ? (
          <View style={styles.guestCheckout}>
            <Text style={styles.guestDescription}>
              Don&apos;t have an account? No problem, you can checkout as guest.
              You&apos;ll have the option to create an account during the
              checkout process.
            </Text>
            <TouchableOpacity
              style={styles.guestButton}
              onPress={() =>
                navigation.replace('Checkout', {isGuestCheckout: true})
              }
              accessibilityRole="button">
              <Text style={styles.guestButtonText}>Guest Checkout</Text>
              <Icon name="arrow-forward" size={17} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.secureNote}>
          <Icon name="shield-checkmark-outline" size={16} color="#587385" />
          <Text style={styles.secureText}>Your account is protected</Text>
        </View>

        {/* <View style={styles.signupRow}>
          <Text style={styles.signupText}>New to Drago?</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('Register')}
            disabled={isSubmitting}
            accessibilityRole="button">
            <Text style={styles.signupLink}>Create an account</Text>
          </TouchableOpacity>
        </View> */}
      </View>
    </ScrollView>
    </KeyboardAvoidingView>
  );
}
