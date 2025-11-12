## SafeGuardian Agent Autonome

Panneau opérateur Next.js pour piloter l'IA SafeGuardian connectée à Base44. L'appli propose :

- supervision temps réel des tickets et services,
- résolution automatique par IA avec historique détaillé,
- exécution planifiée des workflows (mode continu),
- compatibilité Vercel (SSR + API routes).

## Prérequis

- Node.js 18+
- NPM 9+ (ou pnpm/yarn)
- (Optionnel) Jeton Base44 avec accès aux entités `Ticket`, `TicketEvent`, etc.

Copier `.env.example` → `.env.local` puis renseigner les variables :

- `BASE44_APP_ID` (défaut : `690e7bf293df47111a4c12be`)
- `BASE44_SERVER_URL` (défaut : `https://app.base44.com`)
- `BASE44_ACCESS_TOKEN` (optionnel, sinon mode démo mocké)
- `AUTOMATION_INTERVAL_MS` (optionnel, intervalle en ms pour l’auto-run client)

## Lancer en local

```bash
npm install
npm run dev
```

Rendez-vous sur http://localhost:3000 pour accéder au tableau de bord.

## Tests & build

```bash
npm run lint   # vérifie le lint
npm run build  # build production
npm start      # prévisualisation production
```

## Déploiement

1. Vérifier `npm run build`
2. Déployer sur Vercel (ex. `vercel deploy --prod --token $VERCEL_TOKEN`)
3. L’app repose uniquement sur des API routes Next.js, compatible hébergement serverless.

## Structure principale

- `src/app` : routes Next.js (UI + API)
- `src/components` : UI réutilisable (table tickets, panneau automation…)
- `src/lib` : connecteurs Base44, moteur IA, mock data, automation runner
- `src/app/api/*` : routes pour tickets et orchestrations IA

Sans jeton Base44, l’application utilise des données mockées pour démonstration mais conserve les mêmes flows (IA, historique, métriques).
