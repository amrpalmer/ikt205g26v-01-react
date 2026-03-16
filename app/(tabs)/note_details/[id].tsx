import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useNotes } from '@/context/NotesContext';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';

export default function DetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { notes } = useNotes();

  const note = notes.find((n) => n.id === String(id));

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
      <ThemedView style={styles.container}>
        {!note ? (
          <ThemedText>Note not found</ThemedText>
        ) : (
          <>
            <ThemedText type="title">{note.title || '(No title)'}</ThemedText>
            <ThemedText>{note.content}</ThemedText>
          </>
        )}
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
    paddingBottom: 24,
  },
  reactLogo: {
    height: 250,
    width: 400,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
});