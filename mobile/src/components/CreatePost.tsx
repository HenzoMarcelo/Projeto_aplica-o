import { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
  Alert,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';

import {
  apiRequest,
  uploadPostImage,
} from '../services/api';

import { theme } from '../styles/theme';

type Props = {
  onPostCreated: () => Promise<void>;
};

export default function CreatePost({ onPostCreated }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState<string | null>(null);

  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function selectImage() {
    const permission =
      await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à galeria para selecionar uma imagem.',
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled && result.assets.length > 0) {
      setImage(result.assets[0].uri);
      setMessage('');
    }
  }

  async function handleSubmit() {
    if (!title.trim()) {
      setMessage('Informe um título.');
      return;
    }

    try {
      setLoading(true);
      setMessage('Publicando...');

      if (image) {
        await uploadPostImage(
          image,
          title.trim(),
          description.trim(),
        );
      } else {
        await apiRequest('/posts', {
          method: 'POST',
          body: JSON.stringify({
            title: title.trim(),
            description: description.trim() || null,
            image: null,
          }),
        });
      }

      setTitle('');
      setDescription('');
      setImage(null);

      await onPostCreated();

      setMessage('Publicação criada com sucesso!');
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao criar publicação.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>✦</Text>
        </View>

        <View style={styles.headerText}>
          <Text style={styles.heading}>
            Compartilhe sua inspiração
          </Text>

          <Text style={styles.subtitle}>
            Transforme suas ideias em publicações.
          </Text>
        </View>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>Título</Text>

        <TextInput
          style={styles.input}
          placeholder="Dê um nome à sua inspiração"
          placeholderTextColor="#A5A1B1"
          value={title}
          onChangeText={setTitle}
          maxLength={150}
          editable={!loading}
        />

        <Text style={styles.label}>Descrição</Text>

        <TextInput
          style={[styles.input, styles.description]}
          placeholder="Conte um pouco sobre sua inspiração..."
          placeholderTextColor="#A5A1B1"
          value={description}
          onChangeText={setDescription}
          multiline
          textAlignVertical="top"
          editable={!loading}
        />

        <Text style={styles.label}>Imagem</Text>

        <TouchableOpacity
          style={[
            styles.imageButton,
            image && styles.imageButtonSelected,
          ]}
          onPress={selectImage}
          disabled={loading}
          activeOpacity={0.75}
        >
          <View style={styles.imageIconContainer}>
            <Text style={styles.imageIcon}>▧</Text>
          </View>

          <View style={styles.imageButtonContent}>
            <Text style={styles.imageButtonTitle}>
              {image ? 'Imagem selecionada' : 'Adicionar uma imagem'}
            </Text>

            <Text style={styles.imageButtonSubtitle}>
              {image
                ? 'Toque para escolher outra imagem'
                : 'Escolha uma imagem da sua galeria'}
            </Text>
          </View>

          <Text style={styles.imageArrow}>›</Text>
        </TouchableOpacity>

        {image && (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: image }}
              style={styles.preview}
              resizeMode="cover"
            />

            <View style={styles.previewOverlay}>
              <Text style={styles.previewLabel}>
                Pré-visualização
              </Text>
            </View>

            <TouchableOpacity
              style={styles.removeButton}
              onPress={() => setImage(null)}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.removeButtonText}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {!!message && (
          <View
            style={[
              styles.messageContainer,
              message === 'Publicando...' && styles.loadingMessage,
              message === 'Publicação criada com sucesso!' &&
                styles.successMessage,
            ]}
          >
            <Text
              style={[
                styles.message,
                message === 'Publicação criada com sucesso!' &&
                  styles.successText,
              ]}
            >
              {message}
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.button,
            loading && styles.disabledButton,
          ]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              + Publicar inspiração
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.035,
    shadowRadius: 8,
    elevation: 2,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },

  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F0EAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  icon: {
    fontSize: 24,
    color: theme.colors.primary,
  },

  headerText: {
    flex: 1,
  },

  heading: {
    fontSize: 17,
    fontWeight: '800',
    color: theme.colors.text,
  },

  subtitle: {
    fontSize: 12,
    color: theme.colors.secondaryText,
    marginTop: 4,
  },

  form: {
    width: '100%',
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 8,
  },

  input: {
    backgroundColor: '#FAF9FC',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 18,
    color: theme.colors.text,
    fontSize: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  description: {
    minHeight: 105,
    paddingTop: 13,
  },

  imageButton: {
    backgroundColor: '#FAF9FC',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
    marginBottom: 16,
  },

  imageButtonSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: '#F8F5FF',
    borderStyle: 'solid',
  },

  imageIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: '#F0EAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  imageIcon: {
    fontSize: 23,
    color: theme.colors.primary,
  },

  imageButtonContent: {
    flex: 1,
  },

  imageButtonTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
  },

  imageButtonSubtitle: {
    fontSize: 11,
    color: theme.colors.secondaryText,
    marginTop: 4,
  },

  imageArrow: {
    fontSize: 25,
    color: theme.colors.secondaryText,
    marginLeft: 8,
  },

  previewContainer: {
    marginBottom: 18,
    position: 'relative',
  },

  preview: {
    width: '100%',
    height: 210,
    borderRadius: 13,
    backgroundColor: theme.colors.background,
  },

  previewOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    borderBottomLeftRadius: 13,
    borderBottomRightRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  previewLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },

  removeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  removeButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },

  messageContainer: {
    backgroundColor: '#FEF2F2',
    borderRadius: 10,
    padding: 11,
    marginBottom: 13,
  },

  loadingMessage: {
    backgroundColor: '#F3F0FF',
  },

  successMessage: {
    backgroundColor: '#ECFDF3',
  },

  message: {
    color: theme.colors.danger,
    fontSize: 12,
    textAlign: 'center',
  },

  successText: {
    color: theme.colors.success,
  },

  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});