# Assistant Candidatures PFE 2027

Petite application Next.js pour gérer ma recherche de stage PFE :
liste d'entreprises, emails de candidature préparés automatiquement, envoi avec CV, relances.

## Fonctionnalités
- **Entreprises** : ajouter, rechercher, filtrer, supprimer, import Excel/CSV (doublons ignorés)
- **Emails** : brouillon généré depuis un modèle → je relis → je coche « j'approuve » → envoi avec CV joint
- **Relances** : proposées automatiquement après X jours sans réponse
- **Tableau de bord** : statistiques par statut
- **Sécurité** : aucun envoi automatique, validation pour chaque email, max 10 emails / jour (vérifié côté serveur)

Les données sont sauvegardées dans le navigateur (localStorage). Pas de base de données à installer.

## Lancer le projet
1. Installer Node.js 20+
2. `npm install`
3. Copier `.env.example` en `.env.local` et le remplir (voir ci-dessous)
4. Mettre son CV dans `cv/CV.pdf`
5. `npm run dev` puis ouvrir http://localhost:3000

## Configurer Gmail (mot de passe d'application)
1. Activer la validation en 2 étapes sur son compte Google
2. Aller sur https://myaccount.google.com/apppasswords et créer un mot de passe d'application
3. Le coller dans `GMAIL_APP_PASSWORD` (sans espaces)

Sans cette configuration, le bouton « Ouvrir dans Gmail » fonctionne quand même (le CV est alors à joindre à la main).

## Import Excel
La 1ère feuille est lue. Colonnes reconnues : `Entreprise` (ou Société / Nom), `Email`, `Priorité` (A, B ou C).

## Structure
```
src/app/page.tsx              page principale + tableau de bord
src/app/api/send/route.ts     envoi des emails (Gmail) + limite par jour
src/components/               Entreprises, Emails, Relances, Paramètres
src/lib/types.ts              types, modèles d'email, fonctions utiles
src/lib/useLocalStorage.ts    sauvegarde dans le navigateur
```

## Limites (version étudiante)
- Les données restent dans le navigateur : utiliser toujours le même navigateur
- Pensé pour tourner en local (`npm run dev`), pas sur Vercel (le compteur d'envois est un fichier local)
