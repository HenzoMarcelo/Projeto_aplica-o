import { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Image,
} from 'react-native';

import { apiRequest, getImageUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { theme } from '../styles/theme';

type Comment = {
  id: number;
  author_id: number;
  post_id: number;
  content: string;
  created_at: string;
  username: string;
  profile_image: string | null;
};

type Props = {
  postId: number;
};

export default function PostComments({ postId }: Props) {
  const { user } = useAuth();

  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [expanded, setExpanded] = useState(false);

  async function loadComments() {
    try {
      const data = await apiRequest(`/posts/${postId}/comments`);
      setComments(data);
    } catch {
      setMessage('Erro ao carregar comentários.');
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!content.trim()) return;

    try {
      setSending(true);
      setMessage('');

      await apiRequest(`/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({
          content: content.trim(),
        }),
      });

      setContent('');
      await loadComments();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao enviar comentário.',
      );
    } finally {
      setSending(false);
    }
  }

  async function handleDelete(commentId: number) {
    try {
      setMessage('');

      await apiRequest(`/comments/${commentId}`, {
        method: 'DELETE',
      });

      await loadComments();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao excluir comentário.',
      );
    }
  }

  useEffect(() => {
    setExpanded(false);
    setLoading(true);
    loadComments();
  }, [postId, user?.username]);

  const visibleComments = expanded
    ? comments
    : comments.slice(0, 1);

  const hiddenCommentsCount = comments.length - 1;

  return (
    <View style={styles.container}>
      <View style={styles.headingContainer}>
        <View style={styles.headingIndicator} />

        <Text style={styles.heading}>
          Comentários
        </Text>

        <View style={styles.countBadge}>
          <Text style={styles.countText}>
            {comments.length}
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={theme.colors.primary} />

          <Text style={styles.loadingText}>
            Carregando comentários...
          </Text>
        </View>
      ) : comments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>✧</Text>

          <Text style={styles.emptyTitle}>
            Nenhum comentário ainda
          </Text>

          <Text style={styles.emptyText}>
            Seja o primeiro a compartilhar sua opinião!
          </Text>
        </View>
      ) : (
        <View style={styles.commentsList}>
          {visibleComments.map((comment) => {
            const avatarUrl = getImageUrl(comment.profile_image);

            return (
              <View key={comment.id} style={styles.comment}>
                {avatarUrl ? (
                  <Image
                    source={{ uri: avatarUrl }}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {comment.username.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}

                <View style={styles.commentContent}>
                  <View style={styles.commentHeader}>
                    <Text style={styles.username}>
                      @{comment.username}
                    </Text>

                    {comment.author_id === user?.id && (
                      <TouchableOpacity
                        onPress={() => handleDelete(comment.id)}
                        activeOpacity={0.7}
                      >
                        <Text style={styles.delete}>
                          Excluir
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  <Text style={styles.text}>
                    {comment.content}
                  </Text>
                </View>
              </View>
            );
          })}

          {comments.length > 1 && (
            <TouchableOpacity
              style={styles.expandButton}
              onPress={() => setExpanded(!expanded)}
              activeOpacity={0.7}
            >
              <Text style={styles.expandText}>
                {expanded
                  ? 'Mostrar menos'
                  : `Ver todos os comentários (${hiddenCommentsCount} ${hiddenCommentsCount === 1 ? 'novo' : 'outros'})`}
              </Text>

              <Text style={styles.expandArrow}>
                {expanded ? '⌃' : '⌄'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>
          Deixe seu comentário
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Escreva algo..."
            placeholderTextColor="#A5A1B1"
            value={content}
            onChangeText={setContent}
            maxLength={1000}
            multiline
            editable={!sending}
          />

          <TouchableOpacity
            style={[
              styles.sendButton,
              (!content.trim() || sending) && styles.sendButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={sending || !content.trim()}
            activeOpacity={0.8}
          >
            {sending ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.sendText}>↑</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.characterCount}>
          {content.length}/1000
        </Text>
      </View>

      {!!message && (
        <View style={styles.messageContainer}>
          <Text style={styles.message}>
            {message}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },

  headingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  headingIndicator: {
    width: 4,
    height: 19,
    borderRadius: 4,
    backgroundColor: theme.colors.primary,
    marginRight: 9,
  },

  heading: {
    fontSize: 15,
    fontWeight: '800',
    color: theme.colors.text,
  },

  countBadge: {
    marginLeft: 8,
    backgroundColor: '#F0EAFE',
    minWidth: 23,
    height: 23,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },

  countText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.colors.primary,
  },

  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },

  loadingText: {
    fontSize: 12,
    color: theme.colors.secondaryText,
    marginTop: 8,
  },

  emptyContainer: {
    alignItems: 'center',
    backgroundColor: '#FAF9FC',
    borderRadius: 13,
    paddingVertical: 22,
    paddingHorizontal: 12,
    marginBottom: 16,
  },

  emptyIcon: {
    fontSize: 28,
    color: theme.colors.primary,
    marginBottom: 7,
  },

  emptyTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: theme.colors.text,
  },

  emptyText: {
    fontSize: 11,
    color: theme.colors.secondaryText,
    marginTop: 5,
    textAlign: 'center',
  },

  commentsList: {
    marginBottom: 8,
  },

  comment: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F0EAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },

  avatarText: {
    fontSize: 14,
    fontWeight: '800',
    color: theme.colors.primary,
  },

  commentContent: {
    flex: 1,
    backgroundColor: '#FAF9FC',
    borderRadius: 12,
    padding: 11,
  },

  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },

  username: {
    fontWeight: '700',
    color: theme.colors.primary,
    fontSize: 12,
  },

  text: {
    color: theme.colors.text,
    fontSize: 13,
    lineHeight: 19,
  },

  delete: {
    color: theme.colors.danger,
    fontSize: 11,
    fontWeight: '600',
    paddingHorizontal: 5,
  },

  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginLeft: 45,
    marginBottom: 8,
  },

  expandText: {
    color: theme.colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },

  expandArrow: {
    color: theme.colors.primary,
    fontSize: 17,
    marginLeft: 6,
  },

  inputSection: {
    marginTop: 10,
  },

  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.text,
    marginBottom: 9,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAF9FC',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 5,
  },

  input: {
    flex: 1,
    color: theme.colors.text,
    fontSize: 13,
    paddingHorizontal: 10,
    paddingVertical: 9,
    maxHeight: 100,
    minHeight: 40,
  },

  sendButton: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
  },

  sendButtonDisabled: {
    opacity: 0.45,
  },

  sendText: {
    color: '#fff',
    fontSize: 23,
    fontWeight: '700',
    lineHeight: 27,
  },

  characterCount: {
    textAlign: 'right',
    fontSize: 10,
    color: theme.colors.secondaryText,
    marginTop: 6,
  },

  messageContainer: {
    backgroundColor: '#FEF2F2',
    padding: 10,
    borderRadius: 9,
    marginTop: 10,
  },

  message: {
    color: theme.colors.danger,
    fontSize: 12,
    textAlign: 'center',
  },
});