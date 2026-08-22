import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'motion/react'

function quotArrow(hint) {
  if (hint === 'up') return '▲'
  if (hint === 'down') return '▼'
  return '='
}

export default function GuessesList() {
  const guesses = useSelector((state) => state.game.guesses)

  if (guesses.length === 0) return null

  return (
    <div className="guesses-list">
      <div className="guesses-header-row" aria-hidden="true">
        <span>Nome</span>
        <span>Ruolo</span>
        <span>Squadra</span>
        <span>Quot.</span>
      </div>

      <AnimatePresence initial={false}>
        {guesses.map((g) => (
          <motion.div
            key={g.nome}
            className={`guess-row${g.nomeMatch ? ' guess-row-correct' : ''}`}
            layout
            initial={{ opacity: 0, y: -18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', bounce: 0.25, duration: 0.4 }}
          >
            <span className="guess-cell guess-name">{g.nome}</span>
            <span
              className={`guess-cell guess-chip ${
                g.ruoloMatch ? 'chip-correct' : 'chip-wrong'
              }`}
            >
              {g.ruolo}
            </span>
            <span
              className={`guess-cell guess-chip ${
                g.squadraMatch ? 'chip-correct' : 'chip-wrong'
              }`}
            >
              {g.squadra}
            </span>
            <span
              className={`guess-cell guess-chip ${
                g.quotHint === 'equal' ? 'chip-correct' : 'chip-wrong'
              }`}
            >
              {g.quot} {quotArrow(g.quotHint)}
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
