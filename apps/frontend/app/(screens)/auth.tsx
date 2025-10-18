import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { api } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function AuthScreen() {
  const router = useRouter();
  const setToken = useAuthStore((s) => s.setToken);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const signup = async () => {
    try {
      setLoading(true);
      await api.post('/auth/signup', { email, password });
      Alert.alert('Signed up. Now log in.');
    } catch (e: any) {
      Alert.alert('Signup failed', e?.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  const login = async () => {
    try {
      setLoading(true);
      const r = await api.post('/auth/login', { email, password });
      const token = r.data.access_token;
      setToken(token);
      router.push('/feed');
    } catch (e: any) {
      Alert.alert('Login failed', e?.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Auth</Text>
      <TextInput placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} style={styles.input} />
      <TextInput placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} />
      <Button title={loading ? '...' : 'Sign Up'} onPress={signup} />
      <View style={{ height: 8 }} />
      <Button title={loading ? '...' : 'Log In'} onPress={login} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, justifyContent: 'center' },
  title: { fontSize: 22, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 8 },
});
