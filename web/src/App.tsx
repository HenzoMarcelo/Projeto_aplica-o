import { useState } from 'react'
import { apiRequest } from './services/api'
import Register from './pages/Register'
import Feed from './pages/Feed'
import Albums from './pages/Albums'
import Profile from './pages/Profile'
import Explore from './pages/Explore'
import './App.css'

function App() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem('token'))
  )
  const [currentPage, setCurrentPage] = useState('feed')

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!email || !password) {
      setMessage('Preencha todos os campos.')
      return
    }

    try {
      setMessage('Entrando...')

      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })

      localStorage.setItem('token', data.token)
      setIsLoggedIn(true)
      setCurrentPage('feed')
      setMessage('Login realizado com sucesso!')
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : 'Não foi possível conectar ao servidor.'
      )
    }
  }

  function handleLogout() {
    localStorage.removeItem('token')
    setIsLoggedIn(false)
    setCurrentPage('feed')
    setEmail('')
    setPassword('')
    setMessage('')
  }

  if (isRegister) {
    return <Register onBackToLogin={() => setIsRegister(false)} />
  }

  if (isLoggedIn) {
    if (currentPage === 'albums') {
      return <Albums onBackToFeed={() => setCurrentPage('feed')} />
    }

    if (currentPage === 'profile') {
      return (
        <Profile
          onBackToFeed={() => setCurrentPage('feed')}
          onLogout={handleLogout}
        />
      )
    }

    if (currentPage === 'explore') {
      return (
        <Explore
          onBackToFeed={() => setCurrentPage('feed')}
          onOpenProfile={() => setCurrentPage('profile')}
        />
      )
    }

    return (
      <Feed
        onOpenAlbums={() => setCurrentPage('albums')}
        onOpenProfile={() => setCurrentPage('profile')}
        onOpenExplore={() => setCurrentPage('explore')}
      />
    )
  }

  return (
    <main className="login-container">
      <section className="login-card">
        <div className="brand">
          <h1>Prisma<span>.</span></h1>
          <p>Inspire-se. Descubra. Compartilhe.</p>
        </div>

        <div className="login-content">
          <h2>Bem-vindo de volta!</h2>
          <p className="subtitle">
            Entre na sua conta para continuar explorando.
          </p>

          <form onSubmit={handleLogin}>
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
                placeholder="Digite sua senha"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            <button type="submit">Entrar</button>
          </form>

          {message && <p className="form-message">{message}</p>}

          <p className="register-text">
            Ainda não tem uma conta?{' '}
            <a
              href="#"
              onClick={(event) => {
                event.preventDefault()
                setIsRegister(true)
              }}
            >
              Cadastre-se
            </a>
          </p>
        </div>
      </section>

      <section className="login-decoration">
        <div className="decoration-content">
          <h2>Suas ideias merecem um lugar.</h2>
          <p>
            Descubra novas perspectivas, organize suas inspirações
            e compartilhe aquilo que faz parte de você.
          </p>
        </div>
      </section>
    </main>
  )
}

export default App