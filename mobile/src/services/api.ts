import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';


export const API_BASE_URL = 'http://192.168.101.12:3000';

export const API_URL = `${API_BASE_URL}/api`;

export function getImageUrl(image: string | null) {
  if (!image) return null;

  if (image.startsWith('http://') || image.startsWith('https://')) {
    return image;
  }

  return `${API_BASE_URL}${image}`;
}

export async function apiRequest(
  endpoint: string,
  options: RequestInit = {},
) {
  const token = await AsyncStorage.getItem('token');

  const headers = new Headers(options.headers);

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = response.status === 204
    ? null
    : await response.json();

  if (!response.ok) {
    throw new Error(
      data?.message ||
      data?.error ||
      'Ocorreu um erro na requisição.',
    );
  }

  return data;
}

export async function uploadProfileImage(
  imageUri: string,
  username: string,
  bio: string,
) {
  const token = await AsyncStorage.getItem('token');

  if (!token) {
    throw new Error('Usuário não autenticado.');
  }

  const filename = imageUri.split('/').pop() || 'profile.jpg';

  const extension = filename.split('.').pop()?.toLowerCase();

  const mimeType =
    extension === 'png'
      ? 'image/png'
      : extension === 'webp'
        ? 'image/webp'
        : 'image/jpeg';

  const response = await FileSystem.uploadAsync(
    `${API_URL}/auth/profile`,
    imageUri,
    {
      httpMethod: 'PUT',
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: 'profile_image',
      mimeType,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      parameters: {
        username,
        bio,
      },
    },
  );

  const data = response.body ? JSON.parse(response.body) : null;

  if (response.status < 200 || response.status >= 300) {
    throw new Error(
      data?.message || data?.error || 'Erro ao enviar imagem.',
    );
  }

  return data;
}

export async function uploadPostImage(
  imageUri: string,
  title: string,
  description: string,
) {
  const token = await AsyncStorage.getItem('token');

  if (!token) {
    throw new Error('Usuário não autenticado.');
  }

  const filename = imageUri.split('/').pop() || 'post.jpg';
  const extension = filename.split('.').pop()?.toLowerCase();

  const mimeType =
    extension === 'png'
      ? 'image/png'
      : extension === 'webp'
        ? 'image/webp'
        : 'image/jpeg';

  const response = await FileSystem.uploadAsync(
    `${API_URL}/posts`,
    imageUri,
    {
      httpMethod: 'POST',
      uploadType: FileSystem.FileSystemUploadType.MULTIPART,
      fieldName: 'image',
      mimeType,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      parameters: {
        title,
        description,
      },
    },
  );

  const data = response.body ? JSON.parse(response.body) : null;

  if (response.status < 200 || response.status >= 300) {
    throw new Error(
      data?.message || data?.error || 'Erro ao publicar imagem.',
    );
  }

  return data;
}