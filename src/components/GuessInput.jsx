import { useSelector, useDispatch } from 'react-redux'
import { AnimatePresence, motion } from 'motion/react'
import { setGuessText, addGuess } from '../store/gameSlice'

export default function GuessInput() {
  const dispatch = useDispatch()
  const players = useSelector((state) => state.players.list)
  const guessText = useSelector((state) => state.game.guessText)
  const guessedNames = useSelector(
    (state) => new Set(state.game.guesses.map((g) => g.nome))
  )
  const won = useSelector((state) => state.game.won)

  const suggestions =
    guessText.trim().length === 0
      ? []
      : players
          .filter(
            (p) =>
              p.nome.toLowerCase().includes(guessText.toLowerCase()) &&
              !guessedNames.has(p.nome)
          )
          .slice(0, 8)

  function handleGuess(player) {
    dispatch(addGuess(player))
  }

  return (
    <div className="guess-input">
      <input
        type="text"
        placeholder="Scrivi il nome di un calciatore..."
        value={guessText}
        disabled={won}
        autoComplete="off"
        onChange={(e) => dispatch(setGuessText(e.target.value))}
      />
      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.ul
            className="suggestions"
            initial={{ opacity: 0, scaleY: 0.9, y: -6 }}
            animate={{ opacity: 1, scaleY: 1, y: 0 }}
            exit={{ opacity: 0, scaleY: 0.95, y: -4 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.25 }}
            style={{ transformOrigin: 'top' }}
          >
            {suggestions.map((p, i) => (
              <motion.li
                key={p.nome}
                onClick={() => handleGuess(p)}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.02, duration: 0.15 }}
                whileHover={{ x: 2 }}
              >
                <span>{p.nome}</span>
                <span className="suggestion-meta">
                  {p.ruolo} · {p.squadra}
                </span>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  )
}
