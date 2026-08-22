import { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { AnimatePresence, motion } from 'motion/react'
import { fetchPlayers } from './store/playersSlice'
import { startNewGame } from './store/gameSlice'
import GuessInput from './components/GuessInput'
import GuessesList from './components/GuessesList'
import ParticleBackground from './components/ParticleBackground'
import ConfettiBurst from './components/ConfettiBurst'

function pickRandomPlayer(players) {
  const candidates = players.filter((p) => p.quot >= 5)
  return candidates[Math.floor(Math.random() * candidates.length)]
}

export default function App() {
  const dispatch = useDispatch()
  const status = useSelector((state) => state.players.status)
  const error = useSelector((state) => state.players.error)
  const players = useSelector((state) => state.players.list)
  const target = useSelector((state) => state.game.target)
  const guesses = useSelector((state) => state.game.guesses)
  const won = useSelector((state) => state.game.won)

  useEffect(() => {
    dispatch(fetchPlayers())
  }, [dispatch])

  useEffect(() => {
    if (status === 'succeeded' && players.length > 0 && !target) {
      dispatch(startNewGame(pickRandomPlayer(players)))
    }
  }, [status, players, target, dispatch])

  function handleNewGame() {
    dispatch(startNewGame(pickRandomPlayer(players)))
  }

  return (
    <div className="app-shell">
      <ParticleBackground />

      <main className="app">
        <motion.h1
          className="title"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', bounce: 0, duration: 0.5 }}
        >
          Guess The <span className="title-accent">Player</span>
        </motion.h1>
        <p className="subtitle">Indovina il calciatore misterioso</p>

        <div className="glass-panel">
          {status === 'loading' && (
            <div className="loading-row">
              <span className="spinner" />
              <span>Caricamento calciatori...</span>
            </div>
          )}

          {status === 'failed' && <p className="error">Errore: {error}</p>}

          {status === 'succeeded' && target && (
            <>
              <GuessInput />

              <AnimatePresence>
                {won && (
                  <motion.div
                    className="win-banner"
                    initial={{ opacity: 0, scale: 0.85, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }}
                  >
                    🎉 Hai indovinato! Era <strong>{target.nome}</strong> ({target.squadra})
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="tentativi">Tentativi: {guesses.length}</p>

              <GuessesList />

              <motion.button
                className="new-game-btn"
                onClick={handleNewGame}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', bounce: 0, duration: 0.2 }}
              >
                Nuova partita
              </motion.button>
            </>
          )}
        </div>
      </main>

      {won && <ConfettiBurst />}
    </div>
  )
}
