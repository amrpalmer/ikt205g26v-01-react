import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { supabase } from '@/lib/supabase';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
  useColorScheme
} from 'react-native';

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const BUCKET_NAME = 'note_images';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function sendLocalNotification(title: string) {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Nytt notat',
      body: `"${title}" ble opprettet.`,
      sound: true,
    },
    trigger: null,
  });
}

export default function NewNoteScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const validateImage = async (asset: ImagePicker.ImagePickerAsset) => {
    const uri = asset.uri;
    const extension = uri.split('.').pop()?.toLowerCase() ?? '';

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      Alert.alert('Wrong format', 'The image must be JPG, PNG, or WebP.');
      return false;
    }

    if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
      Alert.alert('File too large', 'The image must be smaller than 15 MB.');
      return false;
    }

    return true;
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('No access', 'Camera permission is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.9,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    const isValid = await validateImage(asset);
    if (!isValid) return;

    setSelectedImage(asset.uri);
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert('No access', 'Gallery permission is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.9,
    });

    if (result.canceled) return;

    const asset = result.assets[0];
    const isValid = await validateImage(asset);
    if (!isValid) return;

    setSelectedImage(asset.uri);
  };

  const handleUploadImage = () => {
    Alert.alert('Choose image', 'What do you want to do?', [
      { text: 'Take photo', onPress: takePhoto },
      { text: 'Choose from gallery', onPress: pickImage },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const uploadImageToSupabase = async (uri: string, userId: string) => {
    setUploadingImage(true);

    try {
      const extension = uri.split('.').pop()?.toLowerCase() ?? 'jpg';

      if (!ALLOWED_EXTENSIONS.includes(extension)) {
        throw new Error('The image must be JPG, PNG, or WebP.');
      }

      const fileName = `${userId}/${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}.${extension}`;

      const contentType =
        extension === 'png'
          ? 'image/png'
          : extension === 'webp'
          ? 'image/webp'
          : 'image/jpeg';

      const response = await fetch(uri);
      const arrayBuffer = await response.arrayBuffer();

      if (arrayBuffer.byteLength > MAX_FILE_SIZE) {
        throw new Error('The image must be smaller than 15 MB.');
      }

      const { error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, arrayBuffer, {
          contentType,
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);
      return data.publicUrl;
    } finally {
      setUploadingImage(false);
    }
  };

  const onSave = async () => {
    Keyboard.dismiss();

    if (!title.trim() || !content.trim()) {
      Alert.alert('Error', 'Title and content are required.');
      return;
    }

    if (saving || uploadingImage) return;

    try {
      setSaving(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        Alert.alert('Error', 'You must be logged in.');
        return;
      }

      let imageUrl: string | null = null;

      if (selectedImage) {
        imageUrl = await uploadImageToSupabase(selectedImage, user.id);
      }

      const noteTitle = title.trim();

      const { error } = await supabase.from('notes').insert({
        title: noteTitle,
        content: content.trim(),
        created_by: user.id,
        created_by_email: user.email,
        image_url: imageUrl,
      });

      if (error) throw error;

      await sendLocalNotification(noteTitle);

      Alert.alert('Success', 'The note was created.');
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert(
        'Upload failed',
        error?.message ?? 'Could not save the note or upload the image.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.page} onPress={Keyboard.dismiss}>
          <ThemedText type="title">New note</ThemedText>

          <TextInput
            style={[
              styles.input,
              {
                color: isDark ? '#fff' : '#000',
                backgroundColor: isDark ? '#1c1c1e' : '#fff',
                borderColor: isDark ? '#444' : '#ccc',
              },
            ]}
            placeholder="Title"
            placeholderTextColor={isDark ? '#aaa' : '#666'}
            value={title}
            onChangeText={setTitle}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />

          <TextInput
            style={[
              styles.input,
              styles.multiline,
              {
                color: isDark ? '#fff' : '#000',
                backgroundColor: isDark ? '#1c1c1e' : '#fff',
                borderColor: isDark ? '#444' : '#ccc',
              },
            ]}
            placeholder="Write your note..."
            placeholderTextColor={isDark ? '#aaa' : '#666'}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />

          <Pressable
            style={styles.button}
            onPress={handleUploadImage}
            disabled={saving || uploadingImage}
          >
            <ThemedText>Upload image</ThemedText>
          </Pressable>

          {selectedImage && (
            <ThemedView>
              <Image
                source={{ uri: selectedImage }}
                contentFit="contain"
                style={styles.preview}
              />
              <Pressable
                style={styles.button}
                onPress={() => setSelectedImage(null)}
                disabled={saving || uploadingImage}
              >
                <ThemedText>Remove image</ThemedText>
              </Pressable>
            </ThemedView>
          )}

          {uploadingImage && (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" />
              <ThemedText>Uploading image...</ThemedText>
            </View>
          )}

          <Pressable
            style={[
              styles.button,
              (saving || uploadingImage) && styles.buttonDisabled,
            ]}
            onPress={onSave}
            disabled={saving || uploadingImage}
          >
            <ThemedText>
              {uploadingImage
                ? 'Uploading image...'
                : saving
                ? 'Saving...'
                : 'Save'}
            </ThemedText>
          </Pressable>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  page: {
    gap: 12,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 60,
    paddingBottom: 120,
    flexGrow: 1,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  multiline: {
    minHeight: 220,
    textAlignVertical: 'top',
  },
  button: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  preview: {
    width: '100%',
    height: 280,
    borderRadius: 12,
  },
  loadingBox: {
    gap: 8,
    alignItems: 'center',
    paddingVertical: 8,
  },
});