import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import SplashScreen from '../screen/splash';
import HomeScreen from '../screen/home';
import ShopScreen from '../screen/shop';
import CategoriesScreen from '../screen/categories';
import CategoryTypeScreen from '../screen/categoryType';
import CustomRodsScreen from '../screen/customRods';
import WishlistScreen from '../screen/wishlist';
import OrdersScreen from '../screen/orders';
import OrderDetailsScreen from '../screen/orderDetails';
import ProfileScreen from '../screen/profile';
import ProductDetailsScreen from '../screen/productDetails';
import CartScreen from '../screen/cart';
import CheckoutScreen from '../screen/checkout';
import PaypalCheckoutScreen from '../screen/paypalCheckout';
import PayPalReturnScreen from '../screen/payment/PayPalReturnScreen';
import PaymentSuccessScreen from '../screen/payment/PaymentSuccessScreen';
import PaymentCancelScreen from '../screen/payment/PaymentCancelScreen';
import PolicyScreen from '../screen/policies';
import SocialWebScreen from '../screen/socialWeb';
import ChangePasswordScreen from '../screen/changePassword';
import LoginScreen from '../screen/auth/login';
import RegisterScreen from '../screen/auth/register';
import {COLORS} from '../theme/colors';
import {useAuth} from '../context/AuthContext';
import {useCart} from '../context/CartContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const {isAuthenticated} = useAuth();
  const {cartItems} = useCart();
  const insets = useSafeAreaInsets();
  const cartCount = Object.values(cartItems).reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  );

  return (
    <Tab.Navigator
      backBehavior="history"
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: COLORS.blue,
        tabBarInactiveTintColor: COLORS.ink,
        tabBarStyle: {
          height: 76 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
          borderTopWidth: 0,
          backgroundColor: '#FFFFFF',
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          includeFontPadding: false,
          marginTop: 4,
          textAlign: 'center',
        },
        tabBarIcon: ({color, size, focused}) => {
          const icons = {
            Home: focused ? 'home' : 'home-outline',
            Cart: focused ? 'cart' : 'cart-outline',
            Shop: focused ? 'bag' : 'bag-outline',
            Categories: focused ? 'grid' : 'grid-outline',
            Wishlist: focused ? 'heart' : 'heart-outline',
            Account: focused ? 'person' : 'person-outline',
          };
          return <Icon name={icons[route.name]} size={size + 2} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      {/* <Tab.Screen name="Shop" component={ShopScreen} /> */}
      <Tab.Screen name="Categories" component={CategoriesScreen} />
      <Tab.Screen name="Wishlist" component={WishlistScreen} />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{tabBarBadge: cartCount > 0 ? cartCount : undefined}}
      />
      <Tab.Screen
        name="Account"
        component={ProfileScreen}
        listeners={({navigation}) => ({
          tabPress: event => {
            if (!isAuthenticated) {
              event.preventDefault();
              navigation
                .getParent()
                ?.navigate('Login', {returnTo: 'Account'});
            }
          },
        })}
      />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{headerShown: false}}
    >
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Main" component={MainTabs} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ProductDetails" component={ProductDetailsScreen} />
      <Stack.Screen name="Orders" component={OrdersScreen} />
      <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      <Stack.Screen name="CategoryType" component={CategoryTypeScreen} />
      <Stack.Screen name="CustomRods" component={CustomRodsScreen} />
      <Stack.Screen name="Shop" component={ShopScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen
        name="PayPalCheckout"
        component={PaypalCheckoutScreen}
      />
      <Stack.Screen name="PayPalReturn" component={PayPalReturnScreen} />
      <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
      <Stack.Screen name="PaymentCancel" component={PaymentCancelScreen} />
      <Stack.Screen name="PrivacyPolicy" component={PolicyScreen} />
      <Stack.Screen name="TermsAndConditions" component={PolicyScreen} />
      <Stack.Screen name="ShippingReturns" component={PolicyScreen} />
      <Stack.Screen name="SocialWeb" component={SocialWebScreen} />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePasswordScreen}
      />
    </Stack.Navigator>
  );
}
