import { useEffect, useState } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { useCart } from '@/context/CartContext';
import { Category, toCategory } from '@/types/category';
import { Product, toProduct } from '@/types/product';
import { supabase, supabaseConfigError } from '@/utils/supabase';

type Status = 'loading' | 'error' | 'notFound' | 'ready';

// Fills the gap beside the last card when the product count is odd. Layout only, not a product.
type EmptyCell = { id: 'empty-cell'; isEmptyCell: true };
const EMPTY_CELL: EmptyCell = { id: 'empty-cell', isEmptyCell: true };

export default function CategoryScreen() {
  const router = useRouter();
  const { cartItems } = useCart();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [status, setStatus] = useState<Status>('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [imageFailed, setImageFailed] = useState(false);

  // Runs again whenever the route id changes.
  useEffect(() => {
    let isActive = true;

    const loadCategory = async () => {
      // Clear the previous category so its data never shows under a new id.
      setStatus('loading');
      setErrorMessage('');
      setCategory(null);
      setProducts([]);
      setImageFailed(false);

      if (!supabase) {
        setErrorMessage(supabaseConfigError ?? 'Supabase is not configured.');
        setStatus('error');
        return;
      }

      // Database ids are whole numbers, so anything else cannot match a category.
      if (!/^\d+$/.test(id)) {
        setStatus('notFound');
        return;
      }

      // Neither query needs the other's result, so run both at the same time.
      const [categoryResult, productsResult] = await Promise.all([
        supabase.from('category').select('id, name, image').eq('id', id).maybeSingle(),
        supabase
          .from('products')
          .select('id, name, image, category_id, quantity, price')
          .eq('category_id', id)
          .order('id'),
      ]);

      // The id changed or the screen closed while waiting: ignore this old response.
      if (!isActive) return;

      const error = categoryResult.error ?? productsResult.error;
      if (error) {
        console.warn('Loading category failed:', error.message);
        setErrorMessage(
          'The store could not be reached. Check your connection and Supabase settings, then open this category again.',
        );
        setStatus('error');
        return;
      }

      // maybeSingle returns null (not an error) when no row matches.
      if (!categoryResult.data) {
        setStatus('notFound');
        return;
      }

      setCategory(toCategory(categoryResult.data));
      setProducts((productsResult.data ?? []).map(toProduct));
      setStatus('ready');
    };

    loadCategory();

    return () => {
      isActive = false;
    };
  }, [id]);

  const gridItems: (Product | EmptyCell)[] =
    products.length % 2 === 1 ? [...products, EMPTY_CELL] : products;

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <Stack.Screen options={{ title: category?.name ?? 'Category' }} />

      {status === 'loading' ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.messageText}>Loading products...</Text>
        </View>
      ) : status === 'error' ? (
        <View style={styles.centered} accessibilityRole="alert">
          <Text style={[styles.messageIcon, styles.errorIcon]}>!</Text>
          <Text style={styles.messageTitle}>Couldn&apos;t load this category</Text>
          <Text style={styles.messageText}>{errorMessage}</Text>
          <BackButton onPress={goBack} />
        </View>
      ) : category ? (
        <FlatList
          data={gridItems}
          renderItem={({ item }) =>
            'isEmptyCell' in item ? (
              <View style={styles.emptyCell} />
            ) : (
              <ProductCard product={item} />
            )
          }
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              {imageFailed ? (
                <View style={[styles.banner, styles.bannerFallback]}>
                  <Text style={styles.bannerFallbackText}>{category.name.charAt(0)}</Text>
                </View>
              ) : (
                <Image
                  source={{ uri: category.image }}
                  style={styles.banner}
                  resizeMode="cover"
                  accessibilityIgnoresInvertColors
                  onError={() => setImageFailed(true)}
                />
              )}
              <Text style={styles.title}>{category.name}</Text>
              <Text style={styles.meta}>
                {products.length} {products.length === 1 ? 'item' : 'items'} available
              </Text>
              {/* Temporary cart check, replaced by the cart bar in A13. */}
              <Text style={styles.meta}>
                Cart test: {cartItems.reduce((sum, item) => sum + item.count, 0)} units in{' '}
                {cartItems.length} rows
              </Text>
            </View>
          }
          ListEmptyComponent={
            // Valid category, but nothing stocked yet (different from "not found").
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>0</Text>
              <Text style={styles.emptyTitle}>No products here yet</Text>
              <Text style={styles.emptyText}>
                {category.name} is a real category, but the shelf is empty right now. Check back
                after the next campus restock.
              </Text>
            </View>
          }
        />
      ) : (
        <View style={styles.centered}>
          <Text style={styles.messageIcon}>?</Text>
          <Text style={styles.messageTitle}>Category not found</Text>
          <Text style={styles.messageText}>
            We couldn&apos;t find a category with ID &quot;{id}&quot;. It may have been removed or the
            link is incorrect.
          </Text>
          <BackButton onPress={goBack} />
        </View>
      )}
    </SafeAreaView>
  );
}

function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Go back to Home">
      <Text style={styles.backButtonText}>Back to Home</Text>
    </Pressable>
  );
}

const COLORS = {
  primary: '#1E3A8A',
  accent: '#F59E0B',
  background: '#F4F6FB',
  surface: '#FFFFFF',
  textDark: '#0F172A',
  textMuted: '#475569',
  border: '#D6DCE8',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
  },
  banner: {
    width: '100%',
    height: 140,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
  },
  bannerFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DBEAFE',
  },
  bannerFallbackText: {
    fontSize: 56,
    fontWeight: '800',
    color: COLORS.primary,
  },
  title: {
    marginTop: 16,
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  meta: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  listHeader: {
    marginBottom: 16,
  },
  row: {
    // Two cards per row: ProductCard is 48% wide, so space-between leaves a gap in the middle.
    justifyContent: 'space-between',
  },
  emptyCell: {
    width: '48%', // same width as ProductCard
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    textAlign: 'center',
    lineHeight: 64,
    fontSize: 28,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    overflow: 'hidden',
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  emptyText: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: COLORS.textMuted,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  messageIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    textAlign: 'center',
    lineHeight: 72,
    fontSize: 36,
    fontWeight: '800',
    color: '#B91C1C',
    backgroundColor: '#FEE2E2',
    overflow: 'hidden',
  },
  errorIcon: {
    color: '#92400E',
    backgroundColor: '#FEF3C7',
  },
  messageTitle: {
    marginTop: 16,
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  messageText: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: COLORS.textMuted,
  },
  backButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  backButtonPressed: {
    opacity: 0.8,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
