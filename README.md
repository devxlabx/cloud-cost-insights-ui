# Cloud Cost Insights UI

Interface React / Next.js permettant d'explorer, comparer et visualiser des coûts cloud à partir d'APIs publiques et de données simulées.

## Présentation

Ce projet propose un tableau de bord FinOps pour comprendre les tendances de coûts cloud, comparer les fournisseurs (AWS, Azure, GCP) et visualiser des métriques clés. L'application est volontairement frontend-only : pas de backend custom, pas de base de données locale.

### Pourquoi ce projet ?

- Démontrer une architecture frontend moderne et maintenable
- Intégrer plusieurs APIs publiques avec gestion propre des erreurs et fallbacks
- Proposer une expérience utilisateur soignée, accessible et performante
- Illustrer les bonnes pratiques React/Next.js/TypeScript

## Stack technique

- **React 19** + **Next.js 15** (App Router)
- **TypeScript** strict
- **TanStack Query** pour le data fetching client
- **Zod** pour la validation runtime
- **React Hook Form** pour les formulaires
- **Tailwind CSS** + **shadcn/ui**
- **Recharts** pour les graphiques
- **Zustand** pour le state management local
- **Vitest** + **Testing Library** + **Playwright**
- **Docker** + **Docker Compose**

## Architecture

```
src/
├── app/                    # Routes Next.js App Router
│   ├── dashboard/
│   ├── compare/
│   ├── regions/
│   ├── currency/
│   ├── insights/
│   └── methodology/
├── components/
│   ├── ui/                 # Composants UI génériques (shadcn)
│   ├── charts/             # Composants graphiques
│   ├── layout/             # Header, Sidebar, Navigation
│   └── feedback/           # Loading, Error, Empty states
├── features/               # Logique métier par domaine
│   ├── dashboard/
│   ├── comparison/
│   ├── regions/
│   ├── currency/
│   ├── insights/
│   └── saved-scenarios/
├── lib/
│   ├── api/                # Clients API et adapters
│   ├── config/             # Configuration et constantes
│   ├── errors/             # Gestion d'erreurs
│   ├── formatting/         # Formatage (dates, montants)
│   └── validation/         # Schémas Zod
├── domain/
│   ├── models/             # Types et interfaces métier
│   └── services/           # Logique métier pure
├── data/
│   └── fallback/           # Données JSON locales
└── tests/
```

## Fonctionnalités

### Dashboard global
- Coût estimé total avec variation mensuelle
- Top providers, régions et services
- Répartition par catégorie
- Indicateurs visuels et graphiques

### Comparateur cloud
- Comparaison AWS / Azure / GCP
- Scénarios : compute, storage, database, network
- Formulaire avec validation
- Graphique de comparaison et estimation

### Régions cloud
- Liste des régions avec informations enrichies
- Données pays via REST Countries API
- Score de disponibilité simulé

### Analyse devise
- Conversion EUR / USD / GBP
- Taux de change via API ExchangeRate
- Affichage multi-devises

### Centre d'insights
- Services les plus coûteux
- Recommandations FinOps
- Risques de dérive identifiés
- Opportunités d'optimisation

### Scénarios sauvegardés
- Sauvegarde locale (localStorage)
- Liste et suppression des scénarios
- Pas de backend requis

### Page méthodologie
- Sources de données
- Limites des estimations
- Hypothèses de calcul

## APIs publiques utilisées

| API | Usage | Fallback |
|-----|-------|----------|
| REST Countries | Enrichissement régions/pays | `data/fallback/countries.json` |
| ExchangeRate.host | Taux de change | `data/fallback/exchange-rates.json` |

## Gestion des fallbacks

Si `NEXT_PUBLIC_ENABLE_REMOTE_APIS=false` ou si une API échoue :
- Un message discret informe l'utilisateur
- Les données locales prennent le relais
- L'application reste pleinement fonctionnelle

## Limites des données

**Les coûts affichés sont des estimations à but illustratif.**

- Les prix ne sont pas les tarifs officiels des fournisseurs
- Les données simulées visent la cohérence, pas l'exactitude
- Les taux de change peuvent être décalés si le fallback est utilisé
- Ce projet n'est pas un outil de facturation

## Lancement

### Avec Docker Compose

```bash
cd cloud-cost-insights-ui
docker compose up --build
```

### En développement local

```bash
npm install
npm run dev
```

### Variables d'environnement

Copier `.env.example` vers `.env.local` :

```
NEXT_PUBLIC_APP_NAME=Cloud Cost Insights
NEXT_PUBLIC_DEFAULT_CURRENCY=EUR
NEXT_PUBLIC_ENABLE_REMOTE_APIS=true
NEXT_PUBLIC_EXCHANGE_RATE_API_URL=https://api.exchangerate.host
NEXT_PUBLIC_REST_COUNTRIES_API_URL=https://restcountries.com/v3.1
```

## Tests

```bash
# Tests unitaires
npm run test

# Tests avec couverture
npm run test:coverage

# Tests end-to-end
npm run test:e2e
```

## URLs

| Service | URL |
|---------|-----|
| Application | http://localhost:3000 |
| Dashboard | http://localhost:3000/dashboard |
| Comparateur | http://localhost:3000/compare |

## Auteur

**Yassim BEN HADDOU**
