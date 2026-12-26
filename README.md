# 🧠 QuizForge AI — Générateur de Quiz Intelligent à partir de PDF

> Application web complète (Flask + LLM) qui transforme automatiquement tout document PDF en quiz interactif.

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

# Captures d'écran

## 1. Interface d'accueil

![Accueil](images/1.png)

## 2. Upload du PDF et  Configuration du quiz

![Upload](images/2.png)

## 3. Génération de la 1 ere  question

![question 1](images/3.png)

## 4. Génération de la 5eme question avec reponse 

![Question 5](images/4.png)

## 5. Résultat du quiz

![résultat](images/5.png)

## 6. réponses correctes de toutes les questions

![Question passée](images/6.png)

## 7. Résultats finaux et choisir ou bien recommencer ou bien uloader un nouveau pdf 

![Résultats](images/7.png)







## Fonctionnalités

- Importation de fichiers PDF
- Extraction automatique du texte
- Génération de quiz avec un modèle LLM (openai/gpt-oss-20b via Groq)
- Questions QCM, Vrai/Faux et ouvertes
- Correction automatique
- Calcul du score
- Possibilité de passer une question
- Recommencer une session ou charger un nouveau PDF



## Membres du projet :
- Ons Cherif
