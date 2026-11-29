# INDI YOU

**Your Personal Companion. Your Everyday Support.**

A voice-first personal assistant prototype for senior citizens in India, available in English, Hindi and Konkani. Built for a hackathon: no paid APIs, no API keys, no backend. Everything runs in the browser.

## Features
- Registration (name, age, optional mobile, language) and family members (add / edit / delete)
- Demo login by name or mobile number, one-tap **demo login** with sample data, logout, profile editing
- English / Hindi / Konkani interface, switchable from any screen; editable Konkani phrase dictionary (Profile)
- Six modules: Voice assistant (dashboard mic), Talk to Indi You (chat), Medicine Reminders, Emergency Help (SOS), Daily Activities, Family Connection
- Voice input (Web Speech API) and spoken replies (Speech Synthesis), with text fallback
- `tel:` call links to open the phone dialler
- Data saved in `localStorage` and kept after refresh

## Run locally
```bash
npm install
npm run dev
```
Then open the URL it prints (default http://localhost:8080). Tests: `npm test`.

No environment variables are needed.

## Demo flow
1. Open the app → **Register** → fill name, age, language → add a family member → **Create my account**.
   Or tap **Try demo login** for "Shanti Naik" with sample medicines, activities and family.
2. On the home screen, tap the microphone and say "What is the time?" or "Call my daughter".
3. Switch language from the top bar; the whole interface changes.
4. Medicine Reminders → add a reminder → mark as taken.
5. Daily Activities → add, edit, complete.
6. Emergency Help → SOS → confirm → call buttons for emergency contacts.
7. Family Connection → call a family member.

Example commands: "What is the time?", "Remind me to take my medicine", "Remind me to take aspirin at 8 pm", "Call my son", "What appointments do I have today?", "I need help", "अभी कितने बजे हैं?", "मुझे मदद चाहिए", "म्हाका मदत जाय".

## Project structure
```
src/lib/i18n.ts          translation dictionary (add a language here)
src/lib/store.ts         localStorage data layer (users, family, medicines, activities)
src/lib/assistant.ts     offline voice-command matcher
src/lib/speech.ts        speech recognition / synthesis helpers
src/lib/schedule.ts      date & reminder logic
src/hooks/               voice input and assistant hooks
src/components/indi/     reusable UI pieces
src/routes/              pages (/, /register, /dashboard, /talk, /medicines, /emergency, /activities, /family, /profile)
```

## Prototype limitations
- **Login is demonstration-only**: data lives in this browser's storage, with no password or server. Not secure.
- **Voice**: speech recognition works best in Chrome/Edge (Android & desktop). Browsers do not offer Konkani recognition, so Konkani users are told it listens in Hindi, or can type. If no Konkani voice exists, a Hindi/Marathi voice reads aloud and the app says so.
- **Reminders** only appear while the app is open; they are not guaranteed when the browser is closed.
- **Emergency and family notifications are simulated**: no message is sent and emergency services are never contacted automatically. Calls go through the phone dialler only when the user taps.
- Konkani wording is simple and can be corrected in Profile → Edit Konkani phrases.
- No medical advice is given.
