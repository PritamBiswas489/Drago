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
import {useWishlist} from '../../context/WishlistContext';
import styles from './style';

const rows = [
  {
    icon: 'receipt-outline',
    label: 'My Orders',
    description: 'View and track your purchases',
  },
  {
    icon: 'heart-outline',
    label: 'Wishlist',
    description: 'Your saved rods and gear',
  },
  {
    icon: 'lock-closed-outline',
    label: 'Change Password',
    description: 'Update your account password',
  },
];

export default function ProfileScreen({navigation}) {
  const {isAuthenticated, logout, user} = useAuth();
  const {wishlistItems} = useWishlist();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const wishlistCount = Object.keys(wishlistItems).length;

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

  const handleAccountRowPress = item => {
    if (item.label === 'Wishlist') {
      navigation.navigate('Wishlist');
    } else if (item.label === 'My Orders') {
      navigation.getParent()?.navigate('Orders');
    } else if (item.label === 'Change Password') {
      navigation.getParent()?.navigate('ChangePassword');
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
              <Text style={styles.email}>
                {user?.email || 'Welcome to Drago'}
              </Text>
            </View>
          </ImageBackground>

          <View style={styles.menu}>
            <Text style={styles.sectionTitle}>YOUR ACCOUNT</Text>
            {rows.map(item => (
              <TouchableOpacity
                key={item.label}
                style={styles.row}
                onPress={() => handleAccountRowPress(item)}
                activeOpacity={0.7}
                accessibilityRole="button"
                accessibilityLabel={
                  item.label === 'Wishlist'
                    ? `Wishlist, ${wishlistCount} saved items`
                    : item.label
                }>
                <View style={styles.iconWrap}>
                  <Icon
                    name={item.icon}
                    size={22}
                    color={item.label === 'Wishlist' ? COLORS.orange : COLORS.navy}
                  />
                </View>
                <View style={styles.rowText}>
                  <Text style={styles.label}>{item.label}</Text>
                  <Text style={styles.rowDescription}>{item.description}</Text>
                </View>
                {item.label === 'Wishlist' && wishlistCount > 0 ? (
                  <View style={styles.countBadge}>
                    <Text style={styles.countText}>{wishlistCount}</Text>
                  </View>
                ) : null}
                <Icon name="chevron-forward" size={22} color={COLORS.muted} />
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[styles.row, styles.logoutRow]}
              onPress={handleLogout}
              disabled={isLoggingOut}
              activeOpacity={0.7}
              accessibilityRole="button"
              accessibilityLabel="Log out">
              <View style={[styles.iconWrap, styles.logoutIconWrap]}>
                <Icon name="log-out-outline" size={22} color="#D94C4C" />
              </View>
              <View style={styles.rowText}>
                <Text style={[styles.label, styles.logoutLabel]}>
                  {isLoggingOut ? 'Logging Out...' : 'Log Out'}
                </Text>
                <Text style={styles.rowDescription}>Sign out of your account</Text>
              </View>
              <Icon name="chevron-forward" size={22} color="#D94C4C" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
