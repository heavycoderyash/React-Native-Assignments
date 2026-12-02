import { useState } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ProductCard from '@/components/ProductCard';
import { categories } from '@/data/categories';
import { Product, products } from '@/data/products';

export default function CategoryScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [imageFailed, setImageFailed] = useState(false);

  // One screen for every category: look up the one whose id matches the route.
  const category = categories.find((item) => item.id === id);

  // Many products can belong to one category, so use filter (find returns only one).
  const categoryProducts = products.filter((product) => product.categoryId === id);

  const handleAdd = (product: Product) => {
    Alert.alert('Cart coming soon', `${product.name} (₹${product.price}) will be addable soon!`);
  };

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

      {category ? (
        <ScrollView contentContainerStyle={styles.content}>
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
            {categoryProducts.length} {categoryProducts.length === 1 ? 'item' : 'items'} available
          </Text>

          <View style={styles.productGrid}>
            {categoryProducts.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={handleAdd} />
            ))}
          </View>
        </ScrollView>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundCode}>?</Text>
          <Text style={styles.notFoundTitle}>Category not found</Text>
          <Text style={styles.notFoundText}>
            We couldn&apos;t find a category with ID &quot;{id ?? 'unknown'}&quot;. It may have been
            removed or the link is incorrect.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back to Home">
            <Text style={styles.backButtonText}>Back to Home</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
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
    marginTop: 18,
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  meta: {
    marginTop: 4,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  productGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  notFoundCode: {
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
  notFoundTitle: {
    marginTop: 16,
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  notFoundText: {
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
