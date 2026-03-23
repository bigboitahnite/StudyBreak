import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { games, categories } from '../lib/games'
import { useFavorites } from '../hooks/useFavorites'
import { useAuth } from '../hooks/useAuth'
import './Games.css'

export default function Games() {
  const { user } = useAuth()
  const { favorites, toggle, isFavorite } = useFavorites()
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [showFavs, setShowFavs] = useState(false)
  const navigate = useNavigate()

  const allCats = [
    { id: 'all', label: 'All Games', icon: '🎮' },
    ...categories.filter(c => c.id !== 'all'),
  ]

  const filtered = games.filter(g => {
    const matchCat = activeCategory === 'all' || g.category === activeCategory
    const matchSearch = g.title.toLowerCase().includes(search.toLowerCase()) ||
      g.description.toLowerCase().includes(search.toLowerCase())
    const matchFav = !showFavs || isFavorite(g.id)
    return matchCat && matchSearch && matchFav
  })

  function handleFavClick(e, gameId) {
    e.preventDefault()
    e.stopPropagation()
    if (!user) { navigate('/auth'); return }
    toggle(gameId)
  }

  return (
    <div className="page games-page">
      <div className="games-header">
        <h1>Game Library</h1>
        <p>{games.length} games — pick one and start playing right in your browser.</p>
      </div>

      <div className="games-controls">
        <div className="games-controls-top">
          <input
            className="input search-input"
            placeholder="🔍 Search games..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {user && (
            <button
              className={`fav-filter-btn ${showFavs ? 'active' : ''}`}
              onClick={() => setShowFavs(v => !v)}
            >
              {showFavs ? '★' : '☆'} Favorites
              {favorites.length > 0 && <span className="fav-count">{favorites.length}</span>}
            </button>
          )}
        </div>
        <div className="category-tabs">
          {allCats.map(cat => (
            <button
              key={cat.id}
              className={`cat-tab ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="games-grid">
        {filtered.map((game, i) => (
          <Link
            key={game.id}
            to={`/games/${game.id}`}
            className="game-card"
            style={{ animationDelay: `${i * 0.03}s`, '--game-color': game.color }}
          >
            <div className="game-thumb" style={{ background: `${game.color}22` }}>
              <span className="game-emoji">{game.thumbnail}</span>
              <div className="game-glow" style={{ background: game.color }} />
              <button
                className={`fav-btn ${isFavorite(game.id) ? 'faved' : ''}`}
                onClick={e => handleFavClick(e, game.id)}
                title={isFavorite(game.id) ? 'Remove from favorites' : 'Add to favorites'}
              >
                {isFavorite(game.id) ? '★' : '☆'}
              </button>
            </div>
            <div className="game-info">
              <div className="game-title-row">
                <h3>{game.title}</h3>
                <span className="badge" style={{
                  background: `${game.color}22`, color: game.color,
                  border: `1px solid ${game.color}44`, fontSize: '0.7rem',
                  padding: '0.15rem 0.5rem', borderRadius: '4px', fontWeight: 700,
                }}>{game.type}</span>
              </div>
              <p>{game.description}</p>
              <span className="play-btn">Play Now →</span>
            </div>
          </Link>
        ))}

        {filtered.length === 0 && (
          <div className="no-results">
            <span>{showFavs ? '☆' : '😕'}</span>
            <p>{showFavs ? 'No favorites yet — click ☆ on any game to save it!' : `No games found for "${search}"`}</p>
          </div>
        )}
      </div>
    </div>
  )
}
