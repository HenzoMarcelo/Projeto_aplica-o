import { useCallback, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  ActivityIndicator,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import { apiRequest, getImageUrl } from '../services/api';
import { theme } from '../styles/theme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

type Album = {
  id: number;
  name: string;
  description: string | null;
  total_posts: number;
};

type Post = {
  id: number;
  title: string;
  username: string;
  image: string | null;
};

export default function Albums() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [albumPosts, setAlbumPosts] = useState<Post[]>([]);

  const [selectedAlbum, setSelectedAlbum] = useState<number | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageScale, setImageScale] = useState(1);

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

  async function loadAlbums() {
    try {
      const data = await apiRequest('/albums');
      setAlbums(data);
    } catch {
      setMessage('Erro ao carregar álbuns.');
    }
  }

  async function loadPosts() {
    try {
      const data = await apiRequest('/posts');
      setPosts(data);
    } catch {
      setMessage('Erro ao carregar publicações.');
    }
  }

  async function loadData() {
    setLoading(true);
    setMessage('');

    await Promise.all([loadAlbums(), loadPosts()]);

    setLoading(false);
  }

  async function createAlbum() {
    if (!name.trim()) {
      setMessage('Informe um nome para o álbum.');
      return;
    }

    try {
      setSaving(true);
      setMessage('');

      await apiRequest('/albums', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
        }),
      });

      setName('');
      setDescription('');
      setMessage('Álbum criado com sucesso!');

      await loadAlbums();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Erro ao criar álbum.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function openAlbum(albumId: number) {
    try {
      setLoading(true);

      const data = await apiRequest(`/albums/${albumId}/posts`);

      setAlbumPosts(data);
      setSelectedAlbum(albumId);
      setMessage('');
    } catch {
      setMessage('Erro ao abrir álbum.');
    } finally {
      setLoading(false);
    }
  }

  async function addPost(postId: number) {
    if (selectedAlbum === null) return;

    try {
      await apiRequest(`/albums/${selectedAlbum}/posts`, {
        method: 'POST',
        body: JSON.stringify({ postId }),
      });

      await openAlbum(selectedAlbum);
      await loadAlbums();

      setMessage('Publicação adicionada ao álbum!');
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao adicionar publicação.',
      );
    }
  }

  async function removePost(postId: number) {
    if (selectedAlbum === null) return;

    try {
      await apiRequest(
        `/albums/${selectedAlbum}/posts/${postId}`,
        { method: 'DELETE' },
      );

      await openAlbum(selectedAlbum);
      await loadAlbums();

      setMessage('Publicação removida do álbum.');
    } catch {
      setMessage('Erro ao remover publicação.');
    }
  }

  async function deleteAlbum(albumId: number) {
    Alert.alert(
      'Excluir álbum',
      'Deseja realmente excluir este álbum?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiRequest(`/albums/${albumId}`, {
                method: 'DELETE',
              });

              setSelectedAlbum(null);
              setMessage('Álbum excluído com sucesso!');

              await loadAlbums();
            } catch {
              setMessage('Erro ao excluir álbum.');
            }
          },
        },
      ],
    );
  }

  const currentAlbum = albums.find(
    (album) => album.id === selectedAlbum,
  );

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  if (loading && albums.length === 0 && selectedAlbum === null) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Carregando suas coleções...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.brand}>
            <Text style={styles.brandText}>Prisma</Text>
            <View style={styles.brandDot} />
          </View>

          <Text style={styles.title}>
            {currentAlbum ? currentAlbum.name : 'Meus álbuns'}
          </Text>

          <Text style={styles.subtitle}>
            {currentAlbum
              ? 'Organize suas inspirações em um só lugar.'
              : 'Guarde, organize e revisite suas inspirações.'}
          </Text>
        </View>

        {/* Voltar */}
        {currentAlbum && (
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => {
              setSelectedAlbum(null);
              setMessage('');
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.backButtonText}>
              ←  Voltar aos álbuns
            </Text>
          </TouchableOpacity>
        )}

        {/* Lista de álbuns */}
        {!currentAlbum && (
          <>
            {/* Formulário */}
            <View style={styles.form}>
              <View style={styles.formHeader}>
                <View style={styles.formIcon}>
                  <Text style={styles.formIconText}>＋</Text>
                </View>

                <View style={styles.formHeaderInfo}>
                  <Text style={styles.formTitle}>
                    Criar uma coleção
                  </Text>

                  <Text style={styles.formSubtitle}>
                    Reúna publicações que combinam entre si.
                  </Text>
                </View>
              </View>

              <Text style={styles.inputLabel}>Nome do álbum</Text>

              <TextInput
                style={styles.input}
                placeholder="Ex.: Inspirações de design"
                placeholderTextColor={theme.colors.secondaryText}
                value={name}
                onChangeText={setName}
                maxLength={100}
              />

              <Text style={styles.inputLabel}>Descrição</Text>

              <TextInput
                style={[styles.input, styles.descriptionInput]}
                placeholder="Descreva sua coleção (opcional)"
                placeholderTextColor={theme.colors.secondaryText}
                value={description}
                onChangeText={setDescription}
                multiline
                maxLength={300}
              />

              <TouchableOpacity
                style={[
                  styles.primaryButton,
                  saving && styles.disabledButton,
                ]}
                onPress={createAlbum}
                disabled={saving}
                activeOpacity={0.8}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    + Criar álbum
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Lista */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Suas coleções
                </Text>

                <Text style={styles.sectionSubtitle}>
                  Todas as suas inspirações organizadas.
                </Text>
              </View>

              <View style={styles.countBadge}>
                <Text style={styles.countBadgeText}>
                  {albums.length}
                </Text>
              </View>
            </View>

            {albums.length === 0 ? (
              <View style={styles.empty}>
                <View style={styles.emptyIconContainer}>
                  <Text style={styles.emptyIcon}>▤</Text>
                </View>

                <Text style={styles.emptyTitle}>
                  Nenhum álbum ainda
                </Text>

                <Text style={styles.emptyText}>
                  Suas coleções aparecerão aqui. Crie seu primeiro álbum
                  para começar a organizar suas inspirações.
                </Text>
              </View>
            ) : (
              albums.map((album, index) => (
                <TouchableOpacity
                  key={album.id}
                  style={styles.albumCard}
                  onPress={() => openAlbum(album.id)}
                  activeOpacity={0.85}
                >
                  <View style={styles.albumCardTop}>
                    <View style={styles.albumIcon}>
                      <Text style={styles.albumIconText}>▤</Text>
                    </View>

                    <View style={styles.albumInfo}>
                      <Text style={styles.albumName}>
                        {album.name}
                      </Text>

                      <Text
                        style={styles.albumDescription}
                        numberOfLines={2}
                      >
                        {album.description ||
                          'Sua coleção de inspirações.'}
                      </Text>
                    </View>

                    <Text style={styles.albumArrow}>›</Text>
                  </View>

                  <View style={styles.albumFooter}>
                    <Text style={styles.albumCount}>
                      {album.total_posts}{' '}
                      {album.total_posts === 1
                        ? 'publicação'
                        : 'publicações'}
                    </Text>

                    <View style={styles.albumActions}>
                      <Text style={styles.openButtonText}>
                        Abrir coleção →
                      </Text>

                      <TouchableOpacity
                        style={styles.deleteButton}
                        onPress={() => deleteAlbum(album.id)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.deleteButtonText}>
                          Excluir
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </TouchableOpacity>
              ))
            )}
          </>
        )}

        {/* Conteúdo do álbum */}
        {currentAlbum && (
          <>
            {/* Banner */}
            <View style={styles.albumDetailBanner}>
              <View style={styles.albumDetailIcon}>
                <Text style={styles.albumDetailIconText}>▤</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.albumDetailEyebrow}>
                  SUA COLEÇÃO
                </Text>

                <Text style={styles.albumDetailTitle}>
                  {currentAlbum.name}
                </Text>

                <Text style={styles.albumDetailDescription}>
                  {currentAlbum.description ||
                    'Sua coleção de inspirações.'}
                </Text>
              </View>

              <View style={styles.detailCount}>
                <Text style={styles.detailCountNumber}>
                  {albumPosts.length}
                </Text>
                <Text style={styles.detailCountLabel}>itens</Text>
              </View>
            </View>

            {/* Publicações salvas */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View>
                  <Text style={styles.sectionTitle}>
                    Publicações do álbum
                  </Text>

                  <Text style={styles.sectionSubtitle}>
                    Suas inspirações guardadas nesta coleção.
                  </Text>
                </View>

                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>
                    {albumPosts.length}
                  </Text>
                </View>
              </View>

              {albumPosts.length === 0 ? (
                <View style={styles.empty}>
                  <View style={styles.emptyIconContainer}>
                    <Text style={styles.emptyIcon}>✦</Text>
                  </View>

                  <Text style={styles.emptyTitle}>
                    Coleção vazia
                  </Text>

                  <Text style={styles.emptyText}>
                    Ainda não há publicações neste álbum. Explore as
                    sugestões abaixo e adicione suas favoritas.
                  </Text>
                </View>
              ) : (
                albumPosts.map((post, index) => {
                  const imageUrl = getImageUrl(post.image);

                  return (
                    <View key={post.id} style={styles.albumPostCard}>
                      <View style={styles.postCardHeader}>
                        <View style={styles.postNumber}>
                          <Text style={styles.postNumberText}>
                            #{String(index + 1).padStart(2, '0')}
                          </Text>
                        </View>

                        <Text style={styles.postCardLabel}>
                          PUBLICAÇÃO SALVA
                        </Text>
                      </View>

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

                      <View style={styles.albumPostInfo}>
                        <Text style={styles.albumPostTitle}>
                          {post.title}
                        </Text>

                        <Text style={styles.postOptionUsername}>
                          Por @{post.username}
                        </Text>

                        <TouchableOpacity
                          style={styles.removeButton}
                          onPress={() => removePost(post.id)}
                          activeOpacity={0.7}
                        >
                          <Text style={styles.removeButtonText}>
                            Remover do álbum
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })
              )}
            </View>

            {/* Recomendações */}
            <View style={styles.section}>
              <View style={styles.recommendationHeader}>
                <View style={styles.recommendationIcon}>
                  <Text style={styles.recommendationIconText}>✦</Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.sectionTitle}>
                    Adicionar publicações
                  </Text>

                  <Text style={styles.sectionSubtitle}>
                    Encontre novas inspirações para esta coleção.
                  </Text>
                </View>
              </View>

              {posts.length === 0 ? (
                <View style={styles.emptySmall}>
                  <Text style={styles.emptyText}>
                    Não existem publicações disponíveis.
                  </Text>
                </View>
              ) : (
                posts.map((post) => {
                  const alreadyAdded = albumPosts.some(
                    (item) => item.id === post.id,
                  );

                  const imageUrl = getImageUrl(post.image);

                  return (
                    <View key={post.id} style={styles.postOption}>
                      {imageUrl ? (
                        <Image
                          source={{ uri: imageUrl }}
                          style={styles.postOptionImage}
                        />
                      ) : (
                        <View style={styles.postOptionImageFallback}>
                          <Text style={styles.postOptionImageFallbackText}>
                            ✦
                          </Text>
                        </View>
                      )}

                      <View style={styles.postOptionInfo}>
                        <Text
                          style={styles.postOptionTitle}
                          numberOfLines={2}
                        >
                          {post.title}
                        </Text>

                        <Text style={styles.postOptionUsername}>
                          @{post.username}
                        </Text>
                      </View>

                      <TouchableOpacity
                        style={[
                          styles.addButton,
                          alreadyAdded && styles.addedButton,
                        ]}
                        disabled={alreadyAdded}
                        onPress={() => addPost(post.id)}
                        activeOpacity={0.8}
                      >
                        <Text
                          style={[
                            styles.addButtonText,
                            alreadyAdded && styles.addedButtonText,
                          ]}
                        >
                          {alreadyAdded ? '✓' : '+'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
              )}
            </View>
          </>
        )}

        {!!message && (
          <View style={styles.messageContainer}>
            <Text style={styles.message}>{message}</Text>
          </View>
        )}
      </ScrollView>

      {/* Modal de imagem em tela cheia */}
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
    paddingTop: 17,
    paddingBottom: 40,
  },

  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.colors.background,
  },

  loadingText: {
    color: theme.colors.secondaryText,
    fontSize: 13,
    marginTop: 12,
  },

  header: {
    marginBottom: 24,
  },

  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },

  brandText: {
    fontSize: 16,
    fontWeight: '900',
    color: theme.colors.primary,
    letterSpacing: -0.5,
  },

  brandDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EC4899',
    marginLeft: 3,
    marginTop: 7,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: theme.colors.text,
    letterSpacing: -0.7,
  },

  subtitle: {
    fontSize: 13,
    color: theme.colors.secondaryText,
    marginTop: 5,
    lineHeight: 19,
  },

  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 19,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: '#EEE9FF',
    borderRadius: 12,
  },

  backButtonText: {
    color: theme.colors.primary,
    fontWeight: '800',
    fontSize: 13,
  },

  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 17,
    marginBottom: 29,
    borderWidth: 1,
    borderColor: '#EBE8F1',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
  },

  formHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 19,
  },

  formIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  formIconText: {
    color: theme.colors.primary,
    fontSize: 27,
    fontWeight: '500',
  },

  formHeaderInfo: {
    flex: 1,
    marginLeft: 12,
  },

  formTitle: {
    color: theme.colors.text,
    fontSize: 17,
    fontWeight: '800',
  },

  formSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 3,
  },

  inputLabel: {
    color: theme.colors.text,
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 7,
  },

  input: {
    backgroundColor: '#F8F7FC',
    borderWidth: 1,
    borderColor: '#EAE6F1',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: theme.colors.text,
    fontSize: 14,
    marginBottom: 14,
  },

  descriptionInput: {
    minHeight: 76,
    textAlignVertical: 'top',
  },

  primaryButton: {
    backgroundColor: theme.colors.primary,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    minHeight: 48,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },

  disabledButton: {
    opacity: 0.6,
  },

  section: {
    marginBottom: 29,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: theme.colors.text,
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 5,
    lineHeight: 17,
  },

  countBadge: {
    minWidth: 32,
    height: 32,
    paddingHorizontal: 9,
    borderRadius: 11,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  countBadgeText: {
    color: theme.colors.primary,
    fontSize: 13,
    fontWeight: '800',
  },

  albumCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#EBE8F1',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },

  albumCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  albumIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  albumIconText: {
    fontSize: 25,
    color: theme.colors.primary,
  },

  albumInfo: {
    flex: 1,
    marginLeft: 12,
  },

  albumName: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '800',
  },

  albumDescription: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },

  albumArrow: {
    fontSize: 29,
    color: theme.colors.primary,
    marginLeft: 8,
  },

  albumFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F0EDF5',
    marginTop: 15,
    paddingTop: 12,
  },

  albumCount: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 11,
  },

  albumActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  openButtonText: {
    color: theme.colors.primary,
    fontWeight: '800',
    fontSize: 13,
  },

  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    backgroundColor: '#FFF0F0',
  },

  deleteButtonText: {
    color: theme.colors.danger,
    fontWeight: '800',
    fontSize: 11,
  },

  albumDetailBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EEE9FF',
    padding: 16,
    borderRadius: 18,
    marginBottom: 26,
  },

  albumDetailIcon: {
    width: 47,
    height: 47,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  albumDetailIconText: {
    color: theme.colors.primary,
    fontSize: 26,
  },

  albumDetailEyebrow: {
    color: theme.colors.primary,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 4,
  },

  albumDetailTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '800',
  },

  albumDetailDescription: {
    color: theme.colors.secondaryText,
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },

  detailCount: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    minWidth: 43,
    paddingVertical: 8,
    alignItems: 'center',
    marginLeft: 8,
  },

  detailCountNumber: {
    color: theme.colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },

  detailCountLabel: {
    color: theme.colors.secondaryText,
    fontSize: 9,
    marginTop: 1,
  },

  albumPostCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    overflow: 'hidden',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#EBE8F1',
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 5,
  },

  postCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#FFFFFF',
  },

  postNumber: {
    backgroundColor: '#EEE9FF',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginRight: 9,
  },

  postNumberText: {
    color: theme.colors.primary,
    fontSize: 10,
    fontWeight: '900',
  },

  postCardLabel: {
    color: theme.colors.secondaryText,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  postImage: {
    width: '100%',
    height: 220,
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

  albumPostInfo: {
    padding: 15,
  },

  albumPostTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '800',
  },

  postOptionUsername: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    marginTop: 5,
  },

  removeButton: {
    alignSelf: 'flex-start',
    marginTop: 13,
    paddingVertical: 9,
    paddingHorizontal: 13,
    backgroundColor: '#FFF0F0',
    borderRadius: 10,
  },

  removeButtonText: {
    color: theme.colors.danger,
    fontWeight: '800',
    fontSize: 12,
  },

  recommendationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  recommendationIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  recommendationIconText: {
    color: theme.colors.primary,
    fontSize: 19,
  },

  postOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 11,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EBE8F1',
  },

  postOptionImage: {
    width: 55,
    height: 55,
    borderRadius: 10,
    backgroundColor: theme.colors.border,
  },

  postOptionImageFallback: {
    width: 55,
    height: 55,
    borderRadius: 10,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  postOptionImageFallbackText: {
    color: theme.colors.primary,
    fontSize: 23,
  },

  postOptionInfo: {
    flex: 1,
    marginHorizontal: 11,
  },

  postOptionTitle: {
    color: theme.colors.text,
    fontWeight: '700',
    fontSize: 13,
  },

  addButton: {
    width: 36,
    height: 36,
    backgroundColor: theme.colors.primary,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 22,
    lineHeight: 25,
  },

  addedButton: {
    backgroundColor: '#E8F5ED',
  },

  addedButtonText: {
    color: '#39865B',
    fontSize: 17,
  },

  empty: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginBottom: 18,
  },

  emptyIconContainer: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#EEE9FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  emptyIcon: {
    color: theme.colors.primary,
    fontSize: 29,
  },

  emptyTitle: {
    color: theme.colors.text,
    fontSize: 16,
    fontWeight: '800',
  },

  emptyText: {
    color: theme.colors.secondaryText,
    fontSize: 12,
    textAlign: 'center',
    paddingTop: 9,
    lineHeight: 19,
  },

  emptySmall: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  messageContainer: {
    backgroundColor: '#EEE9FF',
    padding: 12,
    borderRadius: 12,
    marginTop: 14,
    marginBottom: 10,
  },

  message: {
    color: theme.colors.primary,
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 12,
  },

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