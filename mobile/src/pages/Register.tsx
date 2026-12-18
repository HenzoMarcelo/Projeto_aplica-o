import { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import { useAuth } from '../context/AuthContext';
import { theme } from '../styles/theme';

type Props = {
  onLogin: () => void;
};

export default function Register({ onLogin }: Props) {
  const { register } = useAuth();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleRegister() {
    if (!username.trim() || !email.trim() || !password) {
      setMessage('Preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      await register(username.trim(), email.trim(), password);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível realizar o cadastro.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.logo}>
            Prisma<Text style={styles.logoDot}>.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Um espaço para compartilhar inspirações.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Crie sua conta!</Text>

          <Text style={styles.description}>
            Comece a descobrir e compartilhar novas ideias.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Nome de usuário</Text>

            <TextInput
              style={styles.input}
              placeholder="Escolha um nome de usuário"
              placeholderTextColor="#A5A1B1"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>E-mail</Text>

            <TextInput
              style={styles.input}
              placeholder="seuemail@exemplo.com"
              placeholderTextColor="#A5A1B1"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Senha</Text>

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Crie uma senha"
                placeholderTextColor="#A5A1B1"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />

              <TouchableOpacity
                style={styles.eyeButton}
                onPress={() => setShowPassword((current) => !current)}
                activeOpacity={0.7}
              >
                <Text style={styles.eyeIcon}>
                  {showPassword ? '◉' : '◎'}
                </Text>
              </TouchableOpacity>
            </View>

            {!!message && (
              <View style={styles.messageContainer}>
                <Text style={styles.message}>{message}</Text>
              </View>
            )}

            <TouchableOpacity
              style={[
                styles.button,
                loading && styles.buttonDisabled,
              ]}
              onPress={handleRegister}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Criar minha conta</Text>
              )}
            </TouchableOpacity>

            <View style={styles.dividerContainer}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>OU</Text>
              <View style={styles.divider} />
            </View>

            <TouchableOpacity
              onPress={onLogin}
              activeOpacity={0.7}
              style={styles.loginButton}
            >
              <Text style={styles.loginText}>
                Já possui uma conta?{' '}
                <Text style={styles.loginHighlight}>Entrar</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.footer}>
          Compartilhe suas ideias. Descubra novas possibilidades.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 35,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logo: {
    fontSize: 43,
    fontWeight: '800',
    color: theme.colors.primary,
    letterSpacing: -1.5,
  },

  logoDot: {
    color: '#EC4899',
  },

  subtitle: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 5,
  },

  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: 22,
    padding: 25,
    borderWidth: 1,
    borderColor: theme.colors.border,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },

  heading: {
    fontSize: 25,
    fontWeight: '800',
    color: theme.colors.text,
    marginBottom: 7,
  },

  description: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    lineHeight: 19,
    marginBottom: 25,
  },

  form: {
    width: '100%',
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#FAF9FC',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 18,
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF9FC',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    marginBottom: 18,
  },

  passwordInput: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 14,
    fontSize: 14,
    color: theme.colors.text,
  },

  eyeButton: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  eyeIcon: {
    color: theme.colors.secondaryText,
    fontSize: 21,
  },

  messageContainer: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 11,
    marginBottom: 12,
  },

  message: {
    color: theme.colors.danger,
    fontSize: 13,
    textAlign: 'center',
  },

  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  buttonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 20,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.border,
  },

  dividerText: {
    fontSize: 11,
    color: theme.colors.secondaryText,
    marginHorizontal: 12,
    fontWeight: '600',
  },

  loginButton: {
    alignItems: 'center',
    paddingVertical: 5,
  },

  loginText: {
    fontSize: 13,
    color: theme.colors.secondaryText,
  },

  loginHighlight: {
    color: theme.colors.primary,
    fontWeight: '700',
  },

  footer: {
    fontSize: 11,
    color: theme.colors.secondaryText,
    textAlign: 'center',
    marginTop: 25,
  },
});