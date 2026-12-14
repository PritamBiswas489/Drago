import React, {useEffect, useState} from 'react';
import {
  Alert,
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StatusBar,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import {COLORS} from '../../theme/colors';
import {useAuth} from '../../context/AuthContext';
import styles from './style';

const rows = [
  {icon: 'receipt-outline', label: 'My Orders'},
  {icon: 'heart-outline', label: 'Wishlist'},
  {icon: 'person-outline', label: 'Account Details'},
  {icon: 'location-outline', label: 'Shipping Address'},
  {icon: 'card-outline', label: 'Payment Methods'},
  {icon: 'notifications-outline', label: 'Notifications', notification: true},
  {icon: 'help-circle-outline', label: 'Help & Support'},
];

export default function ProfileScreen({navigation}) {
  const {isAuthenticated, logout, user} = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigation.getParent()?.navigate('Login', {returnTo: 'Account'});
    }
  }, [isAuthenticated, navigation]);

  if (!isAuthenticated) {
    return null;
  }

  const handleLogout = async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    try {
      await logout();
      navigation.getParent()?.reset({
        index: 0,
        routes: [{name: 'Main', params: {screen: 'Home'}}],
      });
    } catch (error) {
      console.error('Logout failed:', error);
      Alert.alert(
        'Logout failed',
        error.response?.data?.message || error.message || 'Please try again.',
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right']}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <View style={styles.page}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <ImageBackground
            source={require('../../assets/images/profile/2.png')}
            resizeMode="cover"
            style={styles.profileBackground}>
            <View style={styles.statusBarSpacer} />

            <View style={styles.header}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={styles.backButton}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel="Go back">
                <Icon name="chevron-back" size={38} color="#FFFFFF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>My Account</Text>
              <View style={styles.headerRightSpace} />
            </View>

            <View style={styles.profile}>
              <Image
                source={require('../../assets/images/profile/1.png')}
                style={styles.avatar}
                resizeMode="cover"
              />
              <Text style={styles.name}>{user?.name || 'My Account'}</Text>
              <Text style={styles.email}>{user?.email || ''}</Text>
            </View>
          </ImageBackground>

          <View style={styles.menu}>
            {rows.map((item, index) => (
              <TouchableOpacity
                key={item.label}
                style={[
                  styles.row,
                  index === rows.length - 1 && styles.lastMenuRow,
                ]}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={item.label}>
                <Icon name={item.icon} size={30} color={COLORS.navy} />
                <Text style={styles.label}>{item.label}</Text>
                {item.notification ? <View style={styles.notificationDot} /> : null}
                <Icon name="chevron-forward" size={30} color={COLORS.navy} />
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.row, styles.logoutRow]}
              onPress={handleLogout}
              disabled={isLoggingOut}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Log out">
              <Icon name="log-out-outline" size={34} color="#EF2028" />
              <Text style={[styles.label, styles.logoutLabel]}>
                {isLoggingOut ? 'Logging Out...' : 'Log Out'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
