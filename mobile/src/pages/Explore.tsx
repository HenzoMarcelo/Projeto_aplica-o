import { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Modal,
  Dimensions,
} from 'react-native';

import { apiRequest, getImageUrl } from '../services/api';
import { theme } from '../styles/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

type Post = {
  id: number;
  author_id: number;
  title: string;
  description: string | null;
  image: string | null;
  created_at: string;
  username: string;
  profile_image: string | null;
};

type User = {
  id: number;
  username: string;
  profile_image: string | null;
  bio: string | null;
};

export default function Explore() {
  const [query, setQuery] = useState('');
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [message, setMessage] = useState('');

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageScale, setImageScale] = useState(1);

  async function handleSearch() {
    const term = query.trim();

    if (!term) {
      setMessage('Digite algo para pesquisar.');
      return;
    }

    setLoading(true);
    setMessage('');
    setSearched(true);

    try {
      const data = await apiRequest(
        `/search?q=${encodeURIComponent(term)}`,
      );

      setPosts(data.posts);
      setUsers(data.users);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao realizar pesquisa.',
      );

      setPosts([]);
      setUsers([]);
    } finally {
      setLoading(false);
    }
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
    setImageScale((current) => Math.min(current + 0.5, 3));
  }

  function zoomOut() {
    setImageScale((current) => Math.max(current - 0.5, 1));
  }

  function resetZoom() {
    setImageScale(1);
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* CABEÇALHO */}

        <View style={styles.header}>
          <Text style={styles.logo}>
            Prisma<Text style={styles.logoDot}>.</Text>
          </Text>

          <Text style={styles.title}>Explorar</Text>

          <Text style={styles.subtitle}>
            Descubra pessoas, ideias e inspirações.
          </Text>
        </View>

        {/* PESQUISA */}

        <View style={styles.searchSection}>
          <Text style={styles.searchLabel}>
            O que você está procurando?
          </Text>

          <View style={styles.searchContainer}>
            <View style={styles.searchInputContainer}>
              <Text style={styles.searchIcon}>⌕</Text>

              <TextInput
                style={styles.searchInput}
                placeholder="Publicações ou usuários..."
                placeholderTextColor={theme.colors.secondaryText}
                value={query}
                onChangeText={(value) => {
                  setQuery(value);
                  setMessage('');
                }}
                onSubmitEditing={handleSearch}
                returnKeyType="search"
                autoCapitalize="none"
              />

              {query.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setQuery('');
                    setMessage('');
                  }}
                  style={styles.clearButton}
                >
                  <Text style={styles.clearButtonText}>✕</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.searchButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleSearch}
              disabled={loading}
              activeOpacity={0.8}
            >
              <Text style={styles.searchButtonText}>
                Buscar
              </Text>
            </TouchableOpacity>
          </View>

          {!!message && (
            <Text style={styles.message}>{message}</Text>
          )}
        </View>

        {/* CARREGAMENTO */}

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator
              size="large"
              color={theme.colors.primary}
            />

            <Text style={styles.loadingText}>
              Buscando resultados...
            </Text>
          </View>
        )}

        {/* RESULTADOS */}

        {!loading && searched && (
          <View style={styles.resultsContainer}>
            {/* RESUMO */}

            <View style={styles.resultsSummary}>
              <View>
                <Text style={styles.resultsTitle}>
                  Resultados da pesquisa
                </Text>

                <Text style={styles.resultsSubtitle}>
                  Para "{query.trim()}"
                </Text>
              </View>

              <View style={styles.totalBadge}>
                <Text style={styles.totalBadgeText}>
                  {users.length + posts.length}
                </Text>
              </View>
            </View>

            {/* PESSOAS */}

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionHeading}>
                  <View style={styles.sectionIcon}>
                    <Text style={styles.sectionIconText}>♙</Text>
                  </View>

                  <View>
                    <Text style={styles.sectionTitle}>
                      Pessoas
                    </Text>

                    <Text style={styles.sectionSubtitle}>
                      Conheça outros membros da comunidade.
                    </Text>
                  </View>
                </View>

                <View style={styles.resultCountBadge}>
                  <Text style={styles.resultCount}>
                    {users.length}
                  </Text>
                </View>
              </View>

              {users.length === 0 ? (
                <View style={styles.emptyResult}>
                  <Text style={styles.emptyResultIcon}>♙</Text>

                  <Text style={styles.emptyText}>
                    Nenhum usuário encontrado.
                  </Text>
                </View>
              ) : (
                users.map((user) => {
                  const avatar = getImageUrl(user.profile_image);

                  return (
                    <View key={user.id} style={styles.userCard}>
                      {avatar ? (
                        <Image
                          source={{ uri: avatar }}
                          style={styles.avatar}
                        />
                      ) : (
                        <View style={styles.avatarPlaceholder}>
                          <Text style={styles.avatarLetter}>
                            {user.username.charAt(0).toUpperCase()}
                          </Text>
                        </View>
                      )}

                      <View style={styles.userInfo}>
                        <Text style={styles.username}>
                          @{user.username}
                        </Text>

                        <Text
                          style={styles.bio}
                          numberOfLines={2}
                        >
                          {user.bio || 'Ainda não possui uma descrição.'}
                        </Text>
                      </View>

                      <View style={styles.userArrowContainer}>
                        <Text style={styles.userArrow}>›</Text>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* PUBLICAÇÕES */}

            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionHeading}>
                  <View style={styles.sectionIcon}>
                    <Text style={styles.sectionIconText}>▧</Text>
                  </View>

                  <View>
                    <Text style={styles.sectionTitle}>
                      Publicações
                    </Text>

                    <Text style={styles.sectionSubtitle}>
                      Inspirações compartilhadas pela comunidade.
                    </Text>
                  </View>
                </View>

                <View style={styles.resultCountBadge}>
                  <Text style={styles.resultCount}>
                    {posts.length}
                  </Text>
                </View>
              </View>

              {posts.length === 0 ? (
                <View style={styles.emptyResult}>
                  <Text style={styles.emptyResultIcon}>▧</Text>

                  <Text style={styles.emptyText}>
                    Nenhuma publicação encontrada.
                  </Text>
                </View>
              ) : (
                posts.map((post, index) => {
                  const imageUrl = getImageUrl(post.image);
                  const avatar = getImageUrl(post.profile_image);

                  return (
                    <View key={post.id} style={styles.postCard}>
                      {/* IDENTIFICAÇÃO */}

                      <View style={styles.postTopBar}>
                        <Text style={styles.postCategory}>
                          PUBLICAÇÃO
                        </Text>

                        <Text style={styles.postNumber}>
                          #{String(index + 1).padStart(2, '0')}
                        </Text>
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
                          <Text
                            style={styles.postDescription}
                            numberOfLines={3}
                          >
                            {post.description}
                          </Text>
                        )}

                        {/* AUTOR */}

                        <View style={styles.postAuthorContainer}>
                          {avatar ? (
                            <Image
                              source={{ uri: avatar }}
                              style={styles.smallAvatar}
                            />
                          ) : (
                            <View style={styles.smallAvatarPlaceholder}>
                              <Text style={styles.smallAvatarLetter}>
                                {post.username.charAt(0).toUpperCase()}
                              </Text>
                            </View>
                          )}

                          <View style={styles.postAuthorInfo}>
                            <Text style={styles.postAuthorLabel}>
                              Compartilhado por
                            </Text>

                            <Text style={styles.postAuthor}>
                              @{post.username}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </View>
        )}

        {/* ESTADO INICIAL */}

        {!searched && !loading && (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Text style={styles.emptyIcon}>⌕</Text>
            </View>

            <Text style={styles.emptyTitle}>
              O que você procura?
            </Text>

            <Text style={styles.emptyDescription}>
              Pesquise por pessoas e publicações para descobrir
              novas inspirações e conhecer a comunidade Prisma.
            </Text>

            <View style={styles.suggestionContainer}>
              <Text style={styles.suggestionTitle}>
                Você pode pesquisar por:
              </Text>

              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionIcon}>♙</Text>
                <Text style={styles.suggestionText}>
                  Nome de usuários
                </Text>
              </View>

              <View style={styles.suggestionItem}>
                <Text style={styles.suggestionIcon}>▧</Text>
                <Text style={styles.suggestionText}>
                  Títulos e descrições de publicações
                </Text>
              </View>
            </View>
          </View>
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
        <View style={styles.modalContainer}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={closeImage}
            activeOpacity={0.8}
          >
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>

          <View style={styles.fullscreenImageContainer}>
            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={[
                  styles.fullscreenImage,
                  {
                    transform: [{ scale: imageScale }],
                  },
                ]}
                resizeMode="contain"
              />
            )}
          </View>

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

  content: {
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 40,
  },

  // CABEÇALHO

  header: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: -18,
    marginTop: -20,
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 17,
    marginBottom: 23,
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

  title: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
    marginTop: 5,
  },

  subtitle: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 3,
  },

  // PESQUISA

  searchSection: {
    marginBottom: 10,
  },

  searchLabel: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 11,
  },

  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E0EC',
    borderRadius: 15,
    paddingHorizontal: 12,
    height: 52,
  },

  searchIcon: {
    fontSize: 27,
    color: theme.colors.primary,
    marginRight: 7,
  },

  searchInput: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 13,
    paddingVertical: 0,
  },

  clearButton: {
    padding: 7,
  },

  clearButtonText: {
    color: theme.colors.secondaryText,
    fontSize: 14,
  },

  searchButton: {
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    height: 52,
    paddingHorizontal: 17,
    borderRadius: 15,
  },

  searchButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },

  disabledButton: {
    opacity: 0.6,
  },

  message: {
    color: theme.colors.danger,
    fontSize: 13,
    marginTop: 10,
  },

  // CARREGAMENTO

  loadingContainer: {
    alignItems: 'center',
    padding: 40,
  },

  loadingText: {
    color: theme.colors.secondaryText,
    marginTop: 12,
    fontSize: 14,
  },

  // RESULTADOS

  resultsContainer: {
    marginTop: 24,
  },

  resultsSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E1ED',
  },

  resultsTitle: {
    color: theme.colors.text,
    fontSize: 19,
    fontWeight: '800',
  },

  resultsSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
  },

  totalBadge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: '#EEE8FA',
    alignItems: 'center',
    justifyContent: 'center',
  },

  totalBadgeText: {
    color: theme.colors.primary,
    fontSize: 15,
    fontWeight: '800',
  },

  // SEÇÕES

  section: {
    marginTop: 25,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    backgroundColor: '#EEE8FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  sectionIconText: {
    color: theme.colors.primary,
    fontSize: 22,
    fontWeight: '700',
  },

  sectionTitle: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 11,
    marginTop: 3,
  },

  resultCountBadge: {
    minWidth: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#F0EDF5',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },

  resultCount: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },

  // USUÁRIOS

  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E7E2ED',
    elevation: 1,
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.035,
    shadowRadius: 4,
  },

  avatar: {
    width: 49,
    height: 49,
    borderRadius: 25,
    backgroundColor: theme.colors.border,
  },

  avatarPlaceholder: {
    width: 49,
    height: 49,
    borderRadius: 25,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarLetter: {
    color: theme.colors.primary,
    fontSize: 20,
    fontWeight: '800',
  },

  userInfo: {
    flex: 1,
    marginLeft: 12,
  },

  username: {
    color: theme.colors.text,
    fontSize: 15,
    fontWeight: '800',
  },

  bio: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },

  userArrowContainer: {
    width: 29,
    height: 29,
    borderRadius: 10,
    backgroundColor: '#F6F3FA',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 7,
  },

  userArrow: {
    fontSize: 23,
    color: theme.colors.primary,
    marginTop: -3,
  },

  // RESULTADOS VAZIOS

  emptyResult: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E7E2ED',
    alignItems: 'center',
  },

  emptyResultIcon: {
    color: theme.colors.secondary,
    fontSize: 27,
    marginBottom: 8,
  },

  emptyText: {
    color: theme.colors.secondaryText,
    fontSize: 13,
    textAlign: 'center',
  },

  // PUBLICAÇÕES

  postCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 17,
    borderWidth: 1.2,
    borderColor: '#E3DDEB',
    elevation: 2,
    shadowColor: '#292039',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },

  postTopBar: {
    height: 37,
    backgroundColor: '#FBFAFD',
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F0EDF5',
  },

  postCategory: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },

  postNumber: {
    color: theme.colors.secondaryText,
    fontSize: 11,
    fontWeight: '700',
  },

  postImage: {
    width: '100%',
    height: 235,
    backgroundColor: theme.colors.border,
  },

  expandHint: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.58)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },

  expandHintText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  postInfo: {
    padding: 16,
  },

  postTitle: {
    color: theme.colors.text,
    fontSize: 18,
    fontWeight: '800',
  },

  postDescription: {
    color: theme.colors.secondaryText,
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },

  postAuthorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: '#F0EDF5',
  },

  smallAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.border,
  },

  smallAvatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  smallAvatarLetter: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },

  postAuthorInfo: {
    marginLeft: 9,
  },

  postAuthorLabel: {
    color: theme.colors.secondaryText,
    fontSize: 10,
  },

  postAuthor: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },

  // ESTADO INICIAL

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 50,
  },

  emptyIconContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  emptyIcon: {
    color: theme.colors.primary,
    fontSize: 53,
    marginTop: -8,
  },

  emptyTitle: {
    color: theme.colors.text,
    fontSize: 21,
    fontWeight: '800',
    marginBottom: 9,
  },

  emptyDescription: {
    color: theme.colors.secondaryText,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
  },

  suggestionContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 17,
    marginTop: 25,
    borderWidth: 1,
    borderColor: '#E7E2ED',
  },

  suggestionTitle: {
    color: theme.colors.text,
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 13,
  },

  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 9,
  },

  suggestionIcon: {
    color: theme.colors.primary,
    fontSize: 17,
    width: 27,
  },

  suggestionText: {
    color: theme.colors.secondaryText,
    fontSize: 12,
  },

  // MODAL DE IMAGEM

  modalContainer: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },

  closeButton: {
    position: 'absolute',
    top: 48,
    right: 20,
    zIndex: 10,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  closeButtonText: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '600',
  },

  fullscreenImageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT - 180,
    justifyContent: 'center',
    alignItems: 'center',
  },

  fullscreenImage: {
    width: SCREEN_WIDTH - 32,
    height: SCREEN_HEIGHT - 190,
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