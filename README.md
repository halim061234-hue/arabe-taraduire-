# 🎬 محوّل الفيديو · Video URL Translator & Downloader

Site web **100% statique** (HTML / CSS / JS — pas de backend) qui :

- 📥 Génère des liens de **téléchargement** en plusieurs qualités pour **YouTube** et **TikTok**
- 📝 Récupère les **sous-titres** d'une vidéo YouTube et les **traduit** en :
  - 🇸🇦 العربية (Arabic)
  - 🇫🇷 Français
  - 🇬🇧 English
- 🌍 Interface multilingue (AR / FR / EN) avec support **RTL**

---

## 🚀 Utilisation

### Option 1 — Ouvrir directement
Ouvrez `index.html` dans n'importe quel navigateur moderne. C'est tout.

### Option 2 — Serveur local (recommandé pour éviter les soucis CORS)

```bash
# Avec Python 3
python3 -m http.server 8000

# Avec Node.js (npx)
npx serve .
```

Puis visitez : <http://localhost:8000>

### Option 3 — Hébergement gratuit
Déployez sur :
- **GitHub Pages** : poussez sur `main`, activez Pages dans Settings.
- **Netlify / Vercel** : glissez-déposez le dossier.
- **Cloudflare Pages** : connectez le repo.

Aucune variable d'environnement, aucun build n'est requis.

---

## 🧠 Comment ça fonctionne

| Fonctionnalité | Méthode |
|----------------|---------|
| Détection URL | Parsing `URL` natif du navigateur (YouTube / Shorts / youtu.be / TikTok) |
| Infos vidéo (titre, miniature) | API publique **oEmbed** de YouTube et TikTok (CORS activé) |
| Liens de téléchargement | Redirection vers des services publics (**y2mate**, **savefrom**, **ssstik**, **snaptik**…) avec URL pré-remplie |
| Sous-titres YouTube | API publique `youtube.com/api/timedtext` (avec proxy CORS de secours) |
| Traduction | API gratuite **MyMemory** (`api.mymemory.translated.net`) — 5 000 mots/jour/IP |

### Proxies CORS utilisés (fallback)
- `corsproxy.io`
- `api.allorigins.win`

---

## ⚠️ Limitations

1. **TikTok ne fournit pas** de sous-titres machine-readable de manière fiable depuis un navigateur — la transcription ne fonctionnera donc que pour YouTube.
2. **Les téléchargements** ne sont pas hébergés ici : on ouvre des services externes. Si l'un d'eux est en panne, essayez un autre bouton de qualité.
3. La **limite MyMemory** est de ~5 000 mots/jour. Pour un usage intensif, considérez une clé API gratuite (`?key=YOUR_KEY`) ou un service alternatif.
4. Les vidéos avec restrictions d'âge ou privées n'exposent ni sous-titres, ni miniatures publiques.

---

## ⚖️ Aspect légal

Ne téléchargez que :
- ✅ Vos propres vidéos
- ✅ Des vidéos sous licence Creative Commons
- ✅ Du contenu pour lequel vous avez l'autorisation explicite

Le téléchargement de contenu protégé par copyright peut violer les conditions d'utilisation de YouTube/TikTok et les lois locales.

---

## 📁 Structure

```
arabe-taraduire-/
├── index.html      # Page unique
├── style.css       # Thème, responsive, RTL/LTR
├── script.js       # Logique : détection URL, oEmbed, transcript, traduction
└── README.md
```

---

## 🛠️ Personnalisation

### Ajouter une langue de traduction
1. Dans `index.html`, ajoutez une `<option>` à `<select id="target-lang">`.
2. Ajoutez le code langue ISO 639-1 (par ex. `es` pour espagnol).

### Ajouter une langue d'interface
1. Dans `script.js`, ajoutez une entrée à l'objet `I18N` (copiez-collez `en` et traduisez).
2. Ajoutez un `<button class="lang-btn" data-ui-lang="XX">` dans `index.html`.

### Changer les services de téléchargement
Modifiez la fonction `buildDownloadOptions()` dans `script.js`.
