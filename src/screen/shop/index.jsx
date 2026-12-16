import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Pressable,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {PRODUCTS} from '../../data/products';
import api from '../../config/frontApi.config';
import {COLORS} from '../../theme/colors';
import {useWishlist} from '../../context/WishlistContext';
import styles from './style';

const FILTERS = ['All', 'Spinning', 'Casting', 'Offshore'];

function mapApiProduct(product) {
  const variants = Array.isArray(product.product_attribute_item)
    ? product.product_attribute_item
    : [];
  const variant = variants[0];
  const variantImage = variant?.product_attribute_item_image?.[0]?.image_name_full;
  const productImage =
    product.main_image_name_full ||
    product.product_image?.[0]?.product_img_full ||
    variantImage;
  const variantPrices = variants
    .map(item => {
      const value =
        item.sale_price != null && item.sale_price !== ''
          ? item.sale_price
          : item.price;
      const price = Number(value);
      return value != null && value !== '' && Number.isFinite(price)
        ? price
        : null;
    })
    .filter(price => price != null);
  const fallbackValue =
    product.product_offerprice != null && product.product_offerprice !== ''
      ? product.product_offerprice
      : product.product_price;
  const fallbackPrice = Number(fallbackValue);
  const prices = variantPrices.length
    ? variantPrices
    : fallbackValue != null &&
        fallbackValue !== '' &&
        Number.isFinite(fallbackPrice)
      ? [fallbackPrice]
      : [];
  const lowestPrice = prices.length ? Math.min(...prices) : null;
  const highestPrice = prices.length ? Math.max(...prices) : null;

  return {
    ...product,
    id: String(product.id),
    name: product.product_title || product.name,
    price: lowestPrice,
    priceLabel:
      lowestPrice == null
        ? null
        : lowestPrice === highestPrice
          ? `$${lowestPrice.toFixed(2)}`
          : `$${lowestPrice.toFixed(2)} - $${highestPrice.toFixed(2)}`,
    image: productImage ? {uri: productImage} : null,
    description: product.product_desc || undefined,
  };
}

export default function ShopScreen({navigation, route}) {
  const insets = useSafeAreaInsets();
  const [activeFilter, setActiveFilter] = useState('All');
  const [filtersVisible, setFiltersVisible] = useState(true);
  const [sortAscending, setSortAscending] = useState(true);
  const [categoryProducts, setCategoryProducts] = useState([]);
  const {isWishlisted, toggleWishlist, wishlistItems} = useWishlist();
  const [isLoading, setIsLoading] = useState(
    route?.params?.categoryId != null,
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);

  const categoryId = route?.params?.categoryId;
  const typeId = route?.params?.typeId;
  const typeDescription = route?.params?.typeDescription;
  const isCategoryFiltered = categoryId != null;
  const isTypeFiltered = isCategoryFiltered && typeId != null;

  const loadCategoryProducts = useCallback(
    async (refresh = false) => {
      if (!isCategoryFiltered) {
        return;
      }

      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setHasError(false);

      try {
        const params = {page: 1, category_id: categoryId};
        if (typeId != null) {
          params.type_id = typeId;
        }
        const response = await api.get('/products', {params});
        const products = response.data?.data?.data;
        if (
          response.data?.status !== 'success' ||
          !Array.isArray(products)
        ) {
          throw new Error('Invalid products response');
        }

        setCategoryProducts(products.map(mapApiProduct));
      } catch (error) {
        console.error('Failed to load category products:', error);
        setHasError(true);
      } finally {
        if (refresh) {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    },
    [categoryId, isCategoryFiltered, typeId],
  );

  useEffect(() => {
    if (isCategoryFiltered) {
      loadCategoryProducts();
    }
  }, [isCategoryFiltered, loadCategoryProducts]);

  const visibleProducts = useMemo(() => {
    const products = isCategoryFiltered ? categoryProducts : PRODUCTS;
    const filtered = isCategoryFiltered || activeFilter === 'All'
      ? [...products]
      : products.filter(product => product.category === activeFilter);

    return filtered.sort((a, b) =>
      sortAscending ? Number(a.price) - Number(b.price) : Number(b.price) - Number(a.price),
    );
  }, [activeFilter, categoryProducts, isCategoryFiltered, sortAscending]);

  const renderProduct = ({item}) => {
    const itemIsWishlisted = isWishlisted(item.id);

    return (
      <Pressable
        style={styles.card}
        onPress={() => navigation.navigate('ProductDetails', {product: item})}>
        <View style={styles.imageWrap}>
          {item.image ? (
            <Image source={item.image} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.imagePlaceholder} />
          )}
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={event => {
              event.stopPropagation();
              toggleWishlist(item);
            }}
            style={styles.heart}
            accessibilityRole="button"
            accessibilityLabel={
              itemIsWishlisted ? 'Remove from wishlist' : 'Add to wishlist'
            }>
            <Icon
              name={itemIsWishlisted ? 'heart' : 'heart-outline'}
              size={27}
              color={itemIsWishlisted ? '#E53950' : '#111820'}
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.price} numberOfLines={2}>
          {item.priceLabel ||
            (item.price != null && Number.isFinite(Number(item.price))
              ? `$${Number(item.price).toFixed(2)}`
              : 'Price unavailable')}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.page}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <View
        style={[
          styles.topBar,
          {
            height: 66 + (StatusBar.currentHeight || 0),
            paddingTop: StatusBar.currentHeight || 0,
          },
        ]}>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerAction}
            activeOpacity={0.65}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back">
            <Icon name="chevron-back" size={30} color="#FFFFFF" />
          </TouchableOpacity>
          {!isCategoryFiltered ? (
            <TouchableOpacity
              style={styles.headerAction}
              activeOpacity={0.65}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
              onPress={() => setFiltersVisible(value => !value)}
              accessibilityRole="button"
              accessibilityLabel="Show or hide product filters">
            <Icon name="options" size={30} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <View style={styles.headerAction} />
          )}
        </View>

        <Text
          style={styles.headerTitle}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.5}>
          {isCategoryFiltered
            ? isTypeFiltered
              ? route?.params?.typeName || route?.params?.categoryTitle || 'Shop'
              : route?.params?.categoryTitle || 'Shop'
            : 'Custom Rods'}
        </Text>

        {/* <View style={styles.headerActionsRight}>
          <TouchableOpacity
            style={styles.headerAction}
            activeOpacity={0.65}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
            onPress={() => setSortAscending(value => !value)}
            accessibilityRole="button"
            accessibilityLabel={
              sortAscending
                ? 'Sort by price high to low'
                : 'Sort by price low to high'
            }>
            <Icon name="swap-vertical" size={30} color="#FFFFFF" />
          </TouchableOpacity>
        </View> */}
        <View style={styles.headerActionsRight} />
      </View>

      {!isCategoryFiltered && filtersVisible ? (
        <View style={styles.filters}>
          {FILTERS.map(filter => {
            const selected = activeFilter === filter;
            return (
              <TouchableOpacity
                key={filter}
                activeOpacity={0.8}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filter, selected && styles.selected]}>
                <Text style={[styles.filterText, selected && styles.selectedText]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      <FlatList
        key={`${isCategoryFiltered ? categoryId : 'shop'}-${typeId || 'all'}-${filtersVisible}`}
        data={isLoading ? [] : visibleProducts}
        numColumns={2}
        keyExtractor={item => item.id}
        renderItem={renderProduct}
        contentContainerStyle={[
          styles.list,
          {paddingBottom: insets.bottom + 22},
        ]}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        extraData={wishlistItems}
        onRefresh={
          isCategoryFiltered ? () => loadCategoryProducts(true) : undefined
        }
        refreshing={isRefreshing}
        ListHeaderComponent={
          typeDescription || isLoading ? (
            <View>
              {typeof typeDescription === 'string' &&
              typeDescription.trim() ? (
                <View style={styles.typeDescriptionCard}>
                  <View style={styles.typeDescriptionHeader}>
                    <View style={styles.typeDescriptionIconWrap}>
                      <Icon
                        name="information-circle-outline"
                        size={21}
                        color={COLORS.blue}
                      />
                    </View>
                    <View style={styles.typeDescriptionHeading}>
                      {/* <Text style={styles.typeDescriptionEyebrow}>
                        ABOUT THIS PRODUCT TYPE
                      </Text> */}
                      <Text style={styles.typeDescriptionTitle}>
                        {route?.params?.typeName || 'Product information'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.typeDescription}>
                    {typeDescription.trim()}
                  </Text>
                </View>
              ) : null}
              {isLoading ? (
                <ActivityIndicator
                  style={styles.loadingIndicator}
                  size="large"
                  color={COLORS.navy}
                />
              ) : null}
            </View>
          ) : null
        }
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>
                {hasError
                  ? 'Unable to load products.'
                  : 'No products found in this category.'}
              </Text>
              {hasError ? (
                <TouchableOpacity
                  onPress={loadCategoryProducts}
                  style={styles.retryButton}
                  accessibilityRole="button">
                  <Text style={styles.retryText}>Try again</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )
        }
      />
    </View>
  );
}
