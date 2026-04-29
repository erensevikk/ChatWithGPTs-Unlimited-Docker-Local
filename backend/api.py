# api.py
import requests
import random
import os
import psycopg2
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# PostgreSQL bağlantı bilgileri (Docker container'da env'den okunur)
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", 5432))
DB_NAME = os.getenv("DB_NAME", "postgres")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

GPT4FREE_API_URL = os.getenv("GPT4FREE_API_URL", "http://localhost:8080/v1/chat/completions")

MODELS = [
    "default",
    "gpt-4o-mini",
    "gpt-4",
    "gpt-3.5-turbo",
    "llama-3-70b",
]

MAX_RETRIES = 5


def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST, port=DB_PORT, dbname=DB_NAME, user=DB_USER, password=DB_PASSWORD
    )


def gpt4free_sorgula(prompt):
    """GPT4Free'ye istek atar, başarısız olursa farklı modellerle tekrar dener."""
    tried_models = []
    last_error = None

    for attempt in range(MAX_RETRIES):
        # Henüz denenmemiş bir model seç
        available = [m for m in MODELS if m not in tried_models]
        if not available:
            available = MODELS  # Hepsini denediyse baştan

        selected_model = random.choice(available)
        tried_models.append(selected_model)
        print(f"[Deneme {attempt + 1}/{MAX_RETRIES}] Model: {selected_model}")

        payload = {
            "model": selected_model,
            "messages": [{"role": "user", "content": prompt}],
            "max_tokens": 15000,
            "temperature": 0,
        }

        try:
            response = requests.post(GPT4FREE_API_URL, json=payload, timeout=120)
            response.raise_for_status()
            data = response.json()

            gpt = data.get("provider", "UnknownProvider")
            answers = [choice["message"]["content"] for choice in data.get("choices", [])]
            answer_text = "\n".join(answers)

            if answer_text.strip():
                print(f"✅ Başarılı! Provider: {gpt}, Model: {selected_model}")
                return answer_text, gpt

        except requests.exceptions.Timeout:
            last_error = "API isteği zaman aşımına uğradı"
            print(f"⏱️ Timeout — Model: {selected_model}")
        except Exception as e:
            last_error = str(e)
            print(f"❌ Hata — Model: {selected_model}: {e}")

    return f"❌ {MAX_RETRIES} deneme yapıldı ancak yanıt alınamadı. Son hata: {last_error}", None


def log_chat(chat_id, message, answer, gpt_name):
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute(
            """
            INSERT INTO chat_logs (chat_id, message, answer, gpt_name)
            VALUES (%s, %s, %s, %s)
            """,
            (
                str(chat_id),
                message,
                answer,
                gpt_name,
            ),
        )

        conn.commit()
        cur.close()
        conn.close()
    except Exception as e:
        print(f"❌ PostgreSQL'e kaydedilirken hata: {e}")
        raise
