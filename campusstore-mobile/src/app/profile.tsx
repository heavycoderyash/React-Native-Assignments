import { StyleSheet, Text, View } from 'react-native';

// Placeholder for A17. The protected profile comes in A18, so this shows no account details.
export default function ProfileScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>You are signed in.</Text>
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
