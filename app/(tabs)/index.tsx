import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { supabase } from '@/lib/supabase';
import { Image } from 'expo-image';
import * as Notifications from 'expo-notifications';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet } from 'react-native';

type Note = {
  id: string;
  title: string;
  content: string;
  created_by_email: string | null;
  updated_at: string;
  image_url: string | null;
};

async function registerForPushNotificationsAsync() {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    Alert.alert('Varsler avslått', 'Du må tillate varsler for å få notifikasjoner.');
    return null;
  }

  const token = await Notifications.getExpoPushTokenAsync({
  projectId: '787b357b-089a-4f23-b787-2e5c1b4774cc',
  });
  return token.data;
}

export default function WorkNotesScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [expoPushToken, setExpoPushToken] = useState('');

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      if (token) setExpoPushToken(token);
    });
  }, []);

  const fetchNotes = async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('updated_at', { ascending: false });

    if (error) {
      Alert.alert('Feil', error.message);
      return;
    }

    setNotes((data as Note[]) ?? []);
  };

  useFocusEffect(
    useCallback(() => {
      fetchNotes();
    }, [])
  );

  return (
    <ThemedView style={styles.flex}>
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedText type="title">Jobb Notater</ThemedText>

        {notes.length === 0 ? (
          <ThemedText>Ingen notater ennå.</ThemedText>
        ) : (
          notes.map((note) => (
            <Pressable
              key={note.id}
              style={styles.card}
              onPress={() => router.push(`/(tabs)/note_details/${note.id}`)}
            >
              <ThemedView style={styles.cardContent}>
                <ThemedView style={styles.textContainer}>
                  <ThemedText type="subtitle">{note.title}</ThemedText>
                  <ThemedText numberOfLines={1}>
                    {note.content || 'Ingen tekst'}
                  </ThemedText>
                  <ThemedText>{note.created_by_email ?? 'Ukjent bruker'}</ThemedText>
                  <ThemedText>
                    Sist endret: {new Date(note.updated_at).toLocaleString()}
                  </ThemedText>
                </ThemedView>

                {note.image_url && (
                  <Image
                    source={{ uri: note.image_url }}
                    contentFit="cover"
                    style={styles.image}
                  />
                )}
              </ThemedView>
            </Pressable>
          ))
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 60,
    paddingBottom: 120,
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 12,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  textContainer: {
    flex: 1,
    gap: 4,
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 10,
  },
});