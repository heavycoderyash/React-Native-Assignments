import { StyleSheet, Text, View } from 'react-native';

import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/format';

// Minimal route for A13. The full cart screen comes in A14.
export default function CartScreen() {
  const { totalItems, totalAmount } = useCart();

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        {totalItems} {totalItems === 1 ? 'item' : 'items'} · {formatRupees(totalAmount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F4F6FB',
  },
  text: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0F172A',
  },
});
