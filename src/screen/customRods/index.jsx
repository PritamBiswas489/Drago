import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Modal,
  Pressable,
  StatusBar,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppHeader from '../../commonComponents/AppHeader';
import api from '../../config/frontApi.config';
import { COLORS } from '../../theme/colors';
import styles from './style';

const PAGE_SIZE = 20;
const INITIAL_PAGE = 2;

export default function CustomRodsScreen({ navigation }) {
  const [rods, setRods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [isLoadingGallery, setIsLoadingGallery] = useState(false);
  const [galleryLoadError, setGalleryLoadError] = useState(false);
  const rodsRef = useRef([]);
  const nextPageRef = useRef(INITIAL_PAGE);
  const hasMoreRef = useRef(true);
  const requestInProgressRef = useRef(false);
  const requestPromiseRef = useRef(null);
  const galleryLoadPromiseRef = useRef(null);

  const loadPage = useCallback(
    async (page, replace = false) => {
      if (requestInProgressRef.current) {
        return requestPromiseRef.current || false;
      }

      requestInProgressRef.current = true;
      if (replace) {
        setIsLoading(!rodsRef.current.length);
        setIsRefreshing(Boolean(rodsRef.current.length));
        setHasError(false);
      } else {
        setIsLoadingMore(true);
        setLoadMoreError(false);
      }

      const request = (async () => {
        let succeeded = false;
        try {
          const response = await api.get('/get-custom-rods', {
            params: { per_page: PAGE_SIZE, page },
          });
          const pageData = response.data?.data;
          if (
            response.data?.status !== 'success' ||
            !Array.isArray(pageData?.data)
          ) {
            throw new Error('Invalid custom rods response');
          }

          const items = pageData.data.filter(
            item =>
              item && item.id != null && typeof item.image_url === 'string',
          );
          const currentItems = replace ? [] : rodsRef.current;
          const existingIds = new Set(currentItems.map(item => String(item.id)));
          const updatedItems = [
            ...currentItems,
            ...items.filter(item => !existingIds.has(String(item.id))),
          ];
          rodsRef.current = updatedItems;
          setRods(updatedItems);
          const currentPage = Number(pageData.current_page) || page;
          const lastPage = Number(pageData.last_page) || currentPage;
          nextPageRef.current = currentPage + 1;
          hasMoreRef.current = currentPage < lastPage && items.length > 0;
          succeeded = true;
        } catch (error) {
          console.error('Failed to load custom rods:', error);
          if (replace) {
            setHasError(true);
          } else {
            setLoadMoreError(true);
          }
        } finally {
          setIsLoading(false);
          setIsRefreshing(false);
          setIsLoadingMore(false);
        }
        return succeeded;
      })();
      requestPromiseRef.current = request;

      try {
        return await request;
      } finally {
        requestInProgressRef.current = false;
        requestPromiseRef.current = null;
      }
    },
    [],
  );

  useEffect(() => {
    loadPage(INITIAL_PAGE, true);
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (!requestInProgressRef.current && hasMoreRef.current) {
      loadPage(nextPageRef.current);
    }
  }, [loadPage]);

  const loadAllGalleryPages = useCallback(async () => {
    if (!hasMoreRef.current || galleryLoadPromiseRef.current) {
      return galleryLoadPromiseRef.current;
    }

    setIsLoadingGallery(true);
    setGalleryLoadError(false);
    const request = (async () => {
      while (hasMoreRef.current) {
        const succeeded = await loadPage(nextPageRef.current);
        if (!succeeded) {
          setGalleryLoadError(true);
          break;
        }
      }
    })();
    galleryLoadPromiseRef.current = request;

    try {
      await request;
    } finally {
      galleryLoadPromiseRef.current = null;
      setIsLoadingGallery(false);
    }
  }, [loadPage]);

  const openGallery = index => {
    setSelectedIndex(index);
    loadAllGalleryPages();
  };

  const selectedRod =
    selectedIndex == null ? null : rods[selectedIndex] || null;

  const renderRod = ({ item, index }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => openGallery(index)}
      accessibilityRole="button"
      accessibilityLabel={`View custom rod image ${index + 1}`}
    >
      <Image source={{ uri: item.image_url }} style={styles.image} />
      <View style={styles.imageAction}>
        <Icon name="expand-outline" size={17} color="#FFFFFF" />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.page}>
      <AppHeader title="Custom Rods" onBack={() => navigation.goBack()} />
      <FlatList
        data={rods}
        numColumns={2}
        keyExtractor={item => String(item.id)}
        renderItem={renderRod}
        contentContainerStyle={styles.list}
        columnWrapperStyle={styles.column}
        onRefresh={() => loadPage(INITIAL_PAGE, true)}
        refreshing={isRefreshing}
        onEndReached={loadMore}
        onEndReachedThreshold={0.45}
        ListHeaderComponent={
          <View style={styles.intro}>
            <Text style={styles.eyebrow}>MADE FOR YOUR NEXT CATCH</Text>
            <Text style={styles.heading}>Built by hand. Ready for water.</Text>
            <Text style={styles.description}>
              Explore custom rod builds from the Drago collection. Tap any photo
              to view it up close.
            </Text>
            {/* <Text style={styles.count}>
              {rods.length ? `${rods.length} rods shown` : 'Custom rod gallery'}
            </Text> */}
          </View>
        }
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.state}>
              <ActivityIndicator size="large" color={COLORS.blue} />
              <Text style={styles.stateText}>Loading custom rods...</Text>
            </View>
          ) : (
            <View style={styles.state}>
              <Text style={styles.stateText}>
                {hasError ? 'Unable to load custom rods.' : 'No rods to show.'}
              </Text>
              {hasError ? (
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => loadPage(INITIAL_PAGE, true)}
                  accessibilityRole="button"
                >
                  <Text style={styles.retryText}>Try again</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          )
        }
        ListFooterComponent={
          isLoadingMore ? (
            <ActivityIndicator
              style={styles.footer}
              size="small"
              color={COLORS.blue}
            />
          ) : loadMoreError ? (
            <TouchableOpacity
              style={styles.moreRetry}
              onPress={loadMore}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>
                Couldn’t load more · Try again
              </Text>
            </TouchableOpacity>
          ) : null
        }
        showsVerticalScrollIndicator={false}
      />

      <Modal
        visible={Boolean(selectedRod)}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedIndex(null)}
      >
        <SafeAreaView style={styles.gallery} edges={['top', 'bottom']}>
          <StatusBar backgroundColor="#07131D" barStyle="light-content" />
          <View style={styles.galleryHeader}>
            <Text style={styles.galleryCount}>
              {selectedIndex + 1} / {rods.length}
            </Text>
            <Pressable
              style={styles.closeButton}
              onPress={() => setSelectedIndex(null)}
              accessibilityRole="button"
              accessibilityLabel="Close gallery"
            >
              <Icon name="close" size={26} color="#FFFFFF" />
            </Pressable>
          </View>
          <View style={styles.galleryImageWrap}>
            <Image
              source={{ uri: selectedRod?.image_url }}
              style={styles.galleryImage}
              resizeMode="contain"
            />
          </View>
          <View style={styles.galleryControls}>
            <Pressable
              style={[
                styles.galleryNav,
                selectedIndex === 0 && styles.galleryNavDisabled,
              ]}
              disabled={selectedIndex === 0}
              onPress={() => setSelectedIndex(index => index - 1)}
              accessibilityRole="button"
              accessibilityLabel="Previous image"
            >
              <Icon name="chevron-back" size={26} color="#FFFFFF" />
            </Pressable>
            {isLoadingGallery ? (
              <Text style={styles.galleryCaption}>
                Loading all gallery images...
              </Text>
            ) : galleryLoadError ? (
              <Pressable
                onPress={loadAllGalleryPages}
                accessibilityRole="button"
                accessibilityLabel="Retry loading all gallery images"
              >
                <Text style={styles.galleryCaption}>
                  Couldn’t load all images · Tap to retry
                </Text>
              </Pressable>
            ) : (
              <Text style={styles.galleryCaption}>DRAGO CUSTOM RODS</Text>
            )}
            <Pressable
              style={[
                styles.galleryNav,
                selectedIndex >= rods.length - 1 && styles.galleryNavDisabled,
              ]}
              disabled={selectedIndex >= rods.length - 1}
              onPress={() => setSelectedIndex(index => index + 1)}
              accessibilityRole="button"
              accessibilityLabel="Next image"
            >
              <Icon name="chevron-forward" size={26} color="#FFFFFF" />
            </Pressable>
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
}
