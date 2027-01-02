import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/format';

type FloatingCartBarProps = {
  // Extra space below the bar, e.g. for a tab bar drawn on top of the screen.
  bottomInset?: number;
};

// Place it after the scrolling list: it takes its own space, so it never covers the last product.
export default function FloatingCartBar({ bottomInset = 0 }: FloatingCartBarProps) {
  const router = useRouter();
  const { totalItems, totalAmount } = useCart();

  if (totalItems === 0) return null;

  const itemLabel = `${totalItems} ${totalItems === 1 ? 'item' : 'items'}`;

  return (
    <View style={[styles.wrapper, { paddingBottom: 10 + bottomInset }]}>
      <Pressable
        style={({ pressed }) => [styles.bar, pressed && styles.barPressed]}
        onPress={() => router.navigate('/cart')}
        accessibilityRole="button"
        accessibilityLabel={`View cart, ${itemLabel}, ${formatRupees(totalAmount)}`}>
        <View style={styles.summary}>
          <Text style={styles.count}>{itemLabel}</Text>
          <Text style={styles.amount}>{formatRupees(totalAmount)}</Text>
        </View>
        <Text style={styles.action}>View Cart ›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 16,
    paddingTop: 10,
    backgroundColor: '#F4F6FB',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: '#1E3A8A',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.25)',
  },
  barPressed: {
    opacity: 0.85,
  },
  summary: {
    flexShrink: 1,
  },
  count: {
    fontSize: 13,
    color: '#C7D2FE',
  },
  amount: {
    marginTop: 2,
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  action: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FBBF24',
  },
});
