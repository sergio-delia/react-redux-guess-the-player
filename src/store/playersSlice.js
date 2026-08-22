import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

// Google Sheet pubblico esportato come CSV tramite l'endpoint gviz
const SHEET_ID = '1UwfidBKGLPJBH4JPsOc7eMxyIZlrY85l_Dc2NR8zZSE'
const CSV_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&gid=0`

// Parser CSV semplice, gestisce anche i campi tra virgolette
function parseCSV(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false

  for (let i = 0; i < text.length; i++) {
    const char = text[i]

    if (inQuotes) {
      if (char === '"' && text[i + 1] === '"') {
        field += '"'
        i++
      } else if (char === '"') {
        inQuotes = false
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''))
}

function rowsToPlayers(rows) {
  const [header, ...dataRows] = rows
  const idx = {
    ruolo: header.indexOf('Ruolo'),
    squadra: header.indexOf('Squadra'),
    nome: header.indexOf('Nome'),
    quot: header.indexOf('Quot'),
  }

  return dataRows
    .map((r) => ({
      ruolo: r[idx.ruolo],
      squadra: r[idx.squadra],
      nome: r[idx.nome],
      quot: Number(r[idx.quot]) || 0,
    }))
    .filter((p) => p.nome)
}

export const fetchPlayers = createAsyncThunk('players/fetch', async () => {
  const response = await fetch(CSV_URL)
  if (!response.ok) {
    throw new Error('Impossibile scaricare i dati dei calciatori')
  }
  const text = await response.text()
  return rowsToPlayers(parseCSV(text))
})

const playersSlice = createSlice({
  name: 'players',
  initialState: {
    list: [],
    status: 'idle', // idle | loading | succeeded | failed
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPlayers.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchPlayers.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.list = action.payload
      })
      .addCase(fetchPlayers.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message
      })
  },
})

export default playersSlice.reducer
