# ALIGN

Specchio intelligente della coerenza quotidiana.

Non è un diario. Non è un chatbot. Non è un habit tracker.
È l’app che ogni sera ti dice se le tue azioni sono coerenti con la persona che vuoi diventare.

---

## Cosa fa

1. Durante il giorno scrivi **note brevi** (pensieri, eventi, azioni).
2. Ogni nota ha data, ora e ordine cronologico. Restano modificabili tutto il giorno.
3. La sera premi **Analizza la mia giornata**.
4. L’AI (via OpenRouter) confronta le note con `WHO_I_WANT_TO_BECOME.md`.
5. Ricevi un’analisi strutturata con Alignment Score, incoerenze, punto cieco, effetto composto e una sola priorità per domani.
6. Tutto resta nello **storico locale** (SQLite). Nessun account. Nessun cloud tuo.

---

## Stack

- **Expo / React Native** (Android)
- **SQLite** locale (`expo-sqlite`)
- **OpenRouter** per l’AI
- Config semplice in `config.ts`

---

## Uso consigliato (senza ricompilare ogni volta)

1. Installa l’APK sul telefono
2. Apri **Impostazioni** → inserisci la API Key OpenRouter
3. Apri **Identità** → importa il file `.md` oppure incolla il testo
4. Usa l’app: note durante il giorno, analisi la sera

Non serve toccare `config.ts` se configuri tutto in-app.

Ottieni una chiave su: https://openrouter.ai/keys

---

## Setup sviluppo (solo se vuoi ricompilare)

### 1. Dipendenze

```bash
npm install
```

### 2. (Opzionale) API Key in `config.ts`

Solo se vuoi hardcodarla nella build. Altrimenti lasciala e usa Impostazioni in-app.

### 3. (Opzionale) Template identità

`WHO_I_WANT_TO_BECOME.md` è il template iniziale. In-app puoi importare/sostituire il tuo file.

---

## Generare l’APK (installabile sul telefono)

Hai due strade. Entrambe producono un `.apk` da installare senza Play Store.

### Opzione A — Build locale (consigliata se hai Android SDK)

Requisiti:

- Node.js 20+
- JDK 17+
- Android SDK (`ANDROID_HOME`)

Poi:

```bash
# 1) Metti la API key in config.ts (opzionale se la metterai in-app)
# 2) Compila
npm install
npm run build:apk
```

Lo script esegue `expo prebuild` + Gradle release (solo `arm64-v8a`, ok per i telefoni moderni).

L’APK sarà qui:

```text
dist/ALIGN.apk
```

Trasferiscilo sul telefono (USB, Drive, Telegram a te stesso…) e installalo.
Su Android: abilita **Installa app sconosciute** per il file manager / browser usato.

> Verificato: la pipeline produce un APK Android firmato e installabile (~45 MB, arm64).

### Opzione B — EAS Build (cloud Expo, senza SDK locale)

```bash
npm install -g eas-cli
npx eas login
npx eas build:configure
npm run eas:apk
```

Scarica l’APK dal link EAS e installalo sul telefono.

---

## Sviluppo

```bash
npm start
```

Poi premi `a` per Android emulator/device, oppure usa Expo Go.

Controllo TypeScript:

```bash
npm run typecheck
```

---

## Struttura utile

| Percorso | Ruolo |
|---|---|
| `config.ts` | API Key e modello OpenRouter |
| `WHO_I_WANT_TO_BECOME.md` | Identità ideale (riferimento assoluto) |
| `src/prompts/coachPrompt.ts` | Prompt del coach razionale |
| `src/db/database.ts` | SQLite: note + analisi |
| `src/services/openrouter.ts` | Chiamata AI |
| `app/` | Schermate (Dashboard, Note, Analisi, Storico) |
| `scripts/build-apk.sh` | Script build APK locale |

---

## Flusso serale

1. Apri ALIGN
2. Controlla le note del giorno
3. Premi **Analizza la mia giornata**
4. Leggi lo score e le incoerenze
5. Prendi una sola priorità per domani

L’obiettivo non è sentirti meglio.
L’obiettivo è vedere se stai davvero costruendo la vita che dichiari di volere.
