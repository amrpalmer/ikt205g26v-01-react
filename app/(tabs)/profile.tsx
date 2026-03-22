import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { supabase } from '@/lib/supabase';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';

export default function ProfileScreen() {
  const [email, setEmail] = useState('');

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      setEmail(user?.email ?? '');
    };

    getUser();
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Feil', error.message);
      return;
    }

    Alert.alert('Suksess', 'Du er logget ut.');
    router.push('/login')
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Profil</ThemedText>
      <ThemedText>Innlogget som:</ThemedText>
      <ThemedText type="subtitle">{email}</ThemedText>

      <Pressable style={styles.button} onPress={handleLogout}>
        <ThemedText>Logg ut</ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    paddingTop: 60,
    gap: 12,
  },
  button: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    marginTop: 16,
  },
});