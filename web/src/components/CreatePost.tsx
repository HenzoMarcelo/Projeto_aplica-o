import { useState } from 'react'
import { apiRequest } from '../services/api'

type CreatePostProps = {
  onPostCreated: () => Promise<void>
}

function CreatePost({ onPostCreated }: CreatePostProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('')
  const [message, setMessage] = useState('')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      setMessage('Publicando...')

      await apiRequest('/posts', {
        method: 'POST',
        body: JSON.stringify({
          title,
          description: description || null,
          image: image || null,
        }),
      })

      setTitle('')
      setDescription('')
      setImage('')

      await onPostCreated()

      setMessage('Publicação criada com sucesso!')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao criar publicação.'
      )
    }
  }

  return (
    <section className="create-post">
      <h2>Criar publicação</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Título</label>
          <input
            type="text"
            id="title"
            placeholder="Dê um título à sua publicação"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Descrição</label>
          <textarea
            id="description"
            placeholder="Conte um pouco sobre sua inspiração"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="image">Imagem (URL)</label>
          <input
            type="url"
            id="image"
            placeholder="https://exemplo.com/imagem.jpg"
            value={image}
            onChange={(event) => setImage(event.target.value)}
          />
        </div>

        <button type="submit">Publicar</button>
      </form>

      {message && <p>{message}</p>}
    </section>
  )
}

export default CreatePost