import { useCallback, useState } from 'react';
import {
  View,
  Text,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useFocusEffect } from '@react-navigation/native';

import {
  apiRequest,
  getImageUrl,
  uploadProfileImage,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { theme } from '../styles/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

type User = {
  id: number;
  username: string;
  email: string;
  bio: string | null;
  profile_image: string | null;
  created_at: string;
};

type Post = {
  id: number;
  author_id: number;
  username: string;
  title: string;
  description: string | null;
  image: string | null;
  created_at: string;
};

export default function Profile() {
  const { logout, refreshUser } = useAuth();

  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageScale, setImageScale] = useState(1);

  async function loadProfile() {
    try {
      const [profileData, postsData] = await Promise.all([
        apiRequest('/auth/profile'),
        apiRequest('/posts'),
      ]);

      const currentUser = profileData.user;

      setUser(currentUser);
      setUsername(currentUser.username);
      setBio(currentUser.bio || '');
      setPosts(
        postsData.filter((post: Post) => post.author_id === currentUser.id),
      );
    } catch (error) {
      Alert.alert(
        'Erro ao carregar perfil',
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar seus dados.',
      );
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void loadProfile();
    }, []),
  );

  async function selectImage() {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permissão necessária',
          'Precisamos de acesso à galeria para selecionar sua foto.',
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        setImageUri(result.assets[0].uri);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível abrir a galeria.');
    }
  }

  async function saveProfile() {
    if (!username.trim()) {
      Alert.alert('Atenção', 'Informe um nome de usuário.');
      return;
    }

    try {
      setSaving(true);

      if (imageUri) {
        await uploadProfileImage(imageUri, username.trim(), bio.trim());
      } else {
        await apiRequest('/auth/profile', {
          method: 'PUT',
          body: JSON.stringify({
            username: username.trim(),
            bio: bio.trim(),
          }),
        });
      }

      await refreshUser();
      await loadProfile();

      setImageUri(null);
      setEditing(false);

      Alert.alert('Tudo certo!', 'Seu perfil foi atualizado.');
    } catch (error) {
      Alert.alert(
        'Erro ao salvar',
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar o perfil.',
      );
    } finally {
      setSaving(false);
    }
  }

  function cancelEditing() {
    if (!user) return;

    setUsername(user.username);
    setBio(user.bio || '');
    setImageUri(null);
    setEditing(false);
  }

  function deletePost(post: Post) {
    Alert.alert(
      'Excluir publicação',
      `Deseja excluir “${post.title}”?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/posts/${post.id}`, {
                method: 'DELETE',
              });

              setPosts((current) =>
                current.filter((item) => item.id !== post.id),
              );
            } catch (error) {
              Alert.alert(
                'Erro',
                error instanceof Error
                  ? error.message
                  : 'Erro ao excluir publicação.',
              );
            }
          },
        },
      ],
    );
  }

  function confirmLogout() {
    Alert.alert(
      'Sair da conta',
      'Deseja realmente sair do Prisma?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: logout,
        },
      ],
    );
  }

  function openImage(imageUrl: string) {
    setSelectedImage(imageUrl);
    setImageScale(1);
  }

  function closeImage() {
    setSelectedImage(null);
    setImageScale(1);
  }

  function zoomIn() {
    setImageScale((current) => Math.min(current + 0.25, 3));
  }

  function zoomOut() {
    setImageScale((current) => Math.max(current - 0.25, 1));
  }

  function resetZoom() {
    setImageScale(1);
  }

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Preparando seu espaço...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.loadingScreen}>
        <Text style={styles.errorTitle}>
          Não foi possível abrir seu perfil.
        </Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setLoading(true);
            void loadProfile();
          }}
        >
          <Text style={styles.retryText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const profileImage = imageUri || getImageUrl(user.profile_image);
  const firstLetter = user.username.charAt(0).toUpperCase();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Prisma<Text style={styles.logoDot}>.</Text>
            </Text>
            <Text style={styles.headerSubtitle}>
              Seu espaço de inspirações
            </Text>
          </View>

          {!editing && (
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerEditButton}
                onPress={() => setEditing(true)}
              >
                <Text style={styles.headerEditText}>Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuButton}
                onPress={() => setMenuVisible(true)}
                activeOpacity={0.7}
              >
                <Text style={styles.menuButtonText}>⋮</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Cartão do perfil */}
        <View style={styles.profileCard}>
          <View style={styles.identityRow}>
            <TouchableOpacity
              activeOpacity={editing ? 0.75 : 1}
              onPress={editing ? selectImage : undefined}
              style={styles.avatarOuter}
            >
              {profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  style={styles.avatar}
                />
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Text style={styles.avatarLetter}>{firstLetter}</Text>
                </View>
              )}

              {editing && (
                <View style={styles.cameraBadge}>
                  <Text style={styles.cameraText}>＋</Text>
                </View>
              )}
            </TouchableOpacity>

            <View style={styles.identityInfo}>
              <Text style={styles.username}>@{user.username}</Text>

              <Text style={styles.email} numberOfLines={1}>
                {user.email}
              </Text>

              <View style={styles.memberBadge}>
                <Text style={styles.memberBadgeText}>
                  ✦  Membro Prisma
                </Text>
              </View>
            </View>
          </View>

          {editing ? (
            <View style={styles.editForm}>
              <Text style={styles.formHeading}>
                Personalize seu perfil
              </Text>

              <Text style={styles.label}>Nome de usuário</Text>

              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder="Nome de usuário"
                placeholderTextColor={theme.colors.secondaryText}
                maxLength={50}
                autoCapitalize="none"
              />

              <Text style={styles.label}>Biografia</Text>

              <TextInput
                style={[styles.input, styles.bioInput]}
                value={bio}
                onChangeText={setBio}
                placeholder="Conte um pouco sobre você..."
                placeholderTextColor={theme.colors.secondaryText}
                multiline
                maxLength={300}
                textAlignVertical="top"
              />

              <Text style={styles.characterCount}>
                {bio.length}/300 caracteres
              </Text>

              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  saving && styles.disabledButton,
                ]}
                onPress={saveProfile}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    Salvar alterações
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={cancelEditing}
                disabled={saving}
              >
                <Text style={styles.cancelText}>Cancelar</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <View style={styles.bioBlock}>
                <Text style={styles.bioLabel}>BIOGRAFIA</Text>

                <Text style={styles.bioText}>
                  {user.bio ||
                    'Este espaço ainda está esperando por uma apresentação sua.'}
                </Text>
              </View>

              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>{posts.length}</Text>
                  <Text style={styles.statLabel}>Publicações</Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <Text style={styles.statNumber}>✦</Text>
                  <Text style={styles.statLabel}>Criatividade</Text>
                </View>
              </View>
            </>
          )}
        </View>

        {/* Publicações */}
        <View style={styles.postsSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>Minhas publicações</Text>
              <Text style={styles.sectionSubtitle}>
                Ideias que você compartilhou
              </Text>
            </View>

            <View style={styles.postCount}>
              <Text style={styles.postCountText}>{posts.length}</Text>
            </View>
          </View>

          {posts.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Text style={styles.emptyIcon}>✦</Text>
              </View>

              <Text style={styles.emptyTitle}>
                Seu mural está começando
              </Text>

              <Text style={styles.emptyText}>
                Quando você publicar algo, suas inspirações aparecerão aqui.
              </Text>
            </View>
          ) : (
            posts.map((post) => {
              const image = getImageUrl(post.image);
              const date = new Date(post.created_at).toLocaleDateString(
                'pt-BR',
              );

              return (
                <View key={post.id} style={styles.postCard}>
                  {image ? (
                    <TouchableOpacity
                      activeOpacity={0.92}
                      onPress={() => openImage(image)}
                    >
                      <Image
                        source={{ uri: image }}
                        style={styles.postImage}
                        resizeMode="cover"
                      />

                      <View style={styles.expandBadge}>
                        <Text style={styles.expandBadgeText}>
                          ⛶ Ampliar imagem
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.noImage}>
                      <Text style={styles.noImageIcon}>✦</Text>
                      <Text style={styles.noImageText}>
                        Publicação sem imagem
                      </Text>
                    </View>
                  )}

                  <View style={styles.postInfo}>
                    <View style={styles.postMetaRow}>
                      <Text style={styles.postAuthor}>
                        @{user.username}
                      </Text>
                      <Text style={styles.postDate}>{date}</Text>
                    </View>

                    <Text style={styles.postTitle}>{post.title}</Text>

                    {!!post.description && (
                      <Text style={styles.postDescription}>
                        {post.description}
                      </Text>
                    )}

                    <View style={styles.postActions}>
                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => deletePost(post)}
                      >
                        <Text style={styles.deleteText}>
                          ⌫  Excluir publicação
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </View>

        <Text style={styles.footer}>
          Prisma · Compartilhe suas inspirações
        </Text>
      </ScrollView>

      {/* Menu de opções */}
      <Modal
        visible={menuVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setMenuVisible(false)}
      >
        <TouchableOpacity
          style={styles.menuBackdrop}
          activeOpacity={1}
          onPress={() => setMenuVisible(false)}
        >
          <View style={styles.menuPopup}>
            <TouchableOpacity
              style={styles.menuOption}
              onPress={() => {
                setMenuVisible(false);
                confirmLogout();
              }}
              activeOpacity={0.7}
            >
              <Text style={styles.menuOptionIcon}>↪</Text>
              <Text style={styles.menuOptionText}>Sair da conta</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Ampliação de imagem */}
      <Modal
        visible={selectedImage !== null}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={closeImage}
      >
        <View style={styles.imageModal}>
          <TouchableOpacity
            style={styles.closeImageButton}
            onPress={closeImage}
          >
            <Text style={styles.closeImageText}>✕</Text>
          </TouchableOpacity>

          {selectedImage && (
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: selectedImage }}
                style={[
                  styles.fullscreenImage,
                  { transform: [{ scale: imageScale }] },
                ]}
                resizeMode="contain"
              />
            </View>
          )}

          <View style={styles.zoomControls}>
            <TouchableOpacity
              style={[
                styles.zoomButton,
                imageScale <= 1 && styles.zoomButtonDisabled,
              ]}
              onPress={zoomOut}
              disabled={imageScale <= 1}
            >
              <Text style={styles.zoomButtonText}>−</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.zoomPercentageButton}
              onPress={resetZoom}
            >
              <Text style={styles.zoomPercentageText}>
                {Math.round(imageScale * 100)}%
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.zoomButton,
                imageScale >= 3 && styles.zoomButtonDisabled,
              ]}
              onPress={zoomIn}
              disabled={imageScale >= 3}
            >
              <Text style={styles.zoomButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.zoomHint}>
            Toque na porcentagem para restaurar o tamanho original
          </Text>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    paddingBottom: 35,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: 24,
  },
  loadingText: {
    color: theme.colors.secondaryText,
    marginTop: 12,
    fontSize: 13,
  },
  errorTitle: {
    color: theme.colors.secondaryText,
    fontSize: 15,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 15,
    backgroundColor: theme.colors.primary,
    paddingHorizontal: 22,
    paddingVertical: 11,
    borderRadius: 12,
  },
  retryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  header: {
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 19,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  logoDot: {
    color: '#E5A5C8',
  },
  headerSubtitle: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerEditButton: {
    backgroundColor: '#F1ECFF',
    paddingHorizontal: 17,
    paddingVertical: 9,
    borderRadius: 20,
  },
  headerEditText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  menuButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F5F2FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuButtonText: {
    color: theme.colors.text,
    fontSize: 25,
    fontWeight: 'bold',
    lineHeight: 29,
  },
  profileCard: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: theme.colors.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarOuter: {
    position: 'relative',
    padding: 4,
    borderRadius: 52,
    borderWidth: 2,
    borderColor: theme.colors.secondary,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.colors.background,
  },
  avatarPlaceholder: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLetter: {
    fontSize: 36,
    color: '#fff',
    fontWeight: 'bold',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#fff',
  },
  cameraText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  identityInfo: {
    flex: 1,
    marginLeft: 15,
  },
  username: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  email: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 5,
  },
  memberBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1ECFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 9,
  },
  memberBadgeText: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: '700',
  },
  bioBlock: {
    marginTop: 23,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  bioLabel: {
    color: theme.colors.secondaryText,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  bioText: {
    color: theme.colors.text,
    fontSize: 14,
    lineHeight: 21,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    paddingTop: 17,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  statLabel: {
    color: theme.colors.secondaryText,
    marginTop: 4,
    fontSize: 11,
  },
  statDivider: {
    width: 1,
    backgroundColor: theme.colors.border,
  },
  editForm: {
    width: '100%',
    marginTop: 22,
  },
  formHeading: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 18,
  },
  label: {
    color: theme.colors.text,
    fontWeight: '600',
    marginBottom: 7,
    fontSize: 13,
  },
  input: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: 12,
    padding: 13,
    marginBottom: 15,
    color: theme.colors.text,
    fontSize: 14,
  },
  bioInput: {
    minHeight: 95,
  },
  characterCount: {
    color: theme.colors.secondaryText,
    fontSize: 11,
    textAlign: 'right',
    marginTop: -9,
    marginBottom: 10,
  },
  primaryButton: {
    backgroundColor: theme.colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    marginTop: 9,
    minHeight: 48,
  },
  primaryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  disabledButton: {
    opacity: 0.7,
  },
  cancelButton: {
    padding: 13,
    alignItems: 'center',
  },
  cancelText: {
    color: theme.colors.secondaryText,
    fontWeight: '600',
    fontSize: 13,
  },
  postsSection: {
    paddingHorizontal: 16,
    marginTop: 7,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  sectionSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
  },
  postCount: {
    backgroundColor: theme.colors.secondary,
    minWidth: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 9,
  },
  postCountText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyCard: {
    backgroundColor: '#fff',
    padding: 28,
    borderRadius: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  emptyIconCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#F1ECFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },
  emptyIcon: {
    fontSize: 25,
    color: theme.colors.primary,
  },
  emptyTitle: {
    color: theme.colors.text,
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  emptyText: {
    color: theme.colors.secondaryText,
    marginTop: 7,
    textAlign: 'center',
    fontSize: 12,
    lineHeight: 18,
  },
  postCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    marginBottom: 17,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },
  postImage: {
    width: '100%',
    height: 230,
    backgroundColor: theme.colors.background,
  },
  expandBadge: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.65)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  expandBadgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  noImage: {
    height: 130,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageIcon: {
    color: theme.colors.secondary,
    fontSize: 25,
    marginBottom: 6,
  },
  noImageText: {
    color: theme.colors.secondaryText,
    fontSize: 12,
  },
  postInfo: {
    padding: 16,
  },
  postMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 9,
  },
  postAuthor: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  postDate: {
    color: theme.colors.secondaryText,
    fontSize: 10,
  },
  postTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  postDescription: {
    color: theme.colors.secondaryText,
    marginTop: 7,
    lineHeight: 19,
    fontSize: 13,
  },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 13,
    paddingTop: 11,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  deleteButton: {
    paddingVertical: 5,
    paddingRight: 8,
  },
  deleteText: {
    color: theme.colors.danger,
    fontWeight: '600',
    fontSize: 12,
  },
  footer: {
    color: theme.colors.secondaryText,
    textAlign: 'center',
    fontSize: 11,
    marginTop: 22,
  },

  // Menu de opções
  menuBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignItems: 'flex-end',
  },
  menuPopup: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 105 : 85,
    right: 16,
    width: 185,
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 6,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 9,
  },
  menuOptionIcon: {
    color: theme.colors.danger,
    fontSize: 19,
    marginRight: 11,
  },
  menuOptionText: {
    color: theme.colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },

  // Modal de imagem
  imageModal: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeImageButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 55 : 45,
    right: 22,
    zIndex: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeImageText: {
    color: '#fff',
    fontSize: 23,
    fontWeight: 'bold',
  },
  imageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.72,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  fullscreenImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.72,
  },
  zoomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 22,
    marginTop: 25,
  },
  zoomButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  zoomButtonDisabled: {
    opacity: 0.45,
  },
  zoomButtonText: {
    color: '#222',
    fontSize: 28,
    fontWeight: '600',
  },
  zoomPercentageButton: {
    minWidth: 75,
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
  },
  zoomPercentageText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  zoomHint: {
    color: '#aaa',
    fontSize: 11,
    marginTop: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
});