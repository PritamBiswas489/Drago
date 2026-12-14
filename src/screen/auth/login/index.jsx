import React, {useState} from 'react';
import {
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import PrimaryButton from '../../../commonComponents/PrimaryButton';
import {useAuth} from '../../../context/AuthContext';
import styles from './style';

export default function LoginScreen({navigation, route}) {
  const {login} = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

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
    <ScrollView
      contentContainerStyle={styles.page}
      keyboardShouldPersistTaps="handled">
      <Text style={styles.brand}>DRAGO</Text>
      <Text style={styles.subBrand}>CUSTOM RODS</Text>
      <Text style={styles.title}>Welcome Back</Text>
      <Text style={styles.subtitle}>Login to your account</Text>
      <TextInput
        placeholder="Email Address"
        placeholderTextColor="#929BA5"
        style={styles.input}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        value={email}
        onChangeText={setEmail}
        editable={!isSubmitting}
      />
      <TextInput
        placeholder="Password"
        placeholderTextColor="#929BA5"
        style={styles.input}
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        value={password}
        onChangeText={setPassword}
        editable={!isSubmitting}
      />
      {errorMessage ? (
        <Text style={styles.errorMessage} accessibilityRole="alert">
          {errorMessage}
        </Text>
      ) : null}
      <TouchableOpacity style={styles.forgot}>
        <Text style={styles.link}>Forgot Password?</Text>
      </TouchableOpacity>
      <PrimaryButton
        title={isSubmitting ? 'Signing In...' : 'Log In'}
        onPress={handleLogin}
      />
      {/* <Text style={styles.or}>or continue with</Text>
      <TouchableOpacity style={styles.social}>
        <Text style={styles.socialText}>Continue with Apple</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.social}>
        <Text style={styles.socialText}>Continue with Google</Text>
      </TouchableOpacity>
      <Text style={styles.bottom}>
        Don't have an account?{' '}
        <Text
          style={styles.link}
          onPress={() => navigation.navigate('Register')}>
          Sign Up
        </Text>
      </Text> */}
    </ScrollView>
  );
}
