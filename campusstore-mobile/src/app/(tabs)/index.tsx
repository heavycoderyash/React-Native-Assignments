import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ActivityIndicator,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import CategoryCard from '@/components/CategoryCard';
import FloatingCartBar from '@/components/FloatingCartBar';
import { Category, toCategory } from '@/types/category';
import { supabase, supabaseConfigError } from '@/utils/supabase';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // iOS draws the tab bar over the screen and includes it in the bottom inset.
  // Android already ends the screen above the tab bar.
  const cartBarInset = Platform.OS === 'ios' ? insets.bottom : 0;
  const [searchQuery, setSearchQuery] = useState('');
  const trimmedQuery = searchQuery.trim();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(supabase !== null);
  const [errorMessage, setErrorMessage] = useState<string | null>(supabaseConfigError);

  // Empty dependency array: fetch once each time Home mounts.
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let isActive = true;

    const loadCategories = async () => {
      const { data, error } = await client
        .from('category')
        .select('id, name, image')
        .order('id');

      // Home was unmounted while waiting, so this response is no longer needed.
      if (!isActive) return;

      if (error) {
        console.warn('Loading categories failed:', error.message);
        setErrorMessage('The store could not be reached. Check your connection and Supabase settings, then reopen the app.');
      } else {
        setCategories(data.map(toCategory));
      }
      setLoading(false);
    };

    loadCategories();

    return () => {
      isActive = false;
    };
  }, []);

  const handleCategoryPress = (category: Category) => {
    // navigate (not push) so a double tap does not open the same category twice.
    router.navigate({ pathname: '/category/[id]', params: { id: category.id } });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.logoBadge}>
            <Text style={styles.logoText}>CS</Text>
          </View>
          <View style={styles.headerTextBlock}>
            <Text style={styles.appName}>CampusStore</Text>
            <Text style={styles.tagline}>Ready for your next class</Text>
          </View>
          <Pressable
            style={({ pressed }) => [styles.accountButton, pressed && styles.accountPressed]}
            onPress={() => router.navigate('/profile')}
            accessibilityRole="button"
            accessibilityLabel="Open your account">
            <Text style={styles.accountText}>Account</Text>
          </Pressable>
        </View>

        <View style={styles.locationRow}>
          <Text style={styles.locationLabel}>Delivering to</Text>
          <Text style={styles.locationValue}>Hostel Block C, North Campus</Text>
        </View>
      </View>

      {/* Controlled search */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search notebooks, pens, snacks, bottles..."
            placeholderTextColor="#7A8699"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <Pressable
              style={styles.clearButton}
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search">
              <Text style={styles.clearButtonText}>Clear</Text>
            </Pressable>
          )}
        </View>
        {trimmedQuery.length > 0 && (
          <Text style={styles.searchPreview}>
            Searching for: <Text style={styles.searchPreviewQuery}>{trimmedQuery}</Text>
          </Text>
        )}
      </View>

      {/* Scrollable content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Shop by Category</Text>
          <Text style={styles.sectionIntro}>
            Everything you need between lectures, labs and late-night study sessions. Browse
            stationery, snacks, study gear, water bottles and hostel room essentials — all picked
            for campus life.
          </Text>
        </View>

        {loading ? (
          <View style={styles.statusCard}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.statusText}>Loading categories...</Text>
          </View>
        ) : errorMessage ? (
          <View style={[styles.statusCard, styles.errorCard]} accessibilityRole="alert">
            <Text style={[styles.statusTitle, styles.errorTitle]}>
              Couldn&apos;t load categories
            </Text>
            <Text style={styles.statusText}>{errorMessage}</Text>
          </View>
        ) : categories.length === 0 ? (
          <View style={styles.statusCard}>
            <Text style={styles.statusTitle}>No categories yet</Text>
            <Text style={styles.statusText}>
              The campus store hasn&apos;t added anything to the catalogue. Check back soon.
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} onPress={handleCategoryPress} />
            ))}
          </View>
        )}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Exam week tip</Text>
          <Text style={styles.infoText}>
            Stock up on highlighters and sticky notes before the library rush begins.
          </Text>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoPill}>
            <Text style={styles.infoPillValue}>
              {loading || errorMessage ? '–' : categories.length}
            </Text>
            <Text style={styles.infoPillLabel}>Categories</Text>
          </View>
          <View style={styles.infoPill}>
            <Text style={styles.infoPillValue}>9 AM</Text>
            <Text style={styles.infoPillLabel}>Store opens</Text>
          </View>
          <View style={styles.infoPill}>
            <Text style={styles.infoPillValue}>Gate 2</Text>
            <Text style={styles.infoPillLabel}>Pickup point</Text>
          </View>
        </View>
      </ScrollView>

      <FloatingCartBar bottomInset={cartBarInset} />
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
    backgroundColor: COLORS.primary,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    backgroundColor: COLORS.primary,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoBadge: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  headerTextBlock: {
    flex: 1,
  },
  accountButton: {
    height: 44,
    justifyContent: 'center',
    marginLeft: 10,
    paddingHorizontal: 14,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  accountPressed: {
    opacity: 0.7,
  },
  accountText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  tagline: {
    fontSize: 14,
    color: '#C7D2FE',
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  locationLabel: {
    fontSize: 13,
    color: '#C7D2FE',
    marginRight: 6,
  },
  locationValue: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchWrapper: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: COLORS.background,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    fontSize: 15,
    color: COLORS.textDark,
  },
  clearButton: {
    marginLeft: 10,
    height: 48,
    paddingHorizontal: 14,
    borderRadius: 12,
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchPreview: {
    marginTop: 10,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  searchPreviewQuery: {
    fontWeight: '700',
    color: COLORS.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  statusCard: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  errorCard: {
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
  },
  statusTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  errorTitle: {
    color: '#B91C1C',
  },
  statusText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    color: COLORS.textMuted,
  },
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  sectionIntro: {
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  infoCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#FEF3C7',
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#92400E',
  },
  infoText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#78350F',
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    gap: 10,
  },
  infoPill: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoPillValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  infoPillLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
});
