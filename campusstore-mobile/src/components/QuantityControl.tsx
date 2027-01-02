import { Pressable, StyleSheet, Text, View } from 'react-native';

type QuantityControlProps = {
  productName: string;
  count: number;
  onDecrease: () => void;
  onIncrease: () => void;
};

// Minus, count and plus. The count always comes from the cart; nothing is stored here.
export default function QuantityControl({
  productName,
  count,
  onDecrease,
  onIncrease,
}: QuantityControlProps) {
  return (
    <View style={styles.container}>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={onDecrease}
        accessibilityRole="button"
        accessibilityLabel={`Decrease ${productName}`}>
        <Text style={styles.symbol}>−</Text>
      </Pressable>
      <Text
        style={styles.count}
        accessibilityLabel={`${count} in cart`}
        accessibilityLiveRegion="polite">
        {count}
      </Text>
      <Pressable
        style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
        onPress={onIncrease}
        accessibilityRole="button"
        accessibilityLabel={`Increase ${productName}`}>
        <Text style={styles.symbol}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 40,
    borderRadius: 8,
    backgroundColor: '#1E3A8A',
    overflow: 'hidden',
  },
  button: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPressed: {
    backgroundColor: '#1E40AF',
  },
  symbol: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  count: {
    flex: 1,
    minWidth: 28,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
