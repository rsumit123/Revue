import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

function isWeb() {
  return typeof window !== 'undefined' && typeof document !== 'undefined';
}

async function setTokenStorage(token: string | null) {
  if (isWeb()) {
    if (token) localStorage.setItem('revue_token', token); else localStorage.removeItem('revue_token');
  } else {
    if (token) await SecureStore.setItemAsync('revue_token', token); else await SecureStore.deleteItemAsync('revue_token');
  }
}

export const useAuthStore = create<{ token: string | null; setToken: (t: string | null) => void }>((set) => ({
  token: null,
  setToken: (t) => {
    set({ token: t });
    setTokenStorage(t);
  },
}));

export const useFolderStore = create<{ selectedFolderId: number | null; setSelectedFolderId: (id: number | null) => void }>((set) => ({
  selectedFolderId: null,
  setSelectedFolderId: (id) => set({ selectedFolderId: id }),
}));
