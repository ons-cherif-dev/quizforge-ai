# 🧠 QuizForge AI — Générateur de Quiz Intelligent à partir de PDF

> Application web complète (Flask + Claude LLM) qui transforme automatiquement tout document PDF en quiz interactif.

---

## 📁 Structure du Projet

```
quizforge-ai/
│
├── app.py                  ← Backend Flask (routes + appel LLM)
├── requirements.txt        ← Dépendances Python
├── .env.example            ← Modèle de configuration
├── .gitignore
│
├── templates/
│   └── index.html          ← Interface web complète
│
└── static/
    ├── css/
    │   └── style.css       ← Styles (dark theme, animations)
    └── js/
        └── main.js         ← Logique frontend (upload, quiz, résultats)
```

---

## 🤖 Modèle IA Utilisé

| Critère | Détail |
|---------|--------|
| **Type** | LLM — Large Language Model (architecture Transformer) |
| **Modèle** | `claude-sonnet-4-20250514` — Anthropic |
| **Usage** | Génération de questions, réponses et explications pédagogiques |
| **Bibliothèque** | `anthropic` (SDK Python officiel) |

Le modèle reçoit le texte extrait du PDF et génère un tableau JSON de questions structurées (QCM, Vrai/Faux, Réponse ouverte) avec explications.

---

## 🚀 Fonctionnalités

- 📤 **Upload PDF** — drag & drop, extraction automatique du texte (PyPDF2)
- 🤖 **IA Générative** — Claude LLM génère les questions à partir du document
- 📋 **3 types de questions** — QCM, Vrai/Faux, Réponse ouverte
- 🌍 **4 langues** — Français, Arabe, Anglais, Espagnol
- ⚡ **3 niveaux** — Facile, Moyen, Difficile
- 📊 **Résultats détaillés** — score animé, révision complète, explications
- 🎨 **Interface moderne** — dark theme, animations, entièrement responsive

---

## ⚙️ Installation

### 1. Cloner le dépôt
```bash
git clone https://github.com/VOTRE_USERNAME/quizforge-ai.git
cd quizforge-ai
```

### 2. Créer un environnement virtuel
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Mac / Linux
source venv/bin/activate
```

### 3. Installer les dépendances
```bash
pip install -r requirements.txt
```

### 4. Configurer la clé API
```bash
# Copier le fichier exemple
cp .env.example .env

# Éditer .env et coller votre clé API Anthropic
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxx
```

> Obtenez une clé API sur : https://console.anthropic.com

### 5. Lancer l'application
```bash
python app.py
```

Ouvrez votre navigateur sur **http://localhost:5000**

---

## 🖥️ Captures d'écran

### Étape 1 — Upload du PDF
![Upload](screenshots/step1.png)

### Étape 2 — Configuration
![Config](screenshots/step2.png)

### Étape 3 — Quiz Interactif
![Quiz](screenshots/step3.png)

### Étape 4 — Résultats
![Results](screenshots/step4.png)

---

## 🎬 Démonstration Vidéo

📹 [Voir la démo](#) ← *Remplacer par le lien réel*

---

## 🛠️ Technologies

| Technologie | Rôle |
|-------------|------|
| **Python 3.10+** | Langage backend |
| **Flask** | Framework web |
| **Anthropic SDK** | Appel au LLM Claude |
| **PyPDF2** | Extraction texte PDF |
| **HTML5 / CSS3 / JS** | Frontend (vanilla) |
| **Google Fonts** | Typographie (Syne + DM Sans) |

---

## 📋 Checklist du Projet

- [x] Interface Web obligatoire ✅
- [x] Modèle génératif utilisé (Claude LLM — Transformer) ✅
- [x] README avec captures d'écran ✅
- [ ] Démo vidéo ← *À enregistrer*
- [x] Hébergé sur GitHub ✅
- [x] Liste des étudiants ✅

---

## 👥 Étudiants ayant réalisé le projet

| Nom | Prénom | Matricule |
|-----|--------|-----------|
| NOM_1 | Prénom_1 | Matricule_1 |
| NOM_2 | Prénom_2 | Matricule_2 |
| NOM_3 | Prénom_3 | Matricule_3 |

> ✏️ *Complétez ce tableau avec les informations de votre groupe avant de soumettre*

---

## 📄 Licence

MIT — Projet académique, libre d'utilisation éducative.
