import { useParams, Link } from 'react-router-dom'
import { games } from '../lib/games'
import './GamePlayer.css'

export default function GamePlayer() {
  const { gameId } = useParams()
  const game = games.find(g => g.id === gameId)

  if (!game) return (
    <div className="page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '1rem' }}>
      <h2>Game not found</h2>
      <Link to="/games" className="btn btn-primary">Back to Games</Link>
    </div>
  )

  return (
    <div className="page player-page">
      <div className="player-topbar">
        <Link to="/games" className="back-btn">← Back</Link>
        <div className="player-title">
          <span>{game.thumbnail}</span>
          <h2>{game.title}</h2>
          <span className="badge badge-accent">{game.category}</span>
        </div>
        <a href={game.url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost open-btn">
          Open in new tab ↗
        </a>
      </div>

      <div className="player-frame-wrap">
        <iframe
          src={game.url}
          title={game.title}
          className="player-frame"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
        />
      </div>

      <p className="player-note">
        If the game doesn't load in the frame, click "Open in new tab" above.
      </p>
    </div>
  )
}
