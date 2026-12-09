# Guide d'utilisation de la console d'administration

Ce site utilise **Pages CMS** comme console d'administration. Vous modifiez les textes, les images, les actualités, les communiqués et les rapports dans une interface simple ; les changements sont enregistrés dans le dépôt GitHub. Le déploiement du Worker Cloudflare est ensuite déclenché par l'équipe technique (intégration continue ou commande `npm run deploy`).

## 1. Se connecter

1. Ouvrir [pagescms.org](https://pagescms.org).
2. Cliquer sur **Sign in with GitHub**.
3. Accepter l'invitation envoyée par l'équipe technique, si nécessaire.
4. Sélectionner le dépôt du site, puis la branche `main`.

L'écran d'accueil de Pages CMS affiche :

- **Réglages du site** : nom, logo, email, téléphone, adresse, horaires, réseaux sociaux.
- **Accueil** : page de bienvenue, bandeau principal (carrousel « À la une »), bandeau d'actualités défilantes, section Gouverneur, sections Communiqués et Actualités, missions, bandeau de contact.
- **Le Gouvernement** : mission, valeurs, institutions, autorités provinciales, biographies, mandats, citation, territoires.
- **Nos missions** : missions et domaines d'intervention.
- **Page Actualités**, **Page Communiqués** et **Page Rapports** : titres, introductions et état vide des rapports.
- **Contact** : formulaire, coordonnées, demandes officielles.
- **Actualités** : liste des articles.
- **Communiqués** : liste des communiqués.
- **Rapports** : liste des documents PDF.

## 2. Modifier une page

1. Ouvrir la rubrique souhaitée.
2. Modifier les champs.
3. Cliquer sur **Save** / **Enregistrer**.
4. Attendre que l'équipe technique déploie la nouvelle version du Worker.
5. Recharger la page du site pour vérifier.

Les textes sont saisis en **paragraphes simples** sur les pages. Les articles et communiqués disposent d'un éditeur **rich-text** pour les titres, listes, liens et citations.

## 3. Ajouter une actualité

1. Ouvrir **Actualités** dans le menu de gauche.
2. Cliquer sur **Add** / **Ajouter**.
3. Renseigner :
   - **Titre** ;
   - **Date** ;
   - **Catégorie** : Vie institutionnelle, Sur le terrain, Sensibilisation ou Coopération ;
   - **Chapô / description** : résumé affiché sur les cartes ;
   - **Image** et **texte alternatif** ;
   - **Temps de lecture** ;
   - **Mettre à la une** : place l'article en première position du carrousel de l'accueil ;
   - **Galerie photos** (optionnelle) : images supplémentaires affichées sous le contenu ;
   - **Contenu de l'article** dans l'éditeur.
4. Enregistrer.

Le nom du fichier est généré automatiquement à partir du titre. L'article apparaît sur `/actualites/` et dans le carrousel de l'accueil : les 3 actualités les plus récentes sont affichées, avec l'article à la une en premier.

L'image choisie sert aussi d'aperçu lorsque le lien de l'article est partagé sur WhatsApp, Facebook, LinkedIn ou X. Utiliser de préférence une photo **JPG ou PNG** : les SVG ne s'affichent pas dans les aperçus des réseaux sociaux.

## 4. Ajouter un communiqué

1. Ouvrir **Communiqués**.
2. Cliquer sur **Add**.
3. Renseigner le titre, la date, le type (**Communiqué**, **Déclaration**, **Avis** ou **Arrêté**), le résumé, l'image, le texte alternatif, la galerie photos optionnelle et le contenu.
4. Renseigner la **Date officielle du document** si elle est connue. Ce champ est optionnel : le laisser vide pour un acte dont la date officielle n'est pas encore disponible.
5. Enregistrer.

Le communiqué apparaît sur `/communiques/` et dans la section « Communiqués » de l'accueil. L'arrêté de composition du Gouvernement y est publié et reprend l'ordre de préséance avec les liens vers les fiches des membres.

## 5. Modifier une autorité provinciale

1. Ouvrir **Le Gouvernement**.
2. Descendre jusqu'à la section **Les autorités provinciales**.
3. Pour chaque fiche, modifier :
   - l'**identifiant** (il sert d'ancre et d'adresse de la page dédiée : `/gouvernement/gouverneur/`, `/gouvernement/vice-gouverneur/`, `/gouvernement/ali-kyamasa-willy/`, `/gouvernement/lawamo-selemani-taylor/`, `/gouvernement/damien-bin-djuma/`, `/gouvernement/asani-mateso-kabalex/`, `/gouvernement/marungu-useni-kadjol/`, `/gouvernement/kingombe-tchomba-alexis/`, `/gouvernement/oleko-lungundu-selemani/`, `/gouvernement/kimbayu-mulangwa-mandiandi-james/`, `/gouvernement/mutoro-tambwe-josue/`, `/gouvernement/asani-somwe-bin-chom/`, `/gouvernement/secretaire-executive-provinciale/`, `/gouvernement/cabinet/`) ;
   - l'**ordre de préséance** : 1 pour le Gouverneur, 2 pour le Vice-Gouverneur, 3 à 12 pour les ministres, 98 pour le Secrétariat exécutif, 99 pour le Cabinet ;
   - la **fonction** ;
   - le **nom complet** ;
   - la **présentation courte** ;
   - la **biographie** (un paragraphe par ligne) ;
   - le **mandat** : période et description ;
   - le **discours officiel** et son contexte pour le Gouverneur uniquement ;
   - les **missions et attributions** (une ligne par mission) ;
   - le **portrait** et son texte alternatif ;
   - les **heures de service** si nécessaire ;
   - l'**email** et le **téléphone** de contact si nécessaire.
4. Utiliser **Add** pour ajouter un autre ministre ou un membre du Cabinet.
5. Enregistrer.

Chaque fiche dispose d'une page dédiée générée automatiquement à partir de son identifiant. Les fiches existantes sont accessibles depuis les cartes de la page Gouvernement. Ne pas modifier l'identifiant d'une fiche existante sans prévenir l'équipe technique, car l'adresse de sa page change.

Le Gouvernement compte douze membres : le Gouverneur, le Vice-Gouverneur et dix ministres. Le Secrétariat exécutif et le Cabinet accompagnent l'exécutif sans être comptés dans ces douze membres. Les portraits officiels sont disponibles dans `public/images/gouvernement/`, y compris ceux de la Secrétaire exécutive provinciale et du Directeur de cabinet. Les coordonnées de la Secrétaire exécutive (email et téléphone) sont affichées sur sa fiche et peuvent être modifiées dans Pages CMS.

Le discours officiel du Gouverneur est affiché sur sa fiche et sur l'accueil, sous sa photo. Il se modifie dans le champ **Discours officiel** de sa fiche. La page Contact affiche aussi le nom et la fonction du responsable de la fiche **Cabinet** : mettez-les à jour dans la section Gouvernement. Les périodes de mandat restent sur « Mandat en cours » jusqu'à réception des dates exactes.

## 6. Ajouter un rapport

1. Ouvrir **Rapports** dans le menu de gauche.
2. Cliquer sur **Add** / **Ajouter**.
3. Renseigner :
   - **Titre** ;
   - **Date** ;
   - **Catégorie** : Rapport annuel, Rapport sectoriel, Étude ou Autre ;
   - **Résumé** : texte affiché sur la carte et la page du rapport ;
   - **Fichier PDF** : téléverser le document officiel ;
   - **Nombre de pages** si connu.
4. Enregistrer.

Le rapport apparaît sur `/rapports/` et dispose d'une page dédiée. Les visiteurs peuvent consulter le PDF, le télécharger et partager le lien. La taille du fichier est calculée automatiquement.

Ne publier que des documents validés par le Gouvernorat. Tant qu'aucun rapport n'est ajouté, la page `/rapports/` affiche un message d'attente, sans faux document de démonstration.

## 7. Changer une image

1. Ouvrir le champ image concerné.
2. Cliquer sur le bouton d'upload / de sélection.
3. Choisir une image JPG, PNG, WebP, AVIF ou SVG.
4. Renseigner le **texte alternatif** : une courte description de l'image pour les personnes utilisant un lecteur d'écran.
5. Enregistrer.

Les images sont stockées dans `public/images/` et affichées avec le chemin `/images/...`. Pour de meilleurs résultats, utiliser des images de largeur comprise entre 1 200 et 2 000 pixels. Pour une actualité ou un communiqué, cette image est aussi utilisée dans l'aperçu de partage du lien : privilégier le **JPG** ou le **PNG**. Les PDF des rapports sont stockés dans `public/rapports/` via le champ **Fichier PDF** de la collection Rapports.

## 8. Ajouter ou retirer un élément

Les listes (missions, valeurs, institutions, territoires, réseaux sociaux…) disposent de boutons **Add** / **Remove**. L'ordre des éléments dans la liste correspond à l'ordre d'affichage sur le site.

## 9. Ce qu'il ne faut pas modifier

- Les fichiers de code (`src/`, `functions/`, `astro.config.mjs`).
- Le fichier `.pages.yml`.
- Les variables d'environnement Cloudflare.
- Le domaine d'envoi Resend.

En cas de doute, demander à l'équipe technique avant de modifier un réglage technique.

## 10. Vérifier après publication

- Le site s'ouvre correctement sur ordinateur et sur téléphone.
- Les images s'affichent.
- Les liens du menu fonctionnent.
- Les actualités, communiqués et rapports apparaissent dans les bonnes listes.
- Le PDF d'un rapport s'ouvre, se télécharge et son lien se partage correctement.
- L'aperçu d'un lien d'actualité partagé sur WhatsApp ou Facebook affiche bien la photo de l'article.
- Le formulaire de contact envoie bien un email.
- Les textes ne contiennent pas de faute visible.

## 11. En cas de problème

- **Le changement n'apparaît pas** : attendre la fin du déploiement Cloudflare, puis recharger avec `Ctrl + F5`.
- **Le site affiche une erreur après une modification** : un champ obligatoire est probablement vide ou un lien est invalide. Corriger le champ, ou revenir à la version précédente dans l'historique GitHub.
- **Un article n'apparaît pas à la une** : le carrousel affiche les 3 actualités les plus récentes. Vérifier la date de l'article et, pour le placer en premier, activer « Mettre à la une » sur un seul article.
- **Le PDF ne s'affiche pas** : vérifier que le fichier est bien un PDF valide et que son chemin commence par `/rapports/`. Utiliser le lien « Ouvrir dans un nouvel onglet » pour tester.
- **Le formulaire ne répond pas** : vérifier la configuration Resend avec l'équipe technique.
- **Besoin de revenir en arrière** : Cloudflare Workers conserve les versions précédentes ; un rollback est possible depuis le dashboard Cloudflare.

## 12. Contacts

Pour toute question sur la console ou le site, contacter l'équipe technique responsable du déploiement.
