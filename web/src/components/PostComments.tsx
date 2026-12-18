import { useEffect, useState } from 'react'
import { apiRequest, getImageUrl } from '../services/api'

type Comment = {
  id: number
  author_id: number
  post_id: number
  content: string
  created_at: string
  username: string
  profile_image: string | null
}

type PostCommentsProps = {
  postId: number
}

function PostComments({ postId }: PostCommentsProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [content, setContent] = useState('')
  const [userId, setUserId] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(false)

  async function loadComments() {
    try {
      const data = await apiRequest(`/posts/${postId}/comments`)
      setComments(data)
    } catch {
      setMessage('Erro ao carregar comentários.')
    }
  }

  async function loadUser() {
    try {
      const data = await apiRequest('/auth/profile')
      setUserId(Number(data.user.sub))
    } catch {
      setMessage('Erro ao identificar usuário.')
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!content.trim()) return

    try {
      await apiRequest(`/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      })

      setContent('')
      setMessage('')
      await loadComments()
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao enviar comentário.'
      )
    }
  }

  async function handleDelete(commentId: number) {
    try {
      await apiRequest(`/comments/${commentId}`, {
        method: 'DELETE',
      })

      await loadComments()
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Erro ao excluir comentário.'
      )
    }
  }

  useEffect(() => {
    setExpanded(false)
    loadComments()
    loadUser()
  }, [postId])

  const visibleComments = expanded
    ? comments
    : comments.slice(0, 1)

  return (
    <div className="post-comments">
      <div className="comments-list">
        {visibleComments.map((comment) => {
          const profileImageUrl = getImageUrl(comment.profile_image)

          return (
            <div className="comment" key={comment.id}>
              <div className="comment-avatar">
                {profileImageUrl ? (
                  <img
                    src={profileImageUrl}
                    alt={`Foto de perfil de ${comment.username}`}
                  />
                ) : (
                  comment.username.charAt(0).toUpperCase()
                )}
              </div>

              <div className="comment-content">
                <p>
                  <strong>@{comment.username}</strong>
                  <span>{comment.content}</span>
                </p>

                {comment.author_id === userId && (
                  <button
                    className="comment-delete-button"
                    onClick={() => handleDelete(comment.id)}
                  >
                    Excluir
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {comments.length > 1 && (
        <button
          className="comments-toggle-button"
          onClick={() => setExpanded((current) => !current)}
        >
          {expanded
            ? 'Mostrar menos'
            : `Ver todos os comentários (${comments.length})`}
        </button>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Escreva um comentário..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />

        <button type="submit">Enviar</button>
      </form>

      {message && <p className="comment-message">{message}</p>}
    </div>
  )
}

export default PostComments