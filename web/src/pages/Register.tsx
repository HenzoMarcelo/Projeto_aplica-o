import { useState } from 'react'
import { apiRequest } from '../services/api'

type RegisterProps = {
  onBackToLogin: () => void
}

function Register({ onBackToLogin }: RegisterProps) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  async function handleRegister(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!username || !email || !password) {
      setMessage('Preencha todos os campos.')
      return
    }

    if (password.length < 8) {
      setMessage('A senha deve ter pelo menos 8 caracteres.')
      return
    }

    try {
      setMessage('Cadastrando...')

      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username,
          email,
          password,
        }),
      })

      setMessage(data.message || 'Usuário cadastrado com sucesso!')

    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível realizar o cadastro.'
      )
    }
  }

  return (
    <main className="login-container">
      <section className="login-card">

        <div className="brand">
          <h1>Prisma<span>.</span></h1>
          <p>Inspire-se. Descubra. Compartilhe.</p>
        </div>

        <div className="login-content">
          <h2>Crie sua conta!</h2>

          <p className="subtitle">
            Comece a compartilhar suas inspirações.
          </p>

          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="username">Nome de usuário</label>
              <input
                type="text"
                id="username"
                placeholder="Escolha um nome de usuário"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">E-mail</label>
              <input
                type="email"
                id="email"
                placeholder="Digite seu e-mail"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Senha</label>
              <input
                type="password"
                id="password"
                placeholder="Crie uma senha"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={8}
                required
              />
            </div>

            <button type="submit">
              Cadastrar
            </button>
          </form>

          {message && (
            <p className="form-message">
              {message}
            </p>
          )}


          <p className="register-text">
            Já possui uma conta?{' '}
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault()
                onBackToLogin()
              }}
            >
              Entrar
            </a>
          </p>


        </div>
      </section>

      <section className="login-decoration">
        <div className="decoration-content">
          <h2>Um espaço para suas ideias.</h2>
          <p>
            Descubra novas perspectivas, organize suas inspirações
            e compartilhe aquilo que faz parte de você.
          </p>
        </div>
      </section>
    </main>
  )
}

export default Register