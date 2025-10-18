import { Link } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';

export default function Home() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Revue</Text>
      <Link href="/auth">Go to Auth</Link>
      <Link href="/upload">Upload</Link>
      <Link href="/feed">Feed</Link>
      <Link href="/folders">Folders</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
