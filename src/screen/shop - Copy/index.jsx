import React, {useMemo, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Pressable,
  StatusBar,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {PRODUCTS} from '../../data/products';
import {COLORS} from '../../theme/colors';
import styles from './style';

const FILTERS = ['All', 'Spinning', 'Casting', 'Offshore'];

export default function ShopScreen({navigation}) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [filtersVisible, setFiltersVisible] = useState(true);
  const [sortAscending, setSortAscending] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);

  const visibleProducts = useMemo(() => {
    const filtered = activeFilter === 'All'
      ? [...PRODUCTS]
      : PRODUCTS.filter(product => product.category === activeFilter);

    return filtered.sort((a, b) =>
      sortAscending ? a.price - b.price : b.price - a.price,
    );
  }, [activeFilter, sortAscending]);

  const toggleWishlist = productId => {
    setWishlistIds(current =>
      current.includes(productId)
        ? current.filter(id => id !== productId)
        : [...current, productId],
    );
  };

  const renderProduct = ({item}) => {
    const isWishlisted = wishlistIds.includes(item.id);

    return (
      <Pressable
        style={styles.card}
        onPress={() => navigation.navigate('ProductDetails', {product: item})}>
        <View style={styles.imageWrap}>
          <Image source={item.image} style={styles.image} resizeMode="cover" />
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => toggleWishlist(item.id)}
            style={styles.heart}
            accessibilityRole="button"
            accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}>
            <Icon
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={27}
              color={isWishlisted ? '#E53950' : '#111820'}
            />
          </TouchableOpacity>
        </View>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.price}>${Number(item.price).toFixed(2)}</Text>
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
        <TouchableOpacity
          style={styles.headerAction}
          activeOpacity={0.65}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          onPress={() => setFiltersVisible(value => !value)}
          accessibilityRole="button"
          accessibilityLabel="Show or hide product filters">
          <Icon name="options" size={30} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Custom Rods</Text>

        <TouchableOpacity
          style={styles.headerAction}
          activeOpacity={0.65}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          onPress={() => setSortAscending(value => !value)}
          accessibilityRole="button"
          accessibilityLabel={sortAscending ? 'Sort by price high to low' : 'Sort by price low to high'}>
          <Icon name="swap-vertical" size={30} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {filtersVisible ? (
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
        key={filtersVisible ? 'filters-visible' : 'filters-hidden'}
        data={visibleProducts}
        numColumns={2}
        keyExtractor={item => item.id}
        renderItem={renderProduct}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
        extraData={wishlistIds}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No rods found in this category.</Text>
          </View>
        }
      />
    </View>
  );
}
