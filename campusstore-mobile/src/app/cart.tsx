import { useState } from 'react';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CartRow from '@/components/CartRow';
import { useCart } from '@/context/CartContext';
import { formatRupees } from '@/utils/format';

export default function CartScreen() {
  const router = useRouter();
  const {
    cartItems,
    totalItems,
    totalAmount,
    addToCart,
    decrementQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const [confirmingClear, setConfirmingClear] = useState(false);

  if (cartItems.length === 0) {
    return (
      <SafeAreaView style={[styles.safeArea, styles.empty]} edges={['left', 'right', 'bottom']}>
        <Text style={styles.emptyIcon}>0</Text>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptyText}>Add a few campus essentials and they will show up here.</Text>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}
          onPress={() => router.dismissTo('/')}
          accessibilityRole="button">
          <Text style={styles.primaryButtonText}>Start Shopping</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['left', 'right', 'bottom']}>
      <FlatList
        data={cartItems}
        renderItem={({ item }) => (
          <CartRow
            item={item}
            onDecrease={() => decrementQuantity(item.product.id)}
            onIncrease={() => addToCart(item.product)}
            onRemove={() => removeFromCart(item.product.id)}
          />
        )}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>
            Total ({totalItems} {totalItems === 1 ? 'item' : 'items'})
          </Text>
          <Text style={styles.totalAmount}>{formatRupees(totalAmount)}</Text>
        </View>

        {confirmingClear ? (
          <View accessibilityRole="alert">
            <Text style={styles.confirmText}>Remove everything from your cart?</Text>
            <View style={styles.confirmRow}>
              <Pressable
                style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
                onPress={() => setConfirmingClear(false)}
                accessibilityRole="button">
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.dangerButton, pressed && styles.pressed]}
                onPress={clearCart}
                accessibilityRole="button">
                <Text style={styles.primaryButtonText}>Yes, clear cart</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable
            style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
            onPress={() => setConfirmingClear(true)}
            accessibilityRole="button">
            <Text style={styles.clearButtonText}>Clear Cart</Text>
          </Pressable>
        )}
      </View>
    </SafeAreaView>
  );
}

const COLORS = {
  primary: '#1E3A8A',
  danger: '#B91C1C',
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
  list: {
    padding: 16,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.surface,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 15,
    color: COLORS.textMuted,
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  clearButton: {
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  clearButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.danger,
  },
  confirmText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textDark,
  },
  confirmRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  secondaryButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textDark,
  },
  dangerButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: COLORS.danger,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    textAlign: 'center',
    lineHeight: 72,
    fontSize: 32,
    fontWeight: '800',
    color: '#92400E',
    backgroundColor: '#FEF3C7',
    overflow: 'hidden',
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textDark,
  },
  emptyText: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    color: COLORS.textMuted,
  },
  primaryButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  pressed: {
    opacity: 0.8,
  },
});
