import React, { useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, Dimensions, StyleSheet, TouchableOpacity } from 'react-native';
import { api, authHeader } from '@/lib/api';
import { useAuthStore, useFolderStore } from '@/lib/store';
import VideoPlayer from '@/components/VideoPlayer';

const { height } = Dimensions.get('window');

type Video = {
  id: number;
  title: string;
  public_url: string | null;
  s3_key: string;
  folder_id: number | null;
};

type Page = { items: Video[]; next_cursor?: string | null };

export default function FeedScreen() {
  const token = useAuthStore((s) => s.token);
  const selectedFolder = useFolderStore((s) => s.selectedFolderId);
  const [videos, setVideos] = useState<Video[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchPage = async (reset = false) => {
    if (loading) return;
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedFolder != null) params.set('folder_id', String(selectedFolder));
    if (cursor) params.set('cursor', cursor);
    params.set('limit', '10');

    const r = await api.get(`/videos?${params.toString()}`, authHeader(token));
    const page: Page = r.data;
    setVideos((prev) => (reset ? page.items : [...prev, ...page.items]));
    setCursor(page.next_cursor || null);
    setLoading(false);
  };

  useEffect(() => {
    setVideos([]);
    setCursor(null);
    fetchPage(true);
  }, [selectedFolder]);

  const renderItem = ({ item }: { item: Video }) => {
    const source = item.public_url ?? '';
    return (
      <View style={{ height, backgroundColor: '#000' }}>
        {source ? (
          <VideoPlayer source={source} autoPlay />
        ) : (
          <View style={styles.center}> 
            <Text style={{ color: '#fff' }}>No public URL</Text>
          </View>
        )}
        <View style={styles.overlay}><Text style={styles.title}>{item.title}</Text></View>
      </View>
    );
  };

  return (
    <FlatList
      data={videos}
      keyExtractor={(v) => String(v.id)}
      renderItem={renderItem}
      pagingEnabled
      onEndReached={() => fetchPage()}
      onEndReachedThreshold={0.8}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  overlay: { position: 'absolute', bottom: 40, left: 16 },
  title: { color: 'white', fontSize: 18, fontWeight: '600' },
});
