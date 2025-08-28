# api.py
import requests
import random
import os
import psycopg2
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

# PostgreSQL bağlantı bilgileri
DB_HOST = "localhost"
DB_PORT = 5432
DB_NAME = "postgres"
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")

GPT4FREE_API_URL = "http://localhost:8080/v1/chat/completions"

MODELS = [
    "openai/gpt-oss-120b",
    "gpt-4.1-nano-2025-04-14",
    "gpt-4o",
    "gpt-4o-mini",
    "default",
]


def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST, port=DB_PORT, dbname=DB_NAME, user=DB_USER, password=DB_PASSWORD
    )


def gpt4free_sorgula(prompt):
    selected_model = random.choice(MODELS)
    print(f"Seçilen model: {selected_model}")

    payload = {
        "model": selected_model,
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": 15000,
        "temperature": 0,
    }

    try:
        response = requests.post(GPT4FREE_API_URL, json=payload, timeout=60)
        response.raise_for_status()
        data = response.json()

        gpt = data.get("provider", "UnknownProvider")
        answers = [choice["message"]["content"] for choice in data.get("choices", [])]
        answer_text = "\n".join(answers)

        return answer_text, gpt

    except requests.exceptions.Timeout:
        return "❌ API isteği zaman aşımına uğradı.", None
    except Exception as e:
        return f"GPT4Free API isteği sırasında hata: {e}", None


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
