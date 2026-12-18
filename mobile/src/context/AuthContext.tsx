import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiRequest } from '../services/api';

type User = {
  id: number;
  username: string;
  email: string;
  profile_image: string | null;
  bio: string | null;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType>(
  {} as AuthContextType,
);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  async function refreshUser() {
    const data = await apiRequest('/auth/profile');
    setUser(data.user);
  }

  async function login(email: string, password: string) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    if (!data.token) {
      throw new Error('O servidor não retornou um token de autenticação.');
    }

    await AsyncStorage.setItem('token', data.token);
    await refreshUser();
  }

  async function register(
    username: string,
    email: string,
    password: string,
  ) {
    await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username,
        email,
        password,
      }),
    });

    await login(email, password);
  }

  async function logout() {
    await AsyncStorage.removeItem('token');
    setUser(null);
  }

  useEffect(() => {
    async function loadSession() {
      try {
        const token = await AsyncStorage.getItem('token');

        if (token) {
          await refreshUser();
        }
      } catch {
        await AsyncStorage.removeItem('token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    loadSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}