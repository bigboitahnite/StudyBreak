import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useFavorites } from '../hooks/useFavorites'
import { games } from '../lib/games'
import './Profile.css'

export default function Profile() {
  const { user, profile, loading } = useAuth()
  const { favorites, toggle } = useFavorites()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !user) navigate('/auth')
  }, [user, loading])

  if (loading) return <div className="page profile-loading">Loading...</div>
  if (!user) return null

  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
    month: 'long', year: 'numeric'
  })

  const favGames = games.filter(g => favorites.includes(g.id))

  return (
    <div className="page profile-page">
      <div className="profile-card fade-up">
        <div className="profile-avatar">
          {profile?.username?.[0]?.toUpperCase() || '?'}
        </div>
        <h1 className="profile-name">{profile?.username || 'Player'}</h1>
        <p className="profile-email">{user.email}</p>
        <span className="badge badge-accent">Member since {joinDate}</span>
      </div>

      <div className="profile-stats fade-up">
        <div className="stat-card">
          <span className="stat-icon">⭐</span>
          <span className="stat-value">{favorites.length}</span>
          <span className="stat-label">Favorites</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🎮</span>
          <span className="stat-value">—</span>
          <span className="stat-label">Games Played</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon">🏆</span>
          <span className="stat-value">—</span>
          <span className="stat-label">High Score</span>
        </div>
      </div>

      {favGames.length > 0 && (
        <div className="profile-favs fade-up">
          <h2 className="favs-title">⭐ Favorite Games</h2>
          <div className="favs-grid">
            {favGames.map(game => (
              <div key={game.id} className="fav-game-card">
                <Link to={`/games/${game.id}`} className="fav-game-link">
                  <span className="fav-game-emoji">{game.thumbnail}</span>
                  <span className="fav-game-name">{game.title}</span>
                </Link>
                <button
                  className="fav-game-remove"
                  onClick={() => toggle(game.id)}
                  title="Remove"
                >×</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {favGames.length === 0 && (
        <div className="profile-info fade-up">
          <p>No favorites yet — click ☆ on any game in the <Link to="/games" style={{color:'var(--accent)'}}>Game Library</Link> to save it here!</p>
        </div>
      )}
    </div>
  )
}
