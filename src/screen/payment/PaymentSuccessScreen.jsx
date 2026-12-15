import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import {useCart} from '../../context/CartContext';
import {COLORS} from '../../theme/colors';
import {loadPaymentState} from './paymentStorage';
import styles from './style';

export default function PaymentSuccessScreen({navigation, route}) {
  const {clearCart} = useCart();
  const [payment, setPayment] = useState(route.params?.payment || null);
  const [isLoading, setIsLoading] = useState(!route.params?.payment);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let isMounted = true;
    if (route.params?.payment) {
      return () => {
        isMounted = false;
      };
    }

    const loadPayment = async () => {
      try {
        const savedPayment = await loadPaymentState();
        if (savedPayment?.status !== 'paid' || !savedPayment.captureResult) {
          throw new Error('No confirmed payment was found on this device.');
        }
        if (isMounted) {
          setPayment(savedPayment.captureResult);
        }
      } catch (error) {
        console.error('Failed to load saved payment:', error);
        if (isMounted) {
          setErrorMessage(error.message || 'Unable to load payment details.');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadPayment();
    return () => {
      isMounted = false;
    };
  }, [route.params?.payment]);

  useEffect(() => {
    if (payment?.payment_status === 'paid') {
      clearCart();
    }
  }, [clearCart, payment]);

  return (
    <SafeAreaView
      style={styles.page}
      edges={['left', 'right', 'bottom']}
      mode="padding">
      <AppHeader
        title="Payment Complete"
        onBack={() => navigation.navigate('Main')}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {isLoading ? (
          <ActivityIndicator size="large" color={COLORS.blue} />
        ) : payment?.payment_status === 'paid' ? (
          <>
            <View style={[styles.iconCircle, styles.successIconCircle]}>
              <Icon name="checkmark" size={46} color={COLORS.green} />
            </View>
            <Text style={styles.eyebrow}>PAYMENT CONFIRMED</Text>
            <Text style={styles.title}>Thank you for your order!</Text>
            <Text style={styles.description}>
              Your PayPal payment was completed successfully. We’re getting
              your order ready.
            </Text>
            <View style={styles.detailsCard}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Order number</Text>
                <Text style={styles.detailValue}>
                  {payment.local_order_id || '—'}
                </Text>
              </View>
              <View style={styles.detailDivider} />
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Amount paid</Text>
                <Text style={styles.detailValue}>
                  {payment.currency || ''} {payment.amount || '—'}
                </Text>
              </View>
              <View style={styles.detailDivider} />
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Payment status</Text>
                <Text style={[styles.detailValue, styles.paidValue]}>
                  {payment.payment_status}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('Main')}
              accessibilityRole="button">
              <Text style={styles.primaryButtonText}>Continue shopping</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View style={[styles.iconCircle, styles.errorIconCircle]}>
              <Icon name="alert-circle-outline" size={46} color={COLORS.red} />
            </View>
            <Text style={styles.title}>Payment details unavailable</Text>
            <Text style={styles.description}>
              {errorMessage || 'We could not load your payment confirmation.'}
            </Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => navigation.navigate('Main')}
              accessibilityRole="button">
              <Text style={styles.primaryButtonText}>Back to shopping</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
