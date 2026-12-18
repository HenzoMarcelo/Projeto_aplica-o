import { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  ScrollView,
} from 'react-native';

import { useAuth } from '../context/AuthContext';
import { theme } from '../styles/theme';

type Props = {
  onRegister: () => void;
};

export default function Login({ onRegister }: Props) {
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      setMessage('Preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);
      setMessage('');

      await login(email.trim(), password);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível entrar.',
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
        <View style={styles.content}>
          <View style={styles.brandContainer}>
            <Text style={styles.logo}>
              Prisma<Text style={styles.logoDot}>.</Text>
            </Text>

            <Text style={styles.subtitle}>
              Um espaço para compartilhar suas inspirações.
            </Text>
          </View>

          <View style={styles.card}>
            <View style={styles.headingContainer}>
              <Text style={styles.heading}>Bem-vindo de volta!</Text>

              <Text style={styles.description}>
                Entre na sua conta para continuar explorando.
              </Text>
            </View>

            <Text style={styles.label}>E-mail</Text>

            <TextInput
              style={styles.input}
              placeholder="Digite seu e-mail"
              placeholderTextColor={theme.colors.secondaryText}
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
                placeholder="Digite sua senha"
                placeholderTextColor={theme.colors.secondaryText}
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
              <Text style={styles.message}>{message}</Text>
            )}

            <TouchableOpacity
              style={[
                styles.button,
                loading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Entrar</Text>
              )}
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              onPress={onRegister}
              activeOpacity={0.7}
            >
              <Text style={styles.link}>
                Não possui uma conta?{' '}
                <Text style={styles.linkHighlight}>
                  Cadastre-se
                </Text>
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footer}>
            Compartilhe ideias. Descubra possibilidades.
          </Text>
        </View>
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

  content: {
    width: '100%',
    maxWidth: 450,
    alignSelf: 'center',
  },

  brandContainer: {
    alignItems: 'center',
    marginBottom: 35,
  },

  logo: {
    fontSize: 48,
    fontWeight: '800',
    color: theme.colors.primary,
    letterSpacing: -2,
  },

  logoDot: {
    color: '#E5A5C8',
  },

  subtitle: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
  },

  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    padding: 23,
    borderWidth: 1,
    borderColor: '#EBE8F1',
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },

  headingContainer: {
    marginBottom: 27,
  },

  heading: {
    fontSize: 25,
    fontWeight: '800',
    color: theme.colors.text,
    letterSpacing: -0.6,
  },

  description: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 7,
    lineHeight: 19,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#F8F7FC',
    borderWidth: 1,
    borderColor: '#EAE6F1',
    borderRadius: 13,
    paddingHorizontal: 15,
    paddingVertical: 15,
    marginBottom: 18,
    color: theme.colors.text,
    fontSize: 14,
  },

  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F7FC',
    borderWidth: 1,
    borderColor: '#EAE6F1',
    borderRadius: 13,
    marginBottom: 18,
  },

  passwordInput: {
    flex: 1,
    paddingHorizontal: 15,
    paddingVertical: 15,
    color: theme.colors.text,
    fontSize: 14,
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

  button: {
    backgroundColor: theme.colors.primary,
    padding: 16,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
    minHeight: 53,
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 15,
  },

  disabledButton: {
    opacity: 0.65,
  },

  divider: {
    height: 1,
    backgroundColor: '#F0EDF5',
    marginVertical: 22,
  },

  link: {
    textAlign: 'center',
    color: theme.colors.secondaryText,
    fontSize: 13,
  },

  linkHighlight: {
    color: theme.colors.primary,
    fontWeight: '800',
  },

  message: {
    color: theme.colors.danger,
    fontSize: 12,
    marginBottom: 12,
    fontWeight: '600',
  },

  footer: {
    color: theme.colors.secondaryText,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 27,
  },
});