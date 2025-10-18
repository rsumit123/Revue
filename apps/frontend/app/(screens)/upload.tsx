import React, { useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet, Platform, Alert } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { api, authHeader } from '@/lib/api';
import { useAuthStore, useFolderStore } from '@/lib/store';

export default function UploadScreen() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const selectedFolder = useFolderStore((s) => s.selectedFolderId);
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const pick = async () => {
    if (Platform.OS === 'web') {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'video/*';
      input.onchange = () => {
        const f = input.files?.[0] || null;
        // @ts-ignore
        setFile(f);
      };
      input.click();
      return;
    }
    const res = await DocumentPicker.getDocumentAsync({ type: 'video/*', multiple: false });
    if (res.canceled) return;
    // @ts-ignore using web File type for both to simplify
    setFile(res.assets?.[0] as any);
  };

  const upload = async () => {
    if (!file) return Alert.alert('Pick a video first');
    const filename = (file as any).name || 'video.mp4';
    const mime = (file as any).type || 'video/mp4';

    const presign = await api.post('/videos/presign-upload', { filename, mime_type: mime }, authHeader(token));
    const { url, s3_key, headers } = presign.data;

    // PUT to S3
    await fetch(url, {
      method: 'PUT',
      headers: { 'Content-Type': mime, ...(headers || {}) },
      body: file as any,
    });

    // Confirm
    const confirm = await api.post(
      '/videos/confirm',
      { title, s3_key, folder_id: selectedFolder ?? null },
      authHeader(token)
    );

    Alert.alert('Uploaded', 'Video confirmed.');
    router.push('/feed');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Upload</Text>
      <Button title="Pick a video" onPress={pick} />
      <TextInput placeholder="Title" value={title} onChangeText={setTitle} style={styles.input} />
      <Button title="Upload" onPress={upload} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 8 },
});
