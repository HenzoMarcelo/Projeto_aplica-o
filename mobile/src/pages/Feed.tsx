import { useCallback, useState } from 'react';

import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Modal,
  Dimensions,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import { apiRequest, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';

import CreatePost from '../components/CreatePost';
import PostComments from '../components/PostComments';

import { theme } from '../styles/theme';

type Post = {
  id: number;
  author_id: number;
  username: string;
  title: string;
  description: string | null;
  image: string | null;
  created_at: string;
  likes: number;
  liked: boolean;
  favorited: boolean;
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

export default function Feed() {
  const { user } = useAuth();

  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [message, setMessage] = useState('');

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageScale, setImageScale] = useState(1);

  const loadPosts = useCallback(async () => {
    try {
      setMessage('');

      const data = await apiRequest('/posts');

      const postsWithInteractions = await Promise.all(
        data.map(async (post: Post) => {
          const [likes, favorite] = await Promise.all([
            apiRequest(`/posts/${post.id}/likes`),
            apiRequest(`/posts/${post.id}/favorite`),
          ]);

          return {
            ...post,
            likes: likes.total,
            liked: likes.liked,
            favorited: favorite.favorited,
          };
        }),
      );

      setPosts(postsWithInteractions);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao carregar publicações.',
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadPosts();
    }, [loadPosts]),
  );

  function openImage(imageUrl: string) {
    setSelectedImage(imageUrl);
    setImageScale(1);
  }

  function closeImage() {
    setSelectedImage(null);
    setImageScale(1);
  }

  function zoomIn() {
    setImageScale((current) => Math.min(current + 0.5, 3));
  }

  function zoomOut() {
    setImageScale((current) => Math.max(current - 0.5, 1));
  }

  function resetZoom() {
    setImageScale(1);
  }

  async function toggleLike(post: Post) {
    try {
      await apiRequest(`/posts/${post.id}/like`, {
        method: post.liked ? 'DELETE' : 'POST',
      });

      const status = await apiRequest(`/posts/${post.id}/likes`);

      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                likes: status.total,
                liked: status.liked,
              }
            : item,
        ),
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar a curtida.',
      );
    }
  }

  async function toggleFavorite(post: Post) {
    try {
      await apiRequest(`/posts/${post.id}/favorite`, {
        method: post.favorited ? 'DELETE' : 'POST',
      });

      const status = await apiRequest(
        `/posts/${post.id}/favorite`,
      );

      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                favorited: status.favorited,
              }
            : item,
        ),
      );
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar o favorito.',
      );
    }
  }

  function deletePost(post: Post) {
    Alert.alert(
      'Excluir publicação',
      `Deseja excluir "${post.title}"?`,
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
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

              Alert.alert('Sucesso', 'Publicação excluída.');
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

  return (
    <View style={styles.container}>
      {/* CABEÇALHO */}

      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>
            Prisma<Text style={styles.logoDot}>.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Olá, {user?.username || 'usuário'}!
          </Text>

          <Text style={styles.headerDescription}>
            Descubra e compartilhe inspirações.
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadPosts();
            }}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
      >
        {/* CRIAÇÃO DE PUBLICAÇÃO */}

        <CreatePost onPostCreated={loadPosts} />

        {/* MENSAGEM DE ERRO */}

        {!!message && (
          <View style={styles.errorContainer}>
            <Text style={styles.message}>{message}</Text>

            <TouchableOpacity onPress={loadPosts}>
              <Text style={styles.retryText}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* CARREGAMENTO */}

        {loading ? (
          <ActivityIndicator
            size="large"
            color={theme.colors.primary}
            style={styles.loader}
          />
        ) : posts.length === 0 ? (
          /* FEED VAZIO */

          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>✦</Text>

            <Text style={styles.emptyTitle}>
              Seu feed está vazio
            </Text>

            <Text style={styles.emptyText}>
              Seja o primeiro a compartilhar uma inspiração!
            </Text>
          </View>
        ) : (
          <>
            {/* CABEÇALHO DA LISTA */}

            <View style={styles.feedSection}>
              <View style={styles.feedSectionTitleContainer}>
                <View>
                  <Text style={styles.feedSectionTitle}>
                    Inspirações da comunidade
                  </Text>

                  <Text style={styles.feedSectionSubtitle}>
                    Descubra o que estão compartilhando.
                  </Text>
                </View>

                <View style={styles.postCountBadge}>
                  <Text style={styles.postCountText}>
                    {posts.length}
                  </Text>
                </View>
              </View>

              <View style={styles.sectionDivider} />
            </View>

            {/* PUBLICAÇÕES */}

            {posts.map((post, index) => {
              const imageUrl = getImageUrl(post.image);

              return (
                <View key={post.id} style={styles.postWrapper}>
                  <View style={styles.postCard}>

                    {/* CABEÇALHO DA PUBLICAÇÃO */}

                    <View style={styles.postHeader}>
                      <View style={styles.authorAvatar}>
                        <Text style={styles.avatarText}>
                          {post.username.charAt(0).toUpperCase()}
                        </Text>
                      </View>

                      <View style={styles.authorInfo}>
                        <Text style={styles.username}>
                          @{post.username}
                        </Text>

                        <Text style={styles.authorSubtitle}>
                          Compartilhou uma inspiração
                        </Text>
                      </View>

                      <View style={styles.postNumberBadge}>
                        <Text style={styles.postNumberText}>
                          #{String(index + 1).padStart(2, '0')}
                        </Text>
                      </View>
                    </View>

                    {/* IMAGEM */}

                    {imageUrl && (
                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => openImage(imageUrl)}
                      >
                        <Image
                          source={{ uri: imageUrl }}
                          style={styles.postImage}
                          resizeMode="cover"
                        />

                        <View style={styles.expandHint}>
                          <Text style={styles.expandHintText}>
                            ⛶ Ampliar imagem
                          </Text>
                        </View>
                      </TouchableOpacity>
                    )}

                    {/* INFORMAÇÕES */}

                    <View style={styles.postInfo}>
                      <Text style={styles.postTitle}>
                        {post.title}
                      </Text>

                      {!!post.description && (
                        <Text style={styles.description}>
                          {post.description}
                        </Text>
                      )}

                      {/* INTERAÇÕES */}

                      <View style={styles.actions}>
                        <TouchableOpacity
                          style={[
                            styles.actionButton,
                            post.liked && styles.activeLikeButton,
                          ]}
                          onPress={() => toggleLike(post)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.actionText,
                              post.liked && styles.activeLikeText,
                            ]}
                          >
                            {post.liked ? '♥' : '♡'} {post.likes}
                          </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.actionButton,
                            post.favorited && styles.activeFavoriteButton,
                          ]}
                          onPress={() => toggleFavorite(post)}
                          activeOpacity={0.7}
                        >
                          <Text
                            style={[
                              styles.actionText,
                              post.favorited && styles.activeFavoriteText,
                            ]}
                          >
                            {post.favorited ? '★ Salvo' : '☆ Salvar'}
                          </Text>
                        </TouchableOpacity>
                      </View>

                      {/* EXCLUSÃO */}

                      {post.author_id === user?.id && (
                        <TouchableOpacity
                          style={styles.deleteButton}
                          onPress={() => deletePost(post)}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.deleteText}>
                            Excluir publicação
                          </Text>
                        </TouchableOpacity>
                      )}

                      {/* COMENTÁRIOS */}

                      <View style={styles.commentsContainer}>
                        <View style={styles.commentsHeader}>
                          <Text style={styles.commentsTitle}>
                            Comentários
                          </Text>
                        </View>

                        <PostComments postId={post.id} />
                      </View>
                    </View>
                  </View>

                  {/* SEPARAÇÃO ENTRE PUBLICAÇÕES */}

                  {index < posts.length - 1 && (
                    <View style={styles.postSeparator}>
                      <View style={styles.separatorLine} />

                      <View style={styles.separatorIcon}>
                        <Text style={styles.separatorIconText}>✦</Text>
                      </View>

                      <View style={styles.separatorLine} />
                    </View>
                  )}
                </View>
              );
            })}
          </>
        )}
      </ScrollView>

      {/* MODAL DE IMAGEM */}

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
            activeOpacity={0.8}
          >
            <Text style={styles.closeImageText}>✕</Text>
          </TouchableOpacity>

          {selectedImage && (
            <View style={styles.fullImageContainer}>
              <Image
                source={{ uri: selectedImage }}
                style={[
                  styles.fullImage,
                  {
                    transform: [{ scale: imageScale }],
                  },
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
              activeOpacity={0.8}
            >
              <Text style={styles.zoomButtonText}>−</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.zoomPercentage}
              onPress={resetZoom}
              activeOpacity={0.8}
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
              activeOpacity={0.8}
            >
              <Text style={styles.zoomButtonText}>+</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.zoomHint}>
            Toque na porcentagem para restaurar o tamanho original.
          </Text>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  // CABEÇALHO

  header: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 17,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
  },

  logo: {
    fontSize: 34,
    fontWeight: '800',
    color: theme.colors.primary,
    letterSpacing: -1.5,
  },

  logoDot: {
    color: '#E5A5C8',
  },

  subtitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 5,
  },

  headerDescription: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 3,
  },

  // CONTEÚDO

  content: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 35,
  },

  loader: {
    marginTop: 50,
  },

  // ERRO

  errorContainer: {
    backgroundColor: '#FFF1F1',
    padding: 16,
    borderRadius: 14,
    marginBottom: 18,
  },

  message: {
    color: theme.colors.danger,
    fontSize: 14,
  },

  retryText: {
    color: theme.colors.primary,
    fontWeight: '700',
    marginTop: 8,
  },

  // FEED VAZIO

  empty: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginTop: 10,
  },

  emptyIcon: {
    fontSize: 38,
    color: theme.colors.primary,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: theme.colors.text,
  },

  emptyText: {
    fontSize: 14,
    color: theme.colors.secondaryText,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 21,
  },

  // SEÇÃO DE PUBLICAÇÕES

  feedSection: {
    marginTop: 28,
    marginBottom: 4,
  },

  feedSectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  feedSectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: theme.colors.text,
  },

  feedSectionSubtitle: {
    fontSize: 12,
    color: theme.colors.secondaryText,
    marginTop: 4,
  },

  postCountBadge: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#EEE8FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  postCountText: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.primary,
  },

  sectionDivider: {
    height: 1,
    backgroundColor: '#E6E1ED',
  },

  // PUBLICAÇÃO

  postWrapper: {
    marginTop: 20,
    marginBottom: 2,
  },

  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    overflow: 'hidden',

    borderWidth: 1.2,
    borderColor: '#DED8E9',

    elevation: 3,

    shadowColor: '#292039',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 9,
  },

  // CABEÇALHO DA PUBLICAÇÃO

  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 15,
    backgroundColor: '#FBFAFD',
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
  },

  authorAvatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: theme.colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 18,
  },

  authorInfo: {
    marginLeft: 11,
    flex: 1,
  },

  username: {
    color: theme.colors.text,
    fontWeight: '800',
    fontSize: 15,
  },

  authorSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 3,
  },

  postNumberBadge: {
    backgroundColor: '#F0ECF7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  postNumberText: {
    color: theme.colors.primary,
    fontSize: 11,
    fontWeight: '800',
  },

  // IMAGEM

  postImage: {
    width: '100%',
    height: 290,
    backgroundColor: theme.colors.background,
  },

  expandHint: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },

  expandHintText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },

  // INFORMAÇÕES

  postInfo: {
    paddingHorizontal: 17,
    paddingTop: 19,
    paddingBottom: 17,
  },

  postTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.colors.text,
    letterSpacing: -0.3,
  },

  description: {
    color: theme.colors.secondaryText,
    fontSize: 14,
    marginTop: 8,
    lineHeight: 22,
  },

  // INTERAÇÕES

  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 19,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
  },

  actionButton: {
    backgroundColor: '#F6F4FA',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 12,
  },

  actionText: {
    fontSize: 14,
    color: theme.colors.text,
    fontWeight: '700',
  },

  activeLikeButton: {
    backgroundColor: '#FFF0F2',
  },

  activeLikeText: {
    color: '#E05270',
  },

  activeFavoriteButton: {
    backgroundColor: '#F1EBFF',
  },

  activeFavoriteText: {
    color: theme.colors.primary,
  },

  // EXCLUSÃO

  deleteButton: {
    marginTop: 13,
    alignSelf: 'flex-start',
    paddingVertical: 5,
  },

  deleteText: {
    color: theme.colors.danger,
    fontWeight: '700',
    fontSize: 13,
  },

  // COMENTÁRIOS

  commentsContainer: {
    backgroundColor: '#FBFAFD',
    borderRadius: 13,
    marginTop: 15,
    padding: 12,
  },

  commentsHeader: {
    marginBottom: 9,
  },

  commentsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.text,
  },

  // SEPARADOR ENTRE PUBLICAÇÕES

  postSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 22,
    marginBottom: 2,
    paddingHorizontal: 35,
    gap: 12,
  },

  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#DDD7E8',
  },

  separatorIcon: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: '#EEE8FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  separatorIconText: {
    color: theme.colors.primary,
    fontSize: 14,
  },

  // MODAL DE IMAGEM

  imageModal: {
    flex: 1,
    backgroundColor: '#08070C',
    justifyContent: 'center',
    alignItems: 'center',
  },

  closeImageButton: {
    position: 'absolute',
    top: 50,
    right: 22,
    zIndex: 2,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  closeImageText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
  },

  fullImageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.75,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },

  fullImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.75,
  },

  zoomControls: {
    position: 'absolute',
    bottom: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
  },

  zoomButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  zoomButtonDisabled: {
    opacity: 0.35,
  },

  zoomButtonText: {
    color: '#171717',
    fontSize: 29,
    fontWeight: '600',
    lineHeight: 33,
  },

  zoomPercentage: {
    minWidth: 65,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
  },

  zoomPercentageText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  zoomHint: {
    position: 'absolute',
    bottom: 30,
    color: '#AAAAAA',
    fontSize: 11,
    textAlign: 'center',
    paddingHorizontal: 15,
  },
});