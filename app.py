from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import PyPDF2
import os
import json
import re
import requests
from dotenv import load_dotenv



load_dotenv()

GROQ_API_KEY = os.environ.get("GROQ_API_KEY")

print("API KEY =", GROQ_API_KEY)
app = Flask(__name__)
CORS(app)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024

GROQ_URL     = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.1-8b-instant"      # plus rapide, gratuit ✅


def extract_text_from_pdf(file) -> str:
    reader = PyPDF2.PdfReader(file)
    text = ""
    for page in reader.pages[:30]:
        text += page.extract_text() or ""
    return text.strip()


def generate_quiz_with_llm(text, num_questions, difficulty, question_types, language):

    type_labels = {
        "mcq": "QCM avec 4 options (A/B/C/D)",
        "tf": "Vrai ou Faux",
        "open": "Réponse ouverte courte"
    }

    types_desc = ", ".join(
        type_labels[t]
        for t in question_types
        if t in type_labels
    )

    prompt = f"""
Tu es un expert pédagogique.

Génère exactement {num_questions} questions de quiz
en {language}, niveau {difficulty},
à partir du document ci-dessous.

Types autorisés : {types_desc}

DOCUMENT :
{text[:4000]}
- "type" : OBLIGATOIREMENT "mcq", "tf", ou "open" — aucune autre valeur acceptée
Réponds UNIQUEMENT avec un tableau JSON valide.

Chaque objet doit avoir :
- type
- question
- options
- answer
- explanation
"""

    headers = {
        "Authorization": f"Bearer {GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    body = {
        "model": GROQ_MODEL,
        "messages": [
            {
                "role": "user",
                "content": prompt
            }
        ],
        "max_tokens": 3000,
        "temperature": 0.7
    }

    try:

        response = requests.post(
            GROQ_URL,
            headers=headers,
            json=body
        )

        print("STATUS :", response.status_code)
        print("REPONSE :", response.text)

        response.raise_for_status()

        raw = response.json()["choices"][0]["message"]["content"].strip()

        json_match = re.search(r'\[[\s\S]*\]', raw)

        if not json_match:
            raise ValueError("JSON invalide retourné par le modèle")

        questions = json.loads(json_match.group())

        for q in questions:

            if "options" not in q or not isinstance(q["options"], list):
                q["options"] = []

            if "answer" not in q:
                q["answer"] = (
                    q.get("correct_answer")
                    or q.get("correctAnswer")
                    or q.get("solution")
                    or q.get("reponse")
                    or q.get("réponse")
                    or ""
                )

        return questions

    except Exception as e:
        print("ERREUR LLM :", str(e))
        raise


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/extract', methods=['POST'])
def extract():
    if 'pdf' not in request.files:
        return jsonify({'error': 'Aucun fichier reçu'}), 400
    file = request.files['pdf']
    if not file.filename.endswith('.pdf'):
        return jsonify({'error': 'Seuls les fichiers PDF sont acceptés'}), 400
    try:
        text = extract_text_from_pdf(file)
        if len(text) < 100:
            return jsonify({'error': 'PDF trop court ou illisible'}), 400
        word_count = len(text.split())
        return jsonify({'text': text, 'word_count': word_count})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/generate', methods=['POST'])
def generate():
    data           = request.get_json()
    text           = data.get('text', '')
    num_questions  = int(data.get('num_questions', 5))
    difficulty     = data.get('difficulty', 'moyen')
    question_types = data.get('question_types', ['mcq', 'tf', 'open'])
    language       = data.get('language', 'Français')

    if not text or len(text) < 100:
        return jsonify({'error': 'Texte insuffisant'}), 400
    try:
        questions = generate_quiz_with_llm(text, num_questions, difficulty, question_types, language)
        return jsonify({'questions': questions})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True, port=5000)