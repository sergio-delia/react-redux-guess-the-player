# Guess The Player

Progetto disponibile su guess.wayoutproduction.com

Un piccolo gioco per imparare **React** e **Redux** (con Redux Toolkit) facendo pratica su un caso reale: indovinare un calciatore a partire da una lista caricata via fetch da un Google Sheet pubblico.

## Come si gioca

1. All'avvio l'app scarica la lista dei calciatori dal foglio Google (colonne `Ruolo`, `Squadra`, `Nome`, `Quot`) e ne sceglie uno a caso come calciatore misterioso (solo tra quelli con quotazione ≥ 5).
2. Scrivi un nome nel campo di testo: mentre digiti compaiono i suggerimenti con i nomi che corrispondono.
3. Clicca un suggerimento per inviare il tentativo. Per ogni tentativo l'app mostra:
   - se il **ruolo** indovinato coincide (chip verde) o no (chip rosso)
   - se la **squadra** indovinata coincide (chip verde) o no (chip rosso)
   - se la **quotazione** del calciatore misterioso è più alta (▲), più bassa (▼) o uguale (=) rispetto a quella del calciatore tentato
4. Continua a tentare finché non indovini il nome esatto: a quel punto parte l'animazione di vittoria con i coriandoli.
5. "Nuova partita" sceglie un nuovo calciatore misterioso e azzera i tentativi.

## Avviare il progetto

```bash
npm install
npm run dev
```

Apri l'indirizzo mostrato in console (di norma `http://localhost:5173`).

## Struttura del progetto

```
src/
  main.jsx                     punto d'ingresso, monta <App /> dentro <Provider store={store}>
  App.jsx                      orchestrazione: avvia il fetch, sceglie il calciatore, mostra vittoria/nuova partita
  index.css                    stile dell'app (glassmorphism, animazioni, responsive)
  components/
    GuessInput.jsx              campo di testo + suggerimenti con autocompletamento
    GuessesList.jsx             elenco dei tentativi già fatti, con i chip colorati
    ParticleBackground.jsx      sfondo animato a particelle (canvas)
    ConfettiBurst.jsx           coriandoli mostrati alla vittoria (canvas)
  store/
    store.js                    lo store Redux, unisce i due slice
    playersSlice.js             stato "players": fetch e parsing dei calciatori dal Google Sheet
    gameSlice.js                stato "game": calciatore misterioso, testo digitato, tentativi, vittoria
```

## Redux: come è organizzato lo stato

Il gioco usa **Redux Toolkit** (`@reduxjs/toolkit`), il modo moderno di scrivere Redux: molto meno codice ripetitivo rispetto al Redux "classico", stessi concetti di fondo (store, action, reducer).

### Lo store (`store/store.js`)

```js
export const store = configureStore({
  reducer: {
    players: playersReducer,
    game: gameReducer,
  },
});
```

`configureStore` crea un unico store globale combinando più "slice" (fette di stato indipendenti). Ogni slice gestisce una parte dello stato e viene esposto sotto la sua chiave (`state.players`, `state.game`).

`main.jsx` rende questo store disponibile a tutta l'app avvolgendola in `<Provider store={store}>`.

### `gameSlice.js` — un reducer "classico"

`createSlice` prende un nome, uno stato iniziale e un oggetto di funzioni `reducers`, e genera automaticamente le _action creator_ corrispondenti:

```js
const gameSlice = createSlice({
  name: 'game',
  initialState: { target: null, guessText: '', guesses: [], won: false },
  reducers: {
    startNewGame: (state, action) => { ... },
    setGuessText: (state, action) => { ... },
    addGuess: (state, action) => { ... },
  },
})

export const { startNewGame, setGuessText, addGuess } = gameSlice.actions
```

Da questo, `dispatch(setGuessText('Miran'))` invia un'azione `{ type: 'game/setGuessText', payload: 'Miran' }` che Redux passa al reducer, il quale aggiorna lo stato.

Da notare: dentro un reducer di Redux Toolkit puoi scrivere `state.guesses.unshift(guess)` come se stessi mutando l'array direttamente. Sotto il cofano RTK usa la libreria **Immer**, che intercetta queste "mutazioni" e produce comunque un nuovo stato immutabile — è una delle grandi comodità rispetto al Redux puro, dove servirebbe scrivere manualmente `{ ...state, guesses: [guess, ...state.guesses] }`.

### `playersSlice.js` — gestire dati asincroni con `createAsyncThunk`

Il fetch dei calciatori è un'operazione asincrona (una chiamata di rete che può riuscire, fallire, o essere in corso). Redux, da solo, gestisce solo azioni sincrone: `createAsyncThunk` è lo strumento di Redux Toolkit per collegare codice asincrono al ciclo azione → reducer → stato.

```js
export const fetchPlayers = createAsyncThunk("players/fetch", async () => {
  const response = await fetch(CSV_URL);
  if (!response.ok)
    throw new Error("Impossibile scaricare i dati dei calciatori");
  const text = await response.text();
  return rowsToPlayers(parseCSV(text));
});
```

`createAsyncThunk` prende:

- una **stringa identificativa** dell'azione (`'players/fetch'`), usata come prefisso per le azioni generate
- una **funzione asincrona** (il "payload creator") che fa il lavoro vero e proprio — qui: scaricare il CSV e trasformarlo in un array di oggetti calciatore

e restituisce un **thunk**: non un'azione, ma una funzione che, quando viene passata a `dispatch(fetchPlayers())`, esegue la funzione asincrona e si occupa da sola di inviare in sequenza fino a tre azioni:

| Momento                            | Azione inviata automaticamente | Quando                                                                         |
| ---------------------------------- | ------------------------------ | ------------------------------------------------------------------------------ |
| Subito, prima di eseguire il fetch | `players/fetch/pending`        | la richiesta è partita                                                         |
| Se la funzione ha successo         | `players/fetch/fulfilled`      | con `action.payload` = valore ritornato dalla funzione (l'array di calciatori) |
| Se la funzione lancia un errore    | `players/fetch/rejected`       | con `action.error` = l'errore catturato                                        |

Queste tre azioni si intercettano nello slice con `extraReducers` (si chiamano "extra" perché non sono definite tramite `reducers`, ma reagiscono ad azioni generate altrove — in questo caso dal thunk):

```js
extraReducers: (builder) => {
  builder
    .addCase(fetchPlayers.pending, (state) => {
      state.status = "loading";
      state.error = null;
    })
    .addCase(fetchPlayers.fulfilled, (state, action) => {
      state.status = "succeeded";
      state.list = action.payload;
    })
    .addCase(fetchPlayers.rejected, (state, action) => {
      state.status = "failed";
      state.error = action.error.message;
    });
};
```

Questo pattern (`status`: `'idle' | 'loading' | 'succeeded' | 'failed'`, più `error`) è lo standard consigliato da Redux Toolkit per rappresentare lo stato di una richiesta di rete: `App.jsx` legge `state.players.status` per decidere cosa mostrare (spinner di caricamento, messaggio d'errore, oppure il gioco vero e proprio).

### Collegare Redux ai componenti React

Nei componenti si usano due hook di `react-redux`:

- **`useSelector(state => ...)`** per _leggere_ un pezzo di stato dallo store e ri-renderizzare il componente quando quel pezzo cambia. Esempi: `App.jsx` legge `state.players.status` e `state.game.target`; `GuessInput.jsx` legge `state.players.list` e `state.game.guessText`.
- **`useDispatch()`** per ottenere la funzione `dispatch` e _inviare_ un'azione (o un thunk). Esempi: `dispatch(fetchPlayers())` all'avvio, `dispatch(setGuessText(...))` a ogni carattere digitato, `dispatch(addGuess(player))` quando si sceglie un suggerimento.

Il flusso completo per un tentativo è quindi:

```
utente clicca un suggerimento
  → dispatch(addGuess(player))
  → il reducer di gameSlice calcola il confronto (ruolo/squadra/quotazione) e aggiorna lo stato
  → useSelector nei componenti rileva il nuovo stato
  → React ri-renderizza GuessesList con la nuova riga
```

## Tecnologie usate

- [React](https://react.dev/) — libreria per l'interfaccia
- [Redux Toolkit](https://redux-toolkit.js.org/) + [React Redux](https://react-redux.js.org/) — gestione dello stato globale
- [Motion](https://motion.dev/) — animazioni spring per suggerimenti, tentativi e banner di vittoria
- [Vite](https://vitejs.dev/) — build tool e server di sviluppo
