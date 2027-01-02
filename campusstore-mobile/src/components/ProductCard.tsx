import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantityControl from '@/components/QuantityControl';
import { useCart } from '@/context/CartContext';
import { Product } from '@/types/product';
import { formatRupees } from '@/utils/format';

type ProductCardProps = {
  product: Product;
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addToCart, decrementQuantity, getProductCount } = useCart();
  const count = getProductCount(product.id);

  // If the remote image fails (e.g. no network), show the first letter instead.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.card}>
      {imageFailed ? (
        <View style={[styles.image, styles.fallback]}>
          <Text style={styles.fallbackText}>{product.name.charAt(0)}</Text>
        </View>
      ) : (
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="cover"
          accessibilityLabel={product.name}
          onError={() => setImageFailed(true)}
        />
      )}

      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.quantity}>{product.quantity}</Text>

        <View style={styles.footer}>
          <Text style={styles.price}>{formatRupees(product.price)}</Text>
          {count === 0 ? (
            <Pressable
              style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
              onPress={() => addToCart(product)}
              accessibilityRole="button"
              accessibilityLabel={`Add ${product.name}`}>
              <Text style={styles.addButtonText}>ADD</Text>
            </Pressable>
          ) : (
            <QuantityControl
              productName={product.name}
              count={count}
              onDecrease={() => decrementQuantity(product.id)}
              onIncrease={() => addToCart(product)}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    marginBottom: 14,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D6DCE8',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 120,
    backgroundColor: '#E2E8F0',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DBEAFE',
  },
  fallbackText: {
    fontSize: 36,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  body: {
    flex: 1,
    padding: 10,
  },
  name: {
    minHeight: 40, // room for 2 lines so cards line up
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  quantity: {
    marginTop: 4,
    fontSize: 12,
    color: '#64748B',
  },
  footer: {
    // Price above the button, so minus, count and plus also fit on narrow phones.
    marginTop: 8,
    gap: 8,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  addButton: {
    height: 40, // same height as QuantityControl, so the card does not jump
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#1E3A8A',
    backgroundColor: '#EFF6FF',
  },
  addButtonPressed: {
    backgroundColor: '#DBEAFE',
  },
  addButtonText: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E3A8A',
  },
});
