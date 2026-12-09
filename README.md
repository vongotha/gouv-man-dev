# Gouvernement du Maniema — site officiel

Site vitrine statique du Gouvernement de la province du Maniema, construit avec **Astro**, **Tailwind CSS** et déployable sur **Cloudflare Workers** avec assets statiques. Une compatibilité Cloudflare Pages est conservée via le dossier `functions/`.

- Accueil éditorial avec carrousel « À la une », actualités défilantes, section Gouverneur et sections Communiqués / Actualités / Missions
- Navigation simplifiée (Accueil, Gouvernement, Publications) avec dropdowns compacts et tiroir mobile accessible
- Pages de détail pour les actualités, communiqués et responsables
- Espace Rapports avec pages dédiées, lecteur PDF, partage et téléchargement
- Contenu éditable sans code via **Pages CMS** (`.pages.yml`)
- Formulaire de contact fonctionnel via **Cloudflare Worker + Resend**
- Design institutionnel vert et blanc, responsive et accessible
- Logo officiel, favicons, manifeste et image de partage générés depuis `public/Logo.jpg`
- Polices **DM Sans** et **Lora** auto-hébergées
- Aucun framework client lourd, aucun serveur à maintenir

## Démarrage local

```bash
npm install
npm run dev
```

Le site est disponible sur `http://localhost:4321`.

Pour tester le site complet (assets + Worker + formulaire) :

```bash
cp .dev.vars.example .dev.vars
# renseigner RESEND_API_KEY, CONTACT_EMAIL et CONTACT_FROM
npm run preview
```

`npm run preview` construit le site puis lance `wrangler dev` sur `http://localhost:8787` avec le binding `ASSETS` et l'API `/api/contact`.

### Commandes

| Commande | Rôle |
|---|---|
| `npm run dev` | Serveur de développement Astro |
| `npm run build` | Génère le site dans `dist/` |
| `npm run preview` | Build + Worker Cloudflare en local (`wrangler dev`) |
| `npm run preview:pages` | Build + ancien mode Pages en local (`wrangler pages dev`) |
| `npm run check` | Vérification TypeScript / Astro |
| `npm run deploy` | Build + déploiement du Worker avec Wrangler |

## Architecture Worker

```toml
name = "gouv-man-dev"
main = "./src/worker.js"
compatibility_date = "2026-11-01"

[assets]
directory = "./dist"
binding = "ASSETS"
not_found_handling = "404-page"
run_worker_first = true
```

`src/worker.js` :

- redirige `www.gouv-mma.cd` en 301 vers `gouv-mma.cd` (une seule URL canonique) ;
- sert tous les fichiers statiques de `dist/` via `env.ASSETS.fetch(request)` ;
- délègue `/api/contact` à `functions/api/contact.js`, afin de garder une seule logique Resend ;
- laisse Cloudflare gérer les assets, `_headers`, `_redirects` et la page 404.

Le Worker est accessible par défaut sur `https://gouv-man-dev.<votre-sous-domaine>.workers.dev`, puis sur le domaine personnalisé configuré dans **Workers & Pages → votre Worker → Settings → Domains & Routes**. En production, le site répond sur `https://gouv-mma.cd` ; `https://www.gouv-mma.cd` redirige en 301 vers le domaine principal.

## Variables d'environnement

### En local

Dans `.dev.vars` (ignoré par Git) :

```txt
RESEND_API_KEY=re_...
CONTACT_EMAIL=contact@domaine.cd
CONTACT_FROM=Gouvernement du Maniema <contact@domaine.cd>
```

### En production

Avec Wrangler :

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put CONTACT_EMAIL
npx wrangler secret put CONTACT_FROM
# optionnel
npx wrangler secret put ALLOWED_ORIGINS
```

Ou dans le dashboard Cloudflare : **Workers & Pages → Worker → Settings → Variables and Secrets**.

| Variable | Requis | Exemple | Rôle |
|---|---|---|---|
| `RESEND_API_KEY` | Oui | `re_...` | Clé API Resend (secrète) |
| `CONTACT_EMAIL` | Oui | `contact@domaine.cd` | Destinataire(s), séparés par des virgules |
| `CONTACT_FROM` | Oui | `Gouvernement du Maniema <contact@domaine.cd>` | Expéditeur, sur un domaine vérifié dans Resend |
| `SITE_URL` | Oui au build | `https://gouv-mma.cd` | Canonical, sitemap, Open Graph |
| `ALLOWED_ORIGINS` | Non | `https://preview...workers.dev` | Origines autorisées pour les appels cross-origin |

`SITE_URL` est une variable de build Astro. Sa valeur par défaut est `https://gouv-mma.cd` ; elle peut être surchargée au moment du build (`SITE_URL=... npm run build`) ou dans l'environnement de build CI. **Toutes les URLs du sitemap doivent utiliser le même domaine que celui où le sitemap est servi**, sinon Google Search Console le rejette (« URL non autorisée »).

> `CONTACT_FROM` doit utiliser un domaine vérifié dans Resend. En mode test, `onboarding@resend.dev` ne peut envoyer qu'à l'adresse du compte Resend.

## Déploiement Cloudflare Worker

1. Se connecter à Cloudflare :

```bash
npx wrangler login
```

2. Configurer les secrets (voir ci-dessus).

3. Construire et déployer :

```bash
SITE_URL=https://gouv-mma.cd npm run deploy
```

`npm run deploy` exécute `npm run build` puis `wrangler deploy`. La variable `SITE_URL` est transmise au build ; sans elle, le domaine de production `https://gouv-mma.cd` est utilisé.

Ou séparément :

```bash
SITE_URL=https://gouv-mma.cd npm run build
npx wrangler deploy
```

4. Ajouter le domaine personnalisé dans le dashboard Worker.

5. Tester :

```bash
curl -I https://gouv-mma.cd/
curl -X POST https://gouv-mma.cd/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test","email":"test@example.com","message":"Message de test valide."}'
```

> `wrangler deploy` fonctionne maintenant car `wrangler.toml` contient `main = "./src/worker.js"` et le bloc `[assets]`. Il ne faut plus utiliser `wrangler pages deploy` comme commande principale.

## Alternative Cloudflare Pages

Le projet conserve `functions/api/contact.js` pour une utilisation Pages :

- créer un projet Pages connecté au dépôt ;
- build command : `npm run build` ;
- build output directory : `dist` ;
- root directory : `/` ou `app-web` ;
- Functions automatiques depuis `functions/`.

Pour Pages, utilisez l'intégration Git ou l'ancien mode local :

```bash
npm run preview:pages
```

La configuration `wrangler.toml` étant désormais orientée Worker, le déploiement Pages doit se faire via l'intégration Git Cloudflare ou un projet Pages séparé. Le Worker reste la cible principale de ce dépôt.

## Configuration Resend

1. Créer un compte sur [resend.com](https://resend.com).
2. Ajouter le domaine d'envoi et configurer les enregistrements DNS demandés (SPF/DKIM).
3. Créer une clé API dans **API Keys**.
4. Renseigner `RESEND_API_KEY`, `CONTACT_EMAIL` et `CONTACT_FROM`.
5. Tester le formulaire depuis le site déployé.

La logique contact appelle directement `https://api.resend.com/emails` avec `fetch`, sans SDK.

## Console d'administration (Pages CMS)

La console d'administration est **Pages CMS**, un CMS Git gratuit : le client modifie les textes, les images, les actualités et les communiqués dans une interface visuelle, et les changements sont commités sur GitHub.

Un guide pas à pas destiné au client est disponible dans [`GUIDE_ADMIN.md`](./GUIDE_ADMIN.md).

### Mise en place

1. Pousser le dépôt sur GitHub.
2. Aller sur [pagescms.org](https://pagescms.org), se connecter avec GitHub.
3. Installer l'application GitHub de Pages CMS sur le dépôt.
4. Ouvrir le dépôt dans Pages CMS : la configuration `.pages.yml` est lue automatiquement.
5. Le client peut modifier :
   - **Réglages du site** : nom, logo, email, téléphone, adresse, horaires, réseaux sociaux.
   - **Accueil** : page de bienvenue, bandeau principal (carrousel), actualités défilantes, section Gouverneur, sections Communiqués et Actualités, missions, bandeau de contact.
   - **Le Gouvernement** : mission, valeurs, institutions, autorités provinciales, biographies, mandats, discours officiel, territoires et arrêté de composition.
   - **Nos missions** : missions, domaines d'intervention.
   - **Page Actualités / Page Communiqués / Page Rapports** : titres, introductions et état vide des rapports.
   - **Contact** : formulaire, coordonnées, demandes officielles.
   - **Actualités** : collection d'articles avec titre, date, catégorie, image, galerie photos, contenu riche, mise à la une.
   - **Communiqués** : collection de communiqués avec titre, date, date officielle optionnelle, type, image, galerie photos, contenu.
   - **Rapports** : collection de documents PDF avec titre, date, catégorie, résumé et fichier.
6. Chaque sauvegarde crée un commit. Le déploiement du Worker doit être déclenché par votre CI ou par `npm run deploy`.

Les images uploadées sont enregistrées dans `public/images/` et utilisées avec le chemin `/images/...`. Les PDF des rapports sont enregistrés dans `public/rapports/` et utilisés avec le chemin `/rapports/...`.

> Le site est volontairement structuré en sections prédéfinies : le client peut modifier les contenus, les listes et les articles, mais ne peut pas casser la mise en page globale. Les articles utilisent l'éditeur rich-text de Pages CMS.

## Structure du projet

```txt
.
├── .pages.yml                  # Configuration de la console Pages CMS
├── functions/api/contact.js    # Logique contact partagée (Worker + Pages)
├── public/
│   ├── _headers                # Sécurité et cache
│   ├── _redirects              # Redirections des anciennes routes
│   ├── Logo.jpg                # Logo officiel (navbar, favicons, partage)
│   ├── favicon.ico
│   ├── favicon-32.png
│   ├── favicon-192.png
│   ├── favicon-512.png
│   ├── apple-touch-icon.png
│   ├── site.webmanifest
│   ├── images/                 # Illustrations, carte, visuels du CMS
│   └── rapports/               # PDF des rapports
├── src/
│   ├── components/             # Header, Footer, cartes, article, formulaire…
│   ├── content/
│   │   ├── actualites/         # Articles Markdown
│   │   ├── communiques/        # Communiqués Markdown
│   │   └── rapports/           # Rapports Markdown
│   ├── content.config.ts       # Schémas des collections
│   ├── data/                   # Contenus des pages éditables
│   ├── layouts/BaseLayout.astro
│   ├── lib/content.ts          # Schémas Zod et chargement des pages
│   ├── lib/image-meta.ts       # Dimensions des images pour Open Graph
│   ├── pages/                  # Routes du site (dont sitemap.xml et robots.txt)
│   ├── styles/global.css       # Design system Tailwind
│   └── worker.js               # Worker Cloudflare (assets + API)
├── astro.config.mjs
├── wrangler.toml
└── README.md
```

### Routes

```txt
/                         Accueil
/gouvernement/            Le Gouvernement
/gouvernement/[slug]/     Fiche d'un responsable
/missions/                Nos missions
/actualites/              Liste des actualités
/actualites/[slug]/       Détail d'une actualité
/communiques/             Liste des communiqués
/communiques/[slug]/      Détail d'un communiqué
/rapports/                Liste des rapports
/rapports/[slug]/         Détail et lecteur d'un rapport
/contact/                 Contact
```

Les anciennes routes `/services/` et `/a-propos/` redirigent vers `/missions/` et `/gouvernement/` via `_redirects`.

## Formulaire de contact

La logique `functions/api/contact.js` :

- accepte `POST` en JSON (le formulaire envoie du JSON) ;
- accepte aussi `application/x-www-form-urlencoded` et `multipart/form-data` pour les tests ;
- valide le nom, l'email et le message ;
- ignore silencieusement les soumissions avec honeypot ;
- limite la taille des requêtes ;
- échappe le HTML avant de construire l'email ;
- renvoie des erreurs JSON lisibles, utilisées par le formulaire pour afficher les messages.

Elle est appelée par :

- `src/worker.js` pour le déploiement Worker ;
- `functions/api/contact.js` pour un déploiement Pages.

Exemple de test local :

```bash
curl -X POST http://localhost:8787/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Test Citoyen","email":"test@example.com","message":"Ceci est un message de test."}'
```

## Autorités provinciales

La page d'accueil commence par une **page de bienvenue** plein écran utilisant `public/images/banner.jpg` en arrière-plan, avec un bouton qui mène directement au carrousel d'actualités. Le carrousel qui suit est sur fond blanc, sans bannière en arrière-plan.

La page `/gouvernement/` contient une section **La composition du Gouvernement** (`#autorites`) qui présente :

- le Gouverneur de la province du Maniema ;
- le Vice-Gouverneur de la province du Maniema ;
- les dix ministres provinciaux ;
- la Secrétaire exécutive provinciale ;
- le Directeur de cabinet du Gouverneur.

Le Gouvernement compte **douze membres** (le Gouverneur, le Vice-Gouverneur et dix ministres). Le Secrétariat exécutif et le Cabinet accompagnent l'exécutif mais ne sont pas comptés parmi ces douze membres. L'ordre de préséance est défini par le champ `precedence` de chaque fiche et repris dans l'arrêté de composition publié dans les communiqués.

Chaque fiche comprend une fonction, un nom, une courte présentation, une biographie, un mandat, un portrait, des missions et attributions, et éventuellement des heures de service, un email et un téléphone. La liste est éditable dans Pages CMS et peut être étendue pour ajouter d'autres ministres ou membres du Cabinet.

Le Gouverneur dispose en plus d'une section **Discours officiel** sur sa fiche et d'une section dédiée sur l'accueil, avec sa photo et son discours. Le texte se modifie dans Pages CMS. Les périodes de mandat utilisent « Mandat en cours » tant que les dates exactes ne sont pas fournies.

L'identifiant (`id`) de chaque fiche sert à la fois d'ancre sur la page et d'adresse de sa page dédiée : `/gouvernement/gouverneur/`, `/gouvernement/vice-gouverneur/`, `/gouvernement/ali-kyamasa-willy/`, `/gouvernement/lawamo-selemani-taylor/`, `/gouvernement/damien-bin-djuma/`, `/gouvernement/asani-mateso-kabalex/`, `/gouvernement/marungu-useni-kadjol/`, `/gouvernement/kingombe-tchomba-alexis/`, `/gouvernement/oleko-lungundu-selemani/`, `/gouvernement/kimbayu-mulangwa-mandiandi-james/`, `/gouvernement/mutoro-tambwe-josue/`, `/gouvernement/asani-somwe-bin-chom/`, `/gouvernement/secretaire-executive-provinciale/` et `/gouvernement/cabinet/`. Les cartes de la page `/gouvernement/` pointent vers ces pages ; le menu renvoie vers les sections principales. L'ancienne adresse `/gouvernement/ministre/` redirige vers la fiche du Professeur Ali Kyamasa Willy.

Les portraits officiels sont disponibles dans `public/images/gouvernement/`. La Secrétaire exécutive provinciale dispose de ses coordonnées (email et téléphone) sur sa fiche. Le Directeur de cabinet dispose également de son portrait officiel.

## Identité visuelle et carte

Le logo officiel est `public/Logo.jpg`. Il alimente la navbar (`Brand.astro`), les métadonnées et favicons (`BaseLayout.astro`, `Seo.astro`, `site.webmanifest`) ainsi que l'image de partage par défaut (`public/images/og-default.png`, 1200 × 630). Pour changer le logo, remplacer le fichier puis régénérer les favicons et l'image de partage par défaut.

La carte `src/assets/maniema-carte.svg`, inlinée par `src/components/ManiemaMap.astro` dans la section `#territoires` de la page Gouvernement, représente les sept territoires et le chef-lieu Kindu. Les territoires sont survolables et sélectionnables au clic ou au clavier ; Kindu reste le repère du chef-lieu. La carte est générée à partir des limites administratives de geoBoundaries (licence CC BY 4.0) ; le crédit affiché sous la carte doit être conservé.

## Rapports

La page `/rapports/` liste les rapports officiels publiés par le Gouvernorat. Chaque rapport dispose d'une page dédiée `/rapports/[slug]/` avec :

- un lecteur PDF intégré ;
- un bouton de téléchargement ;
- un bouton de partage (Web Share API, puis copie du lien en secours) ;
- un lien direct pour ouvrir le PDF dans un nouvel onglet.

Les rapports sont des fichiers Markdown dans `src/content/rapports/` et les PDF dans `public/rapports/`. Le champ `file` doit pointer vers `/rapports/nom-du-fichier.pdf`. La taille du fichier est calculée automatiquement au build lorsqu'il est présent.

Tant qu'aucun rapport n'est publié, la page affiche un état vide explicite. Aucun faux document de démonstration n'est inclus.

## Recherche et filtres

La page **Actualités** propose :

- un filtre par catégorie ;
- une recherche plein texte côté client ;
- la prise en charge du paramètre `?q=...` utilisé par la recherche du header.

Tout fonctionne sans backend et sans JavaScript lourd. Les articles restent visibles sans JS (les filtres sont une amélioration progressive).

## SEO, sitemap et partage des liens

Le référencement et les aperçus de partage sont générés au build :

- **Canonical** et URL absolues basées sur `SITE_URL` (par défaut `https://gouv-mma.cd`).
- **Open Graph** et **Twitter Card** sur chaque page, avec titre, description, image et texte alternatif.
- **Image de partage des articles** : le champ `image` de l'article ou du communiqué sert d'aperçu (`og:image`). Les images JPG/PNG sont préférées ; un SVG est automatiquement remplacé par `public/images/og-default.png`, car les plateformes sociales n'affichent pas les SVG.
- **Dimensions** : `src/lib/image-meta.ts` lit la taille des images locales et ajoute `og:image:width` / `og:image:height` (utile pour WhatsApp, Facebook, LinkedIn et X).
- **Données structurées** : `GovernmentOrganization`, `WebSite` (avec recherche interne), `NewsArticle` pour les publications et `BreadcrumbList` sur les pages de détail.
- **Sitemap** : `/sitemap.xml` est généré par `src/pages/sitemap.xml.ts` avec les dates `lastmod` et les images des actualités/communiqués.
- **robots.txt** : `src/pages/robots.txt.ts` autorise l'indexation, bloque `/api/` et référence `/sitemap.xml`.

Pour tester un aperçu après déploiement : Facebook Sharing Debugger, LinkedIn Post Inspector, X Card Validator, ou envoyer le lien dans WhatsApp. Si l'aperçu ne se met pas à jour, forcer un nouveau scrape de l'URL.

> Le site public est servi sur `https://gouv-mma.cd`. Les anciens domaines `pages.dev` restent marqués `noindex` dans `public/_headers`. Après un changement de domaine, reconstruire avec `SITE_URL` puis resoumettre `https://gouv-mma.cd/sitemap.xml` dans Google Search Console.

## Newsletter

La maquette initiale utilisait un formulaire de newsletter stocké en `localStorage`. Il a été remplacé par un **bandeau de contact** qui renvoie vers la page Contact, afin de ne pas afficher un faux abonnement. Pour une vraie newsletter, il faudra intégrer un outil dédié (Brevo, Mailchimp, etc.) ou un endpoint spécifique.

## Sécurité et bonnes pratiques

- Ne jamais committer `.dev.vars` ni `.env`.
- Les secrets sont stockés dans Cloudflare, pas dans le code.
- `_headers` ajoute les en-têtes de sécurité et les règles de cache pour les assets statiques.
- Les réponses du Worker (`/api/contact`) ajoutent leurs propres en-têtes, car `_headers` ne s'applique pas aux réponses générées par le Worker.
- Pour limiter le spam en production, ajouter une règle de rate limiting Cloudflare sur `POST /api/contact` (par exemple 5 requêtes/minute/IP).
- Aucun message n'est stocké en base : la logique contact envoie uniquement un email via Resend.

## À personnaliser avant mise en ligne

Les contenus de démonstration sont fonctionnels, mais ces valeurs doivent être remplacées par les informations officielles :

- nom exact de l'institution et mentions officielles ;
- coordonnées du Cabinet du Gouverneur (email, téléphone, adresse, horaires) à vérifier avant publication ;
- logo officiel (via Pages CMS ou `public/Logo.jpg`) ;
- textes, actualités, communiqués, rapports, chiffres et discours officiels ;
- photos officielles, notamment les portraits des autorités ;
- dates exactes des mandats et validation du discours officiel du Gouverneur ;
- PDF et métadonnées des rapports officiels.
- domaine `SITE_URL` et domaine d'envoi Resend.

## Dépannage

| Problème | Cause probable | Solution |
|---|---|---|
| `wrangler deploy` demande un `main` | Ancienne configuration Pages | Vérifier que `wrangler.toml` contient `main` et `[assets]` |
| `404` sur `/api/contact` | Worker non déployé ou route non prise | Vérifier `run_worker_first` et redéployer |
| `500` à l'envoi | Variables Resend manquantes | Vérifier les secrets Worker |
| Resend refuse l'email | Domaine non vérifié | Vérifier le domaine et l'expéditeur dans Resend |
| Formulaire bloqué en local | `wrangler dev` non lancé | Utiliser `npm run preview` |
| Erreur CORS | Origine non autorisée | Ajouter l'URL exacte dans `ALLOWED_ORIGINS` |
| Une actualité n'apparaît pas | Collection non reconstruite / date future | Vérifier le contenu et relancer le build |
| Le client ne voit pas ses changements | Commit non poussé / build en cours | Vérifier GitHub et le déploiement Cloudflare |

## Crédits

Site institutionnel du Gouvernement de la province du Maniema. Les illustrations SVG fournies sont des visuels de démonstration, remplaçables par des photographies officielles.
