import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Animated,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
import {COLORS} from '../../theme/colors';
import styles from './style';

const SKELETON_TYPES = Array.from({length: 6}, (_, index) => ({
  id: `skeleton-${index}`,
}));

function SkeletonCard({opacity}) {
  return (
    <View style={styles.card}>
      <Animated.View style={[styles.skeletonImage, {opacity}]} />
      <Animated.View style={[styles.skeletonName, {opacity}]} />
    </View>
  );
}

export default function CategoryTypeScreen({navigation, route}) {
  const insets = useSafeAreaInsets();
  const category = route?.params?.category;
  const slug = category?.slug;
  const categoryId = category?.id;
  const categoryTitle = category?.title;
  const initialTypes = route?.params?.categoryTypes;
  const hasInitialTypes = Array.isArray(initialTypes);
  const [categoryTypes, setCategoryTypes] = useState(
    hasInitialTypes ? initialTypes : [],
  );
  const [isLoading, setIsLoading] = useState(!hasInitialTypes);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasError, setHasError] = useState(false);
  const pulse = useRef(new Animated.Value(0.35)).current;

  const loadCategoryTypes = useCallback(
    async (refresh = false) => {
      if (!slug) {
        console.error('Cannot load category types without a category slug.');
        setHasError(true);
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setHasError(false);

      try {
        const response = await api.get(
          `/categories/${encodeURIComponent(slug)}/types`,
        );
        if (
          response.data?.status !== 'success' ||
          !Array.isArray(response.data?.data)
        ) {
          throw new Error('Invalid category types response');
        }

        if (!response.data.data.length) {
          if (categoryId == null) {
            throw new Error('Cannot open products without a category id.');
          }
          navigation.replace('Shop', {
            categoryId,
            categoryTitle,
          });
          return;
        }

        setCategoryTypes(response.data.data);
      } catch (error) {
        console.error('Failed to load category types:', error);
        setHasError(true);
      } finally {
        if (refresh) {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    },
    [categoryId, categoryTitle, navigation, slug],
  );

  useEffect(() => {
    if (!hasInitialTypes) {
      loadCategoryTypes();
    }
  }, [hasInitialTypes, loadCategoryTypes]);

  useEffect(() => {
    if (!isLoading) {
      return undefined;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0.35,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();

    return () => animation.stop();
  }, [isLoading, pulse]);

  const renderCategoryType = ({item}) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => {
        if (item.typename?.trim().toLowerCase() === 'custom rods') {
          navigation.navigate('CustomRods');
          return;
        }

        navigation.navigate('Shop', {
          categoryId,
          typeId: item.id,
          categoryTitle,
          typeName: item.typename,
          typeDescription: item.typedesc,
        });
      }}
      accessibilityRole="button"
      accessibilityLabel={`View ${item.typename} products`}>
      {item.typeimage_full ? (
        <Image
          source={{uri: item.typeimage_full}}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={`${item.typename} category type`}
        />
      ) : (
        <View style={styles.imagePlaceholder} />
      )}
      <Text style={styles.name}>{item.typename}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.page}>
      <AppHeader
        title={category?.title ? `${category.title}` : 'Category Types'}
        onBack={() => navigation.goBack()}
        // rightIcon="search-outline"
      />
      <FlatList
        data={isLoading ? SKELETON_TYPES : categoryTypes}
        numColumns={2}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={[
          styles.list,
          {paddingBottom: insets.bottom + 16},
        ]}
        columnWrapperStyle={styles.columnWrapper}
        ListHeaderComponent={
          typeof category?.categorydesc === 'string' &&
          category.categorydesc.trim() ? (
            <View style={styles.descriptionCard}>
              <View style={styles.descriptionHeader}>
                <View style={styles.descriptionIconWrap}>
                  <Icon
                    name="information-circle-outline"
                    size={21}
                    color={COLORS.blue}
                  />
                </View>
                <View style={styles.descriptionHeading}>
                  {/* <Text style={styles.descriptionEyebrow}>ABOUT CATEGORY</Text> */}
                  <Text style={styles.descriptionTitle}>
                    {categoryTitle}
                  </Text>
                </View>
              </View>
              <Text style={styles.descriptionText}>
                {category.categorydesc.trim()}
              </Text>
            </View>
          ) : null
        }
        onRefresh={() => loadCategoryTypes(true)}
        refreshing={isRefreshing}
        renderItem={
          isLoading
            ? () => <SkeletonCard opacity={pulse} />
            : renderCategoryType
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>
              {hasError
                ? 'Unable to load category types.'
                : 'No category types found.'}
            </Text>
            {hasError ? (
              <TouchableOpacity
                onPress={loadCategoryTypes}
                style={styles.retryButton}
                accessibilityRole="button">
                <Text style={styles.retryText}>Try again</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
