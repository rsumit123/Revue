import axios from 'axios';

const API_BASE = process.env.EXPO_PUBLIC_API_BASE || 'http://localhost:8000';

export const api = axios.create({ baseURL: API_BASE });

export const authHeader = (token: string | null | undefined) => ({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
