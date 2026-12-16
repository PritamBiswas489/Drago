import React, {useEffect, useState} from 'react';
import {ScrollView, Text, TouchableOpacity, View} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {SafeAreaView} from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import {COLORS} from '../../theme/colors';
import {loadPaymentState, savePaymentState} from './paymentStorage';
import styles from './style';

export default function PaymentCancelScreen({navigation, route}) {
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const markPaymentCancelled = async () => {
      try {
        const currentPayment = await loadPaymentState();
        if (
          currentPayment?.status === 'paid' &&
          (!route.params?.localOrderId ||
            String(currentPayment.localOrderId) ===
              String(route.params.localOrderId))
        ) {
          navigation.replace('PaymentSuccess', {
            payment: currentPayment.captureResult,
          });
          return;
        }

        await savePaymentState({
          ...currentPayment,
          ...route.params,
          status: 'cancelled',
          cancelledAt: new Date().toISOString(),
        });
      } catch (error) {
        console.error('Failed to save cancelled payment state:', error);
        if (isMounted) {
          setStorageError(
            'We could not save the payment status on this device.',
          );
        }
      }
    };

    markPaymentCancelled();
    return () => {
      isMounted = false;
    };
  }, [navigation, route.params]);

  return (
    <SafeAreaView
      style={styles.page}
      edges={['left', 'right', 'bottom']}
      mode="padding">
      <AppHeader
        title="Payment Cancelled"
        onBack={() => navigation.navigate('Main')}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.iconCircle, styles.cancelIconCircle]}>
          <Icon name="close" size={46} color={COLORS.orange} />
        </View>
        <Text style={styles.eyebrow}>NO PAYMENT TAKEN</Text>
        <Text style={styles.title}>Checkout wasn’t completed</Text>
        <Text style={styles.description}>
          Your PayPal payment was cancelled. Your order has not been confirmed.
          You can return to your cart whenever you’re ready.
        </Text>
        {route.params?.localOrderId ? (
          <View style={styles.detailsCard}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order number</Text>
              <Text style={styles.detailValue}>
                {route.params.localOrderId}
              </Text>
            </View>
            <View style={styles.detailDivider} />
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment status</Text>
              <Text style={[styles.detailValue, styles.cancelledValue]}>
                Cancelled
              </Text>
            </View>
          </View>
        ) : null}
        {storageError ? (
          <Text style={styles.storageError}>{storageError}</Text>
        ) : null}
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => navigation.navigate('Main', {screen: 'Cart'})}
          accessibilityRole="button">
          <Text style={styles.primaryButtonText}>Return to cart</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => navigation.navigate('Main')}
          accessibilityRole="button">
          <Text style={styles.secondaryButtonText}>Continue shopping</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
