import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

import { useNotes } from '@/context/NotesContext';
import { router } from 'expo-router';

export default function HomeScreen() {
  const { notes } = useNotes();

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#6e5236' }}
      headerImage={
        <Image
          source={require('@/assets/images/notes.png')}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Your Notes</ThemedText>
      </ThemedView>

      {notes.length === 0 ? (
        <ThemedView style={styles.emptyContainer}>
          <ThemedText type="subtitle">No notes yet</ThemedText>
          <ThemedText>Press "New Note" to add a note.</ThemedText>
        </ThemedView>
      ) : (
        <ThemedView style={styles.listContainer}>
          {notes.map((note) => (
            <ThemedView
              key={note.id}
              style={styles.noteCard}
              onTouchEnd={() => router.push(`../note_details/${note.id}`)}>
              <ThemedText type="subtitle">{note.title || '(No title)'}</ThemedText>
            </ThemedView>
          ))}
        </ThemedView>
      )}
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  listContainer: {
    gap: 12,
  },
  noteCard: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    gap: 6,
  },
  emptyContainer: {
    gap: 6,
    paddingVertical: 16,
  },
  reactLogo: {
    height: 250,
    width: 400,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
});