import AsyncStorage from '@react-native-async-storage/async-storage';

const PAYMENT_STATE_KEY = '@drago/payment-state';

export async function loadPaymentState() {
  const storedState = await AsyncStorage.getItem(PAYMENT_STATE_KEY);
  return storedState ? JSON.parse(storedState) : null;
}

export async function savePaymentState(paymentState) {
  await AsyncStorage.setItem(
    PAYMENT_STATE_KEY,
    JSON.stringify(paymentState),
  );
}
