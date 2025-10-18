import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { api, authHeader } from '@/lib/api';
import { useAuthStore, useFolderStore } from '@/lib/store';

export default function FoldersScreen() {
  const token = useAuthStore((s) => s.token);
  const { selectedFolderId, setSelectedFolderId } = useFolderStore();
  const [folders, setFolders] = useState<any[]>([]);
  const [name, setName] = useState('');

  const load = async () => {
    const r = await api.get('/folders', authHeader(token));
    setFolders(r.data);
  };

  useEffect(() => { load(); }, []);

  const createFolder = async () => {
    await api.post('/folders', { name }, authHeader(token));
    setName('');
    await load();
  };

  const renameFolder = async (id: number, newName: string) => {
    await api.patch(`/folders/${id}`, { name: newName }, authHeader(token));
    await load();
  };

  const deleteFolder = async (id: number) => {
    await api.delete(`/folders/${id}`, authHeader(token));
    await load();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Folders</Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput placeholder="New folder" value={name} onChangeText={setName} style={styles.input} />
        <Button title="Add" onPress={createFolder} />
      </View>

      <Text style={{ marginTop: 16, fontWeight: 'bold' }}>Filter</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
        <Button title="All" onPress={() => setSelectedFolderId(null)} />
      </View>

      <FlatList
        data={folders}
        keyExtractor={(f) => String(f.id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <TouchableOpacity onPress={() => setSelectedFolderId(item.id)}>
              <Text style={{ fontWeight: selectedFolderId === item.id ? 'bold' : 'normal' }}>{item.name}</Text>
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title="Rename" onPress={() => {
                const newName = prompt('New name', item.name) || item.name;
                renameFolder(item.id, newName);
              }} />
              <Button title="Delete" onPress={() => deleteFolder(item.id)} />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 22, fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 8, flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 8 },
});
