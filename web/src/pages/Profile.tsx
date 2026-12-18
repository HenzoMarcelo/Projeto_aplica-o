import { useEffect, useState } from 'react'
import { apiRequest, getImageUrl } from '../services/api'
import './Profile.css'

type ProfileProps = {
  onBackToFeed: () => void
  onLogout: () => void
}

type User = {
  id: number
  username: string
  email: string
  bio: string | null
  profile_image: string | null
  created_at: string
}

type Post = {
  id: number
  author_id: number
  username: string
  title: string
  description: string | null
  image: string | null
  created_at: string
}

function Profile({ onBackToFeed, onLogout }: ProfileProps) {
  const [user, setUser] = useState<User | null>(null)
  const [posts, setPosts] = useState<Post[]>([])

  const [username, setUsername] = useState('')
  const [bio, setBio] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState('')

  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [menuVisible, setMenuVisible] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [imageScale, setImageScale] = useState(1)

  async function loadProfile() {
    try {
      const [profileData, postsData] = await Promise.all([
        apiRequest('/auth/profile'),
        apiRequest('/posts'),
      ])

      const currentUser = profileData.user

      setUser(currentUser)
      setUsername(currentUser.username)
      setBio(currentUser.bio || '')

      setPosts(
        postsData.filter(
          (post: Post) => post.author_id === currentUser.id
        )
      )
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível carregar seus dados.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProfile()
  }, [])

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage('Selecione uma imagem JPG, PNG ou WEBP.')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage('A imagem deve ter no máximo 5 MB.')
      return
    }

    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
    setMessage('')
  }

  async function handleUpdateProfile(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    if (!username.trim()) {
      setMessage('Informe um nome de usuário.')
      return
    }

    setMessage('')
    setSaving(true)

    try {
      const formData = new FormData()

      formData.append('username', username.trim())
      formData.append('bio', bio.trim())

      if (imageFile) {
        formData.append('profile_image', imageFile)
      }

      const data = await apiRequest('/auth/profile', {
        method: 'PUT',
        body: formData,
        headers: {},
      })

      setUser(data.user)
      setImageFile(null)
      setImagePreview('')
      setIsEditing(false)

      setMessage('Seu perfil foi atualizado com sucesso!')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível atualizar o perfil.'
      )
    } finally {
      setSaving(false)
    }
  }

  function cancelEditing() {
    setIsEditing(false)
    setImageFile(null)
    setImagePreview('')
    setUsername(user?.username || '')
    setBio(user?.bio || '')
    setMessage('')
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

      setPosts((current) =>
        current.filter((item) => item.id !== post.id)
      )
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao excluir publicação.'
      )
    }
  }

  function confirmLogout() {
    const confirmed = window.confirm(
      'Deseja realmente sair do Prisma?'
    )

    if (confirmed) {
      onLogout()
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
      Math.min(current + 0.25, 3)
    )
  }

  function zoomOut() {
    setImageScale((current) =>
      Math.max(current - 0.25, 1)
    )
  }

  function resetZoom() {
    setImageScale(1)
  }

  if (loading) {
    return (
      <main className="profile-loading">
        <div className="profile-spinner" />
        <p>Preparando seu espaço...</p>
      </main>
    )
  }

  if (!user) {
    return (
      <main className="profile-loading">
        <p>
          {message || 'Não foi possível abrir seu perfil.'}
        </p>

        <button onClick={loadProfile}>
          Tentar novamente
        </button>

        <button onClick={onBackToFeed}>
          Voltar ao início
        </button>
      </main>
    )
  }

  const profileImage =
    imagePreview || getImageUrl(user.profile_image) || ''

  const firstLetter = user.username.charAt(0).toUpperCase()

  return (
    <div className="feed-layout profile-layout">
      <aside className="sidebar">
        <h2 className="sidebar-logo">Prisma.</h2>

        <nav className="sidebar-nav">
          <a
            href="#"
            onClick={(event) => {
              event.preventDefault()
              onBackToFeed()
            }}
          >
            Início
          </a>

          <a href="#" className="active">
            Perfil
          </a>
        </nav>

      </aside>

      <main className="feed-main profile-main">
        {/* CABEÇALHO */}

        <header className="profile-page-header">
          <div>
            <h1>
              Prisma<span>.</span>
            </h1>

            <p>Seu espaço de inspirações</p>
          </div>

          {!isEditing && (
            <div className="profile-header-actions">
              <button
                className="profile-edit-trigger"
                onClick={() => {
                  setIsEditing(true)
                  setMessage('')
                }}
              >
                Editar perfil
              </button>

              <div className="profile-menu-container">
                <button
                  className="profile-menu-button"
                  onClick={() =>
                    setMenuVisible((current) => !current)
                  }
                  aria-label="Abrir opções"
                >
                  ⋮
                </button>

                {menuVisible && (
                  <>
                    <div
                      className="profile-menu-backdrop"
                      onClick={() => setMenuVisible(false)}
                    />

                    <div className="profile-menu-popup">
                      <button
                        onClick={() => {
                          setMenuVisible(false)
                          confirmLogout()
                        }}
                      >
                        <span>↪</span>
                        Sair da conta
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </header>

        {/* MENSAGEM */}

        {message && (
          <div className="profile-message">
            <span>{message}</span>

            <button
              onClick={() => setMessage('')}
              aria-label="Fechar mensagem"
            >
              ×
            </button>
          </div>
        )}

        {/* CARTÃO DO PERFIL */}

        <section className="profile-card">
          <div className="profile-identity">
            <div className="profile-avatar-wrapper">
              {isEditing ? (
                <label
                  htmlFor="profile-image"
                  className="profile-avatar-editable"
                  title="Alterar foto"
                >
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Foto de perfil"
                    />
                  ) : (
                    <span>{firstLetter}</span>
                  )}

                  <div className="profile-camera-badge">
                    +
                  </div>
                </label>
              ) : (
                <div className="profile-avatar">
                  {profileImage ? (
                    <img
                      src={profileImage}
                      alt="Foto de perfil"
                    />
                  ) : (
                    <span>{firstLetter}</span>
                  )}
                </div>
              )}
            </div>

            <div className="profile-identity-info">
              <h2>@{user.username}</h2>

              <p className="profile-email">
                {user.email}
              </p>

              <div className="profile-member-badge">
                <span>✦</span>
                Membro Prisma
              </div>
            </div>
          </div>

          {isEditing ? (
            <form
              className="profile-edit-form"
              onSubmit={handleUpdateProfile}
            >
              <h3>Personalize seu perfil</h3>

              <input
                id="profile-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="profile-file-input"
              />

              <label htmlFor="profile-username">
                Nome de usuário
              </label>

              <input
                id="profile-username"
                type="text"
                value={username}
                onChange={(event) =>
                  setUsername(event.target.value)
                }
                maxLength={50}
                required
                autoCapitalize="none"
              />

              <label htmlFor="profile-bio">
                Biografia
              </label>

              <textarea
                id="profile-bio"
                value={bio}
                onChange={(event) =>
                  setBio(event.target.value)
                }
                placeholder="Conte um pouco sobre você..."
                maxLength={300}
              />

              <span className="profile-character-count">
                {bio.length}/300 caracteres
              </span>

              <button
                type="submit"
                className="profile-save-button"
                disabled={saving}
              >
                {saving
                  ? 'Salvando...'
                  : 'Salvar alterações'}
              </button>

              <button
                type="button"
                className="profile-cancel-button"
                onClick={cancelEditing}
                disabled={saving}
              >
                Cancelar
              </button>
            </form>
          ) : (
            <>
              <div className="profile-bio-block">
                <span>BIOGRAFIA</span>

                <p>
                  {user.bio ||
                    'Este espaço ainda está esperando por uma apresentação sua.'}
                </p>
              </div>

              <div className="profile-stats">
                <div className="profile-stat">
                  <strong>{posts.length}</strong>
                  <span>Publicações</span>
                </div>

                <div className="profile-stat-divider" />

                <div className="profile-stat">
                  <strong>✦</strong>
                  <span>Criatividade</span>
                </div>
              </div>
            </>
          )}
        </section>

        {/* PUBLICAÇÕES */}

        <section className="profile-posts">
          <div className="profile-section-header">
            <div>
              <h2>Minhas publicações</h2>

              <p>Ideias que você compartilhou</p>
            </div>

            <span className="profile-post-count">
              {posts.length}
            </span>
          </div>

          {posts.length === 0 ? (
            <div className="profile-empty">
              <div className="profile-empty-icon">
                ✦
              </div>

              <h3>Seu mural está começando</h3>

              <p>
                Quando você publicar algo, suas inspirações
                aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="profile-post-list">
              {posts.map((post) => {
                const image = getImageUrl(post.image)

                const date = new Date(
                  post.created_at
                ).toLocaleDateString('pt-BR')

                return (
                  <article
                    className="profile-post-card"
                    key={post.id}
                  >
                    {image ? (
                      <button
                        className="profile-post-image"
                        onClick={() => openImage(image)}
                        aria-label={`Ampliar imagem de ${post.title}`}
                      >
                        <img
                          src={image}
                          alt={post.title}
                        />

                        <span className="profile-expand-badge">
                          ⛶ Ampliar imagem
                        </span>
                      </button>
                    ) : (
                      <div className="profile-no-image">
                        <span>✦</span>
                        <p>Publicação sem imagem</p>
                      </div>
                    )}

                    <div className="profile-post-info">
                      <div className="profile-post-meta">
                        <span>@{user.username}</span>
                        <time>{date}</time>
                      </div>

                      <h3>{post.title}</h3>

                      {post.description && (
                        <p>{post.description}</p>
                      )}

                      <div className="profile-post-actions">
                        <button
                          onClick={() => deletePost(post)}
                        >
                          ⌫ Excluir publicação
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <footer className="profile-footer">
          Prisma · Compartilhe suas inspirações
        </footer>
      </main>

      {/* AMPLIAÇÃO DE IMAGEM */}

      {selectedImage && (
        <div
          className="profile-image-modal"
          onClick={closeImage}
        >
          <button
            className="profile-image-close"
            onClick={closeImage}
            aria-label="Fechar imagem"
          >
            ×
          </button>

          <div
            className="profile-image-container"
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
            className="profile-zoom-controls"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={zoomOut}
              disabled={imageScale <= 1}
            >
              −
            </button>

            <button
              className="profile-zoom-percentage"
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

          <p className="profile-zoom-hint">
            Toque na porcentagem para restaurar o tamanho original
          </p>
        </div>
      )}
    </div>
  )
}

export default Profile