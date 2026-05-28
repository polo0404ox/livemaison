# LiveMaison - TikTok Live Spirituel

Application full-stack de live vertical "style TikTok" pour la voyance:

- UI immersive mobile dark/mystique
- onboarding obligatoire (prenom en session)
- chat live ultra-fluide via Socket.io
- moderation (admin/moderateur/ban)
- webhook PayPal pour declencher animation cadeau en temps reel
- live video natif navigateur (WebRTC), sans OBS

## 1) Stack

- Frontend: React + Vite + Tailwind + Lucide + canvas-confetti
- Backend: Node.js + Express + Socket.io
- Streaming: WebRTC P2P via navigateur (mode Omegle)

## 2) Arborescence

```txt
livemaison/
  backend/
    src/
      routes/webhooks.js
      socket/handlers.js
      store/liveState.js
      config.js
      server.js
    .env.example
    package.json
  frontend/
    src/
      components/
      services/socket.js
      App.jsx
      main.jsx
      styles.css
    .env.example
    package.json
```

## 3) Lancement local

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

### Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Le frontend tourne par defaut sur `http://localhost:5173` et le backend sur `http://localhost:4000`.

## 4) Roles et moderation

- `Maman Voyante` est definie admin au boot
- admin peut nommer moderateur via actions sur un message
- admin + moderateur peuvent bannir un utilisateur
- les messages bannis sont retires en temps reel pour tous

## 5) Webhook PayPal (pas a pas)

1. Creer une app PayPal Developer (Sandbox puis Live).
2. Dans PayPal, configurer un Webhook:
   - URL: `https://TON-DOMAINE/api/webhooks/paypal`
   - Event: `PAYMENT.CAPTURE.COMPLETED`
3. Stocker l'ID du webhook dans `backend/.env`:
   - `PAYPAL_WEBHOOK_ID=...`
4. (Recommande prod) Ajouter verification serveur-serveur de signature via API PayPal `verify-webhook-signature`.
5. Lorsqu'un evenement valide arrive, le backend emet `gift:trigger` a tous les clients.

### Test en local avec PayPal CLI (ou simulation)

- Exposer ton backend avec ngrok/cloudflared:
  - `ngrok http 4000`
- Declarer l'URL HTTPS obtenue comme webhook.
- Envoyer un evenement test depuis PayPal developer dashboard.

## 6) Streaming video sans OBS (style Omegle)

### Fonctionnement

- Ta mere (admin) ouvre la meme page live, autorise camera + micro, puis clique:
  - `Demarrer le live`
- Les visiteurs recoivent automatiquement le flux video dans leur navigateur.
- Aucun logiciel externe (OBS/RTMP) n'est necessaire.

### Important (capacite)

- Cette version est P2P (1 connexion par spectateur cote emettrice):
  - tres bien pour petit live (environ 5 a 20 viewers selon connexion)
  - pour monter en audience, passer sur SFU (LiveKit/mediasoup/100ms)

## 7) Passage production

- Mettre backend derriere HTTPS + reverse proxy (Nginx/Caddy)
- Configurer `CLIENT_ORIGIN` avec ton domaine frontend
- Activer sticky sessions si plusieurs instances Socket.io (ou Redis adapter)
- Activer verif signature PayPal stricte
- Ajouter persistance BDD (PostgreSQL) pour logs moderation, sanctions, historique dons
- Ajouter authentification admin forte (MFA) au lieu d'un nom statique

## 8) URL de consultation

Le bouton principal ouvre l'URL:

- `https://cabinetdivin`

Tu peux la surcharger via `PAYPAL_CONSULTATION_URL` dans `backend/.env`.
