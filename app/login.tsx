import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useColorScheme
} from 'react-native';

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Feil', 'E-post og passord må fylles ut.');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: password.trim(),
    });

    if (error) {
      Alert.alert('Feil', error.message);
      return;
    }

    Alert.alert('Suksess', 'Du er logget inn.');
    router.push('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: isDark ? '#fff' : '#000' }]}>
        Logg inn
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            color: isDark ? '#fff' : '#000',
            backgroundColor: isDark ? '#1c1c1e' : '#fff',
            borderColor: isDark ? '#444' : '#ccc',
          },
        ]}
        placeholder="E-post"
        placeholderTextColor={isDark ? '#aaa' : '#666'}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={[
          styles.input,
          {
            color: isDark ? '#fff' : '#000',
            backgroundColor: isDark ? '#1c1c1e' : '#fff',
            borderColor: isDark ? '#444' : '#ccc',
          },
        ]}
        placeholder="Passord"
        placeholderTextColor={isDark ? '#aaa' : '#666'}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Pressable style={styles.button} onPress={handleLogin}>
        <Text style={{ color: isDark ? '#fff' : '#000' }}>Logg inn</Text>
      </Pressable>

      <Pressable onPress={() => router.push('/signup')}>
        <Text style={[styles.link, { color: isDark ? '#aaa' : '#333' }]}>
          Har du ikke bruker? Opprett konto
        </Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  button: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  link: {
    marginTop: 16,
    textAlign: 'center',
  },
});