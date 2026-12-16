import React, { useState } from 'react';
import {
  Alert,
  View,
  Text,
  Image,
  ImageBackground,
  StatusBar,
  Linking,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Dimensions,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { SvgXml } from 'react-native-svg';
import {useCart} from '../../context/CartContext';
import { HOME_CATEGORY_SVGS } from './categorySvgs';
import styles from './style';

const categories = [
  { key: 'customRods', label: 'CUSTOM\nRODS' },
  { key: 'jigs', label: 'JIGS' },
  { key: 'hooks', label: 'HOOKS' },
  { key: 'line', label: 'LINE' },
];

const drawerLinks = [
  { label: 'Home', icon: 'home-outline', route: 'Home' },
  // { label: 'Shop', icon: 'storefront-outline', route: 'Shop' },
  { label: 'Categories', icon: 'grid-outline', route: 'Categories' },
  { label: 'Wishlist', icon: 'heart-outline', route: 'Wishlist' },
  // { label: 'My Account', icon: 'person-outline', route: 'Account' },
];

const policyLinks = [
  {label: 'Privacy Policy', icon: 'shield-checkmark-outline', route: 'PrivacyPolicy'},
  {label: 'Terms and Conditions', icon: 'document-text-outline', route: 'TermsAndConditions'},
  {label: 'Shipping & Return Policy', icon: 'cube-outline', route: 'ShippingReturns'},
];

const socialLinks = [
  {
    label: 'Facebook',
    icon: 'logo-facebook',
    url: 'https://www.facebook.com/dragocustomrods',
  },
  {
    label: 'Instagram',
    icon: 'logo-instagram',
    url: 'https://www.instagram.com/k_huynh1220/channe',
  },
];

export default function HomeScreen({ navigation }) {
  const [drawerVisible, setDrawerVisible] = useState(false);
  const drawerWidth = Dimensions.get('window').width * 0.82;
  const {cartItems} = useCart();
  const cartCount = Object.values(cartItems).reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  );

  const openDrawer = () => setDrawerVisible(true);
  const closeDrawer = () => setDrawerVisible(false);

  const goTo = route => {
    closeDrawer();
    if (route === 'Cart') {
      navigation.navigate('Cart');
    } else {
      navigation.navigate(route);
    }
  };

  const openExternalLink = async url => {
    closeDrawer();
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.error('Unable to open social media link:', error);
      Alert.alert('Unable to open link', 'Please try again.');
    }
  };

  return (
    <ImageBackground
      source={require('../../assets/images/home/home-banner.png')}
      resizeMode="cover"
      style={styles.page}
      imageStyle={styles.backgroundImage}
    >
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <View style={styles.header}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={openDrawer}
          style={styles.headerAction}
          accessibilityRole="button"
          accessibilityLabel="Open navigation menu"
        >
          <Icon name="menu" size={34} color="#FFFFFF" />
        </TouchableOpacity>

        <Image
          source={require('../../assets/images/splash/logo 5.png')}
          resizeMode="contain"
          style={styles.logo}
        />

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Cart')}
          style={styles.headerAction}
          accessibilityRole="button"
          accessibilityLabel="Open cart"
        >
          <Icon name="cart-outline" size={34} color="#FFFFFF" />
          {cartCount ? (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      <View style={styles.heroContent}>
        <Text style={styles.heroTitle}>
          PREMIUM CUSTOM{'\n'}FISHING RODS &{'\n'}
          <Text style={styles.heroTitleAccent}>SALTWATER TACKLE</Text>
        </Text>
        <Text style={styles.heroBody}>
          Designed for Serious Anglers.
        </Text>

        <View style={styles.categoryRow}>
          {categories.map((item, index) => (
            <View key={item.key} style={styles.categoryItem}>
              <SvgXml
                xml={HOME_CATEGORY_SVGS[item.key]}
                width={58}
                height={42}
              />
              <Text style={styles.categoryLabel}>{item.label}</Text>
              {index !== categories.length - 1 ? (
                <View style={styles.categoryDivider} />
              ) : null}
            </View>
          ))}
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate('Categories')}
          style={styles.shopButton}
        >
          <Text style={styles.shopButtonText}>Shop Now →</Text>
        </TouchableOpacity>
      </View>

      <Image
        source={require('../../assets/images/home/wave.png')}
        resizeMode="cover"
        style={styles.wave}
      />

      {drawerVisible ? (
        <Modal
          visible={drawerVisible}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={closeDrawer}
        >
          <View style={styles.drawerLayer}>
            <Pressable style={styles.drawerBackdrop} onPress={closeDrawer} />
            <View style={[styles.drawerPanel, { width: drawerWidth }]}>
              <View style={styles.drawerHeader}>
                <Image
                  source={require('../../assets/images/splash/logo 5.png')}
                  resizeMode="contain"
                  style={styles.drawerLogo}
                />
                <TouchableOpacity
                  onPress={closeDrawer}
                  style={styles.drawerClose}
                >
                  <Icon name="close" size={27} color="#FFFFFF" />
                </TouchableOpacity>
                <Text style={styles.drawerTagline}>BUILT FOR THE BITE</Text>
              </View>

              <View style={styles.drawerBody}>
                <ScrollView
                  style={styles.drawerScroll}
                  contentContainerStyle={styles.drawerScrollContent}
                  showsVerticalScrollIndicator={false}>
                  <Text style={styles.drawerSectionTitle}>EXPLORE</Text>
                  {drawerLinks.map((item, index) => (
                    <TouchableOpacity
                      key={item.route}
                      activeOpacity={0.75}
                      style={[
                        styles.drawerItem,
                        index === 0 && styles.drawerItemActive,
                      ]}
                      onPress={() => goTo(item.route)}>
                      {index === 0 ? (
                        <View style={styles.drawerActiveMarker} />
                      ) : null}
                      <View
                        style={[
                          styles.drawerIconWrap,
                          index === 0 && styles.drawerIconWrapActive,
                        ]}>
                        <Icon
                          name={item.icon}
                          size={21}
                          color={index === 0 ? '#0878C9' : '#526777'}
                        />
                      </View>
                      <Text
                        style={[
                          styles.drawerItemText,
                          index === 0 && styles.drawerItemTextActive,
                        ]}>
                        {item.label}
                      </Text>
                      <Icon
                        name="chevron-forward"
                        size={18}
                        color="#9AA8B3"
                      />
                    </TouchableOpacity>
                  ))}

                  <View style={styles.drawerDivider} />
                  <TouchableOpacity
                    activeOpacity={0.75}
                    style={styles.drawerItem}
                    onPress={() => goTo('Cart')}>
                    <View style={styles.drawerIconWrap}>
                      <Icon name="cart-outline" size={21} color="#526777" />
                    </View>
                    <Text style={styles.drawerItemText}>Shopping Cart</Text>
                    {cartCount ? (
                      <View style={styles.drawerCartCount}>
                        <Text style={styles.drawerCartCountText}>
                          {cartCount}
                        </Text>
                      </View>
                    ) : null}
                  </TouchableOpacity>

                  <View style={styles.drawerDivider} />
                  <Text style={styles.drawerSectionTitle}>INFORMATION</Text>
                  {policyLinks.map(item => (
                    <TouchableOpacity
                      key={item.route}
                      activeOpacity={0.75}
                      style={styles.drawerItem}
                      onPress={() => goTo(item.route)}>
                      <View style={styles.drawerIconWrap}>
                        <Icon name={item.icon} size={20} color="#526777" />
                      </View>
                      <Text style={styles.drawerItemText}>{item.label}</Text>
                      <Icon
                        name="chevron-forward"
                        size={18}
                        color="#9AA8B3"
                      />
                    </TouchableOpacity>
                  ))}

                  <View style={styles.drawerDivider} />
                  <Text style={styles.drawerSectionTitle}>FOLLOW US</Text>
                  {socialLinks.map(item => (
                    <TouchableOpacity
                      key={item.label}
                      activeOpacity={0.75}
                      style={styles.drawerItem}
                      onPress={() => openExternalLink(item.url)}>
                      <View style={styles.drawerIconWrap}>
                        <Icon name={item.icon} size={20} color="#526777" />
                      </View>
                      <Text style={styles.drawerItemText}>{item.label}</Text>
                      <Icon
                        name="open-outline"
                        size={18}
                        color="#9AA8B3"
                      />
                    </TouchableOpacity>
                  ))}
                </ScrollView>
                <View style={styles.drawerFooter}>
                  <Text style={styles.drawerFooterTitle}>DRAGO CUSTOM RODS</Text>
                  <Text style={styles.drawerFooterText}>
                    Premium rods. Serious performance.
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </ImageBackground>
  );
}
