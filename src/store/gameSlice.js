import { createSlice } from '@reduxjs/toolkit'

function buildGuess(target, guessed) {
  let quotHint = 'equal'
  if (guessed.quot < target.quot) quotHint = 'up' // il calciatore da indovinare vale di più
  if (guessed.quot > target.quot) quotHint = 'down' // il calciatore da indovinare vale di meno

  return {
    nome: guessed.nome,
    ruolo: guessed.ruolo,
    squadra: guessed.squadra,
    quot: guessed.quot,
    nomeMatch: guessed.nome === target.nome,
    ruoloMatch: guessed.ruolo === target.ruolo,
    squadraMatch: guessed.squadra === target.squadra,
    quotHint,
  }
}

const gameSlice = createSlice({
  name: 'game',
  initialState: {
    target: null,
    guessText: '',
    guesses: [],
    won: false,
  },
  reducers: {
    startNewGame: (state, action) => {
      state.target = action.payload
      state.guessText = ''
      state.guesses = []
      state.won = false
    },
    setGuessText: (state, action) => {
      state.guessText = action.payload
    },
    addGuess: (state, action) => {
      if (!state.target || state.won) return
      const guess = buildGuess(state.target, action.payload)
      state.guesses.unshift(guess)
      state.guessText = ''
      if (guess.nomeMatch) state.won = true
    },
  },
})

export const { startNewGame, setGuessText, addGuess } = gameSlice.actions
export default gameSlice.reducer
