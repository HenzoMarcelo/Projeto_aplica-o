import { useEffect, useState } from 'react'
import { apiRequest, getImageUrl } from '../services/api'
import './Explore.css'

type Post = {
  id: number
  author_id: number
  title: string
  description: string | null
  image: string | null
  created_at: string
  username: string
  profile_image: string | null
}

type User = {
  id: number
  username: string
  profile_image: string | null
  bio: string | null
}

type ExploreProps = {
  onBackToFeed: () => void
  onOpenProfile: () => void
}

function Explore({ onBackToFeed, onOpenProfile }: ExploreProps) {
  const [query, setQuery] = useState('')
  const [posts, setPosts] = useState<Post[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [message, setMessage] = useState('')

  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const term = query.trim()

    if (!term) {
      setMessage('Digite algo para pesquisar.')
      return
    }

    setLoading(true)
    setMessage('')
    setSearched(true)

    try {
      const data = await apiRequest(
        `/search?q=${encodeURIComponent(term)}`
      )

      setPosts(data.posts)
      setUsers(data.users)
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao realizar pesquisa.'
      )

      setPosts([])
      setUsers([])
    } finally {
      setLoading(false)
    }
  }

  function openImage(image: string) {
    setSelectedImage(image)
    setZoom(1)
  }

  function closeImage() {
    setSelectedImage(null)
    setZoom(1)
  }

  function zoomIn() {
    setZoom((current) => Math.min(current + 0.25, 3))
  }

  function zoomOut() {
    setZoom((current) => Math.max(current - 0.25, 0.5))
  }

  function resetZoom() {
    setZoom(1)
  }

  useEffect(() => {
    if (!selectedImage) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeImage()
      }

      if (event.key === '+' || event.key === '=') {
        setZoom((current) => Math.min(current + 0.25, 3))
      }

      if (event.key === '-') {
        setZoom((current) => Math.max(current - 0.25, 0.5))
      }

      if (event.key === '0') {
        setZoom(1)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedImage])

  return (
    <div className="explore-layout">
      <aside className="explore-sidebar">
        <h1 className="explore-logo">
          Prisma<span>.</span>
        </h1>

        <nav>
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
            Explorar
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

      <main className="explore-main">
        <header className="explore-header">
          <div>
            <h2>Explorar</h2>
            <p>Encontre ideias, pessoas e inspirações.</p>
          </div>
        </header>

        <form className="explore-search" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Pesquisar publicações ou usuários..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Pesquisando...' : 'Pesquisar'}
          </button>
        </form>

        {message && <p className="explore-message">{message}</p>}

        {loading && <p>Buscando resultados...</p>}

        {!loading && searched && (
          <>
            <section className="explore-section">
              <h3>Usuários</h3>

              {users.length === 0 ? (
                <p>Nenhum usuário encontrado.</p>
              ) : (
                <div className="explore-users">
                  {users.map((user) => (
                    <article className="explore-user" key={user.id}>
                      {user.profile_image ? (
                        <img
                          src={getImageUrl(user.profile_image) ?? ''}
                          alt={user.username}
                        />
                      ) : (
                        <div className="explore-avatar">
                          {user.username.charAt(0).toUpperCase()}
                        </div>
                      )}

                      <div>
                        <strong>@{user.username}</strong>
                        <p>{user.bio || 'Sem descrição.'}</p>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="explore-section">
              <h3>Publicações</h3>

              {posts.length === 0 ? (
                <p>Nenhuma publicação encontrada.</p>
              ) : (
                <div className="explore-posts">
                  {posts.map((post) => (
                    <article className="explore-post" key={post.id}>
                      {post.image && (
                        <img
                          src={getImageUrl(post.image) ?? ''}
                          alt={post.title}
                          className="explore-post-image"
                          onClick={() => openImage(
                            getImageUrl(post.image) ?? ''
                          )}
                        />
                      )}

                      <div>
                        <h4>{post.title}</h4>
                        <p>{post.description}</p>
                        <span>Por @{post.username}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {!searched && !loading && (
          <div className="explore-empty">
            <h3>O que você procura?</h3>
            <p>
              Pesquise por pessoas e publicações para descobrir
              novas inspirações.
            </p>
          </div>
        )}
      </main>

      {selectedImage && (
        <div
          className="explore-image-overlay"
          onClick={closeImage}
        >
          <div
            className="explore-image-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="explore-image-close"
              onClick={closeImage}
              aria-label="Fechar imagem"
            >
              ×
            </button>

            <div className="explore-image-controls">
              <button onClick={zoomOut} aria-label="Diminuir zoom">
                −
              </button>

              <button
                className="explore-zoom-value"
                onClick={resetZoom}
                title="Restaurar zoom"
              >
                {Math.round(zoom * 100)}%
              </button>

              <button onClick={zoomIn} aria-label="Aumentar zoom">
                +
              </button>
            </div>

            <div className="explore-image-container">
              <img
                src={selectedImage}
                alt="Publicação ampliada"
                style={{ transform: `scale(${zoom})` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Explore