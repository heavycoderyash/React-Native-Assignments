import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import QuantityControl from '@/components/QuantityControl';
import { CartItem } from '@/types/cart';
import { formatRupees } from '@/utils/format';

type CartRowProps = {
  item: CartItem;
  onDecrease: () => void;
  onIncrease: () => void;
  onRemove: () => void;
};

export default function CartRow({ item, onDecrease, onIncrease, onRemove }: CartRowProps) {
  const { product, count } = item;
  // If the remote image fails (e.g. no network), show the first letter instead.
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <View style={styles.row}>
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

      <View style={styles.details}>
        <Text style={styles.name} numberOfLines={2}>
          {product.name}
        </Text>
        <Text style={styles.meta}>
          {product.quantity} · {formatRupees(product.price)} each
        </Text>

        <View style={styles.controls}>
          <View style={styles.quantity}>
            <QuantityControl
              productName={product.name}
              count={count}
              onDecrease={onDecrease}
              onIncrease={onIncrease}
            />
          </View>
          <Text style={styles.lineTotal}>{formatRupees(product.price * count)}</Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.removeButton, pressed && styles.removePressed]}
          onPress={onRemove}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Remove ${product.name} from cart`}>
          <Text style={styles.removeText}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D6DCE8',
    backgroundColor: '#FFFFFF',
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DBEAFE',
  },
  fallbackText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  details: {
    flex: 1,
    marginLeft: 12,
  },
  name: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '700',
    color: '#0F172A',
  },
  meta: {
    marginTop: 4,
    fontSize: 13,
    color: '#64748B',
  },
  controls: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 10,
  },
  quantity: {
    width: 116,
  },
  lineTotal: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  removeButton: {
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  removePressed: {
    opacity: 0.6,
  },
  removeText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#B91C1C',
  },
});
