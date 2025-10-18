import { Platform } from 'react-native';
import { Video } from 'expo-av';
import React, { useRef, useEffect } from 'react';

export type VideoPlayerProps = {
  source: string;
  autoPlay?: boolean;
};

export default function VideoPlayer({ source, autoPlay = true }: VideoPlayerProps) {
  const videoRef = useRef<Video>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      if (autoPlay && videoRef.current) {
        try {
          await videoRef.current.playAsync();
        } catch {}
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [source, autoPlay]);

  if (Platform.OS === 'web') {
    return (
      // @ts-ignore - allow using native web video tag
      <video src={source} controls autoPlay={autoPlay} loop muted playsInline style={{ width: '100%', height: '100%' }} />
    );
  }

  return (
    <Video
      ref={videoRef}
      source={{ uri: source }}
      style={{ width: '100%', height: '100%' }}
      resizeMode="cover"
      isLooping
      shouldPlay={autoPlay}
      isMuted
    />
  );
}
