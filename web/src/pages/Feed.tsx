import { useEffect, useState } from 'react'
import { apiRequest, getImageUrl } from '../services/api'
import CreatePost from '../components/CreatePost'
import PostComments from '../components/PostComments'
import './Feed.css'

type Post = {
  id: number
  author_id: number
  username: string
  profile_image: string | null
  title: string
  description: string | null
  image: string | null
  created_at: string
  likes: number
  liked: boolean
  favorited: boolean
}

type FeedProps = {
  onOpenAlbums: () => void
  onOpenProfile: () => void
  onOpenExplore: () => void
}

function Feed({
  onOpenAlbums,
  onOpenProfile,
  onOpenExplore,
}: FeedProps) {
  const [posts, setPosts] = useState<Post[]>([])
  const [currentUserId, setCurrentUserId] = useState<number | null>(null)
  const [currentUsername, setCurrentUsername] = useState('usuário')

  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [imageScale, setImageScale] = useState(1)

  async function loadPosts() {
    try {
      setMessage('')

      const [profileData, data] = await Promise.all([
        apiRequest('/auth/profile'),
        apiRequest('/posts'),
      ])

      setCurrentUserId(profileData.user.id)
      setCurrentUsername(profileData.user.username)

      const postsWithInteractions = await Promise.all(
        data.map(async (post: Post) => {
          const [likes, favorite] = await Promise.all([
            apiRequest(`/posts/${post.id}/likes`),
            apiRequest(`/posts/${post.id}/favorite`),
          ])

          return {
            ...post,
            likes: likes.total,
            liked: likes.liked,
            favorited: favorite.favorited,
          }
        })
      )

      setPosts(postsWithInteractions)
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao carregar publicações.'
      )
    } finally {
      setLoading(false)
    }
  }

  async function refreshFeed() {
    setLoading(true)
    await loadPosts()
  }

  async function deletePost(post: Post) {
    const confirmed = window.confirm(
      `Deseja excluir "${post.title}"?`
    )

    if (!confirmed) return

    try {
      await apiRequest(`/posts/${post.id}`, {
        method: 'DELETE',
      })

      setPosts((currentPosts) =>
        currentPosts.filter((item) => item.id !== post.id)
      )

      setMessage('Publicação excluída com sucesso!')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao excluir publicação.'
      )
    }
  }

  async function toggleLike(post: Post) {
    try {
      const method = post.liked ? 'DELETE' : 'POST'

      await apiRequest(`/posts/${post.id}/like`, { method })

      const status = await apiRequest(`/posts/${post.id}/likes`)

      setPosts((currentPosts) =>
        currentPosts.map((item) =>
          item.id === post.id
            ? {
                ...item,
                likes: status.total,
                liked: status.liked,
              }
            : item
        )
      )
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao atualizar curtida.'
      )
    }
  }

  async function toggleFavorite(post: Post) {
    try {
      const method = post.favorited ? 'DELETE' : 'POST'

      await apiRequest(`/posts/${post.id}/favorite`, { method })

      const status = await apiRequest(
        `/posts/${post.id}/favorite`
      )

      setPosts((currentPosts) =>
        currentPosts.map((item) =>
          item.id === post.id
            ? {
                ...item,
                favorited: status.favorited,
              }
            : item
        )
      )
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao atualizar favorito.'
      )
    }
  }

  function openImage(imageUrl: string) {
    setSelectedImage(imageUrl)
    setImageScale(1)
  }

  function closeImage() {
    setSelectedImage(null)
    setImageScale(1)
  }

  function zoomIn() {
    setImageScale((current) =>
      Math.min(current + 0.5, 3)
    )
  }

  function zoomOut() {
    setImageScale((current) =>
      Math.max(current - 0.5, 1)
    )
  }

  function resetZoom() {
    setImageScale(1)
  }

  useEffect(() => {
    loadPosts()
  }, [])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeImage()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div className="feed-layout">
      <aside className="sidebar">
        <h1 className="sidebar-logo">
          Prisma<span>.</span>
        </h1>

        <nav>
          <a
            href="#"
            className="active"
            onClick={(event) => event.preventDefault()}
          >
            Início
          </a>

          <a
            href="#"
            onClick={(event) => {
              event.preventDefault()
              onOpenExplore()
            }}
          >
            Explorar
          </a>

          <a
            href="#"
            onClick={(event) => {
              event.preventDefault()
              onOpenAlbums()
            }}
          >
            Álbuns
          </a>

          <a
            href="#"
            onClick={(event) => {
              event.preventDefault()
              onOpenProfile()
            }}
          >
            Perfil
          </a>
        </nav>
      </aside>

      <main className="feed-main">
        <header className="feed-header">
          <div>
            <h2>
              Prisma<span>.</span>
            </h2>

            <h3>Olá, {currentUsername}!</h3>

            <p>
              Descubra e compartilhe inspirações.
            </p>
          </div>

          <button
            className="feed-refresh-button"
            onClick={refreshFeed}
            disabled={loading}
            title="Atualizar publicações"
          >
            ↻ Atualizar
          </button>
        </header>

        <section className="feed-create-post">
          <CreatePost onPostCreated={loadPosts} />
        </section>

        {message && (
          <div className="feed-message">
            <span>{message}</span>

            <button
              onClick={() => setMessage('')}
              aria-label="Fechar mensagem"
            >
              ×
            </button>
          </div>
        )}

        {loading ? (
          <div className="feed-loading">
            <div className="feed-spinner" />
            <p>Preparando suas inspirações...</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="feed-empty">
            <div className="feed-empty-icon">✦</div>

            <h3>Seu feed está vazio</h3>

            <p>
              Seja o primeiro a compartilhar uma inspiração!
            </p>
          </div>
        ) : (
          <>
            <section className="feed-section">
              <div className="feed-section-header">
                <div>
                  <h2>Inspirações da comunidade</h2>

                  <p>
                    Descubra o que estão compartilhando.
                  </p>
                </div>

                <div className="feed-post-count">
                  {posts.length}
                </div>
              </div>

              <div className="feed-section-divider" />
            </section>

            <section className="feed-posts">
              {posts.map((post, index) => {
                const imageUrl = getImageUrl(post.image)
                const profileImageUrl = getImageUrl(post.profile_image)

                return (
                  <div
                    key={post.id}
                    className="feed-post-wrapper"
                  >
                    <article className="feed-post-card">
                      <header className="feed-post-header">
                        <div className="feed-author-avatar">
                          {profileImageUrl ? (
                            <img
                              src={profileImageUrl}
                              alt={`Foto de perfil de ${post.username}`}
                            />
                          ) : (
                            post.username.charAt(0).toUpperCase()
                          )}
                        </div>

                        <div className="feed-author-info">
                          <strong>@{post.username}</strong>

                          <span>
                            Compartilhou uma inspiração
                          </span>
                        </div>

                        <div className="feed-post-number">
                          #{String(index + 1).padStart(2, '0')}
                        </div>
                      </header>

                      {imageUrl && (
                        <button
                          className="feed-post-image"
                          onClick={() => openImage(imageUrl)}
                          aria-label={`Ampliar imagem de ${post.title}`}
                        >
                          <img
                            src={imageUrl}
                            alt={post.title}
                          />

                          <span className="feed-expand-hint">
                            ⛶ Ampliar imagem
                          </span>
                        </button>
                      )}

                      {!imageUrl && (
                        <div className="feed-no-image">
                          <span>✦</span>
                          <p>Publicação sem imagem</p>
                        </div>
                      )}

                      <div className="feed-post-info">
                        <h3>{post.title}</h3>

                        {post.description && (
                          <p className="feed-post-description">
                            {post.description}
                          </p>
                        )}

                        <div className="feed-post-actions">
                          <button
                            className={
                              post.liked
                                ? 'feed-action-button feed-like-active'
                                : 'feed-action-button'
                            }
                            onClick={() => toggleLike(post)}
                          >
                            {post.liked ? '♥' : '♡'} {post.likes}
                          </button>

                          <button
                            className={
                              post.favorited
                                ? 'feed-action-button feed-favorite-active'
                                : 'feed-action-button'
                            }
                            onClick={() => toggleFavorite(post)}
                          >
                            {post.favorited
                              ? '★ Salvo'
                              : '☆ Salvar'}
                          </button>
                        </div>

                        {post.author_id === currentUserId && (
                          <button
                            className="feed-delete-button"
                            onClick={() => deletePost(post)}
                          >
                            ⌫ Excluir publicação
                          </button>
                        )}

                        <section className="feed-comments-container">
                          <h4>Comentários</h4>

                          <PostComments postId={post.id} />
                        </section>
                      </div>
                    </article>

                    {index < posts.length - 1 && (
                      <div className="feed-post-separator">
                        <div />
                        <span>✦</span>
                        <div />
                      </div>
                    )}
                  </div>
                )
              })}
            </section>
          </>
        )}

        <footer className="feed-footer">
          Prisma · Compartilhe suas inspirações
        </footer>
      </main>

      {selectedImage && (
        <div
          className="feed-image-modal"
          onClick={closeImage}
        >
          <button
            className="feed-image-close"
            onClick={closeImage}
            aria-label="Fechar imagem"
          >
            ×
          </button>

          <div
            className="feed-full-image-container"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Imagem ampliada"
              style={{
                transform: `scale(${imageScale})`,
              }}
            />
          </div>

          <div
            className="feed-zoom-controls"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={zoomOut}
              disabled={imageScale <= 1}
            >
              −
            </button>

            <button
              className="feed-zoom-percentage"
              onClick={resetZoom}
            >
              {Math.round(imageScale * 100)}%
            </button>

            <button
              onClick={zoomIn}
              disabled={imageScale >= 3}
            >
              +
            </button>
          </div>

          <p className="feed-zoom-hint">
            Toque na porcentagem para restaurar o tamanho original.
          </p>
        </div>
      )}
    </div>
  )
}

export default Feed