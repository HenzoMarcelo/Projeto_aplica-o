import { useEffect, useState } from 'react'
import { apiRequest, getImageUrl } from '../services/api'
import './Albums.css'

type AlbumsProps = {
  onBackToFeed: () => void
}

type Album = {
  id: number
  name: string
  description: string | null
  total_posts: number
}

type Post = {
  id: number
  title: string
  username: string
  image: string | null
}

function Albums({ onBackToFeed }: AlbumsProps) {
  const [albums, setAlbums] = useState<Album[]>([])
  const [posts, setPosts] = useState<Post[]>([])
  const [selectedAlbum, setSelectedAlbum] = useState<number | null>(null)
  const [albumPosts, setAlbumPosts] = useState<Post[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [message, setMessage] = useState('')
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [zoom, setZoom] = useState(1)

  async function loadAlbums() {
    try {
      const data = await apiRequest('/albums')
      setAlbums(data)
    } catch {
      setMessage('Erro ao carregar álbuns.')
    }
  }

  async function loadPosts() {
    try {
      const data = await apiRequest('/posts')
      setPosts(data)
    } catch {
      setMessage('Erro ao carregar publicações.')
    }
  }

  async function createAlbum(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      await apiRequest('/albums', {
        method: 'POST',
        body: JSON.stringify({ name, description: description || null }),
      })

      setName('')
      setDescription('')
      setMessage('Álbum criado com sucesso!')
      await loadAlbums()
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao criar álbum.')
    }
  }

  async function openAlbum(albumId: number) {
    try {
      const data = await apiRequest(`/albums/${albumId}/posts`)
      setAlbumPosts(data)
      setSelectedAlbum(albumId)
    } catch {
      setMessage('Erro ao abrir álbum.')
    }
  }

  async function addPost(postId: number) {
    if (!selectedAlbum) return

    try {
      await apiRequest(`/albums/${selectedAlbum}/posts`, {
        method: 'POST',
        body: JSON.stringify({ postId }),
      })

      await openAlbum(selectedAlbum)
      await loadAlbums()
      setMessage('Publicação adicionada ao álbum!')
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Erro ao adicionar publicação.')
    }
  }

  async function removePost(postId: number) {
    if (!selectedAlbum) return

    try {
      await apiRequest(`/albums/${selectedAlbum}/posts/${postId}`, {
        method: 'DELETE',
      })

      await openAlbum(selectedAlbum)
      await loadAlbums()
      setMessage('Publicação removida do álbum.')
    } catch {
      setMessage('Erro ao remover publicação.')
    }
  }

  async function deleteAlbum(albumId: number) {
    if (!window.confirm('Deseja realmente excluir este álbum?')) return

    try {
      await apiRequest(`/albums/${albumId}`, { method: 'DELETE' })
      setSelectedAlbum(null)
      setMessage('Álbum excluído com sucesso!')
      await loadAlbums()
    } catch {
      setMessage('Erro ao excluir álbum.')
    }
  }

  function openImage(image: string) {
    setSelectedImage(getImageUrl(image))
    setZoom(1)
  }

  function closeImage() {
    setSelectedImage(null)
    setZoom(1)
  }

  function changeZoom(amount: number) {
    setZoom((current) =>
      Math.min(3, Math.max(1, Number((current + amount).toFixed(1))))
    )
  }

  useEffect(() => {
    loadAlbums()
    loadPosts()
  }, [])

  useEffect(() => {
    if (!selectedImage) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') closeImage()
      if (event.key === '+' || event.key === '=') changeZoom(0.2)
      if (event.key === '-') changeZoom(-0.2)
    }

    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [selectedImage])

  const currentAlbum = albums.find((album) => album.id === selectedAlbum)

  return (
    <div className="feed-layout">
      <aside className="sidebar">
        <h1 className="sidebar-logo">Prisma<span>.</span></h1>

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

          <a href="#" className="active">Álbuns</a>
        </nav>
      </aside>

      <main className="feed-main albums-main">
        <header className="feed-header">
          <div>
            <h2>{currentAlbum ? currentAlbum.name : 'Meus álbuns'}</h2>
            <p>
              {currentAlbum
                ? 'Organize suas inspirações.'
                : 'Organize e encontre suas publicações favoritas.'}
            </p>
          </div>

          {currentAlbum && (
            <button onClick={() => setSelectedAlbum(null)}>
              Voltar aos álbuns
            </button>
          )}
        </header>

        {!currentAlbum && (
          <>
            <form className="album-form" onSubmit={createAlbum}>
              <input
                placeholder="Nome do álbum"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />

              <input
                placeholder="Descrição (opcional)"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />

              <button type="submit">Criar álbum</button>
            </form>

            <section className="albums-grid">
              {albums.map((album) => (
                <article className="album-card" key={album.id}>
                  <div className="album-icon">▤</div>
                  <h3>{album.name}</h3>
                  <p>{album.description || 'Sem descrição.'}</p>
                  <span>{album.total_posts} publicações</span>

                  <div className="album-actions">
                    <button onClick={() => openAlbum(album.id)}>
                      Abrir álbum
                    </button>

                    <button
                      className="delete-album-button"
                      onClick={() => deleteAlbum(album.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              ))}
            </section>

            {albums.length === 0 && (
              <p className="albums-empty">
                Você ainda não criou nenhum álbum.
              </p>
            )}
          </>
        )}

        {currentAlbum && (
          <>
            <section className="album-section">
              <h3>Publicações do álbum</h3>

              <div className="posts-grid">
                {albumPosts.map((post) => (
                  <article className="post-card" key={post.id}>
                    {post.image && (
                      <div className="post-image">
                        <img
                          src={getImageUrl(post.image) ?? ''}
                          alt={post.title}
                          onClick={() => openImage(post.image!)}
                          className="album-clickable-image"
                        />
                      </div>
                    )}

                    <div className="post-info">
                      <h3>{post.title}</h3>
                      <span>Por @{post.username}</span>

                      <button
                        className="remove-post-button"
                        onClick={() => removePost(post.id)}
                      >
                        Remover do álbum
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              {albumPosts.length === 0 && (
                <p className="albums-empty">
                  Este álbum ainda não possui publicações.
                </p>
              )}
            </section>

            <section className="album-section">
              <h3>Descobrir publicações</h3>
              <p>Explore outras publicações e adicione-as ao seu álbum.</p>

              <div className="albums-post-list">
                {posts.map((post) => {
                  const alreadyAdded = albumPosts.some(
                    (item) => item.id === post.id
                  )

                  return (
                    <div className="album-post-option" key={post.id}>
                      <span>{post.title} — @{post.username}</span>

                      <button
                        onClick={() => addPost(post.id)}
                        disabled={alreadyAdded}
                      >
                        {alreadyAdded ? 'Adicionada' : 'Adicionar'}
                      </button>
                    </div>
                  )
                })}
              </div>
            </section>
          </>
        )}

        {message && <p className="albums-message">{message}</p>}
      </main>

      {selectedImage && (
        <div className="album-image-modal" onClick={closeImage}>
          <button
            className="album-image-close"
            onClick={closeImage}
            aria-label="Fechar imagem"
          >
            ×
          </button>

          <div
            className="album-full-image-container"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={selectedImage}
              alt="Imagem ampliada"
              style={{ transform: `scale(${zoom})` }}
            />
          </div>

          <div
            className="album-zoom-controls"
            onClick={(event) => event.stopPropagation()}
          >
            <button onClick={() => changeZoom(-0.2)}>−</button>

            <button
              className="album-zoom-percentage"
              onClick={() => setZoom(1)}
              title="Restaurar zoom"
            >
              {Math.round(zoom * 100)}%
            </button>

            <button onClick={() => changeZoom(0.2)}>+</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default Albums