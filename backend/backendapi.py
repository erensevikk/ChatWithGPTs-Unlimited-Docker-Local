# backendapi.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, timedelta
import psycopg2
import uuid
import os
import schedule
import time
import threading
from api import gpt4free_sorgula, log_chat
from dotenv import load_dotenv

load_dotenv()

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = int(os.getenv("DB_PORT", 5432))
DB_NAME = os.getenv("DB_NAME", "postgres")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASSWORD = os.getenv("DB_PASSWORD")

PORT = int(os.getenv("PORT", 5000))

app = Flask(__name__)
CORS(app)


def get_db_connection():
    return psycopg2.connect(
        host=DB_HOST, port=DB_PORT, dbname=DB_NAME, user=DB_USER, password=DB_PASSWORD
    )


def define_chat_title():
    try:
        conn = get_db_connection()
        cur = conn.cursor()

        five_seconds_ago = datetime.now() - timedelta(seconds=5)
        cur.execute(
            """
            SELECT ct.chat_id
            FROM chat_title ct
            WHERE ct.title IS NULL
            AND (ct.created_at IS NULL OR ct.created_at < %s)
            """,
            (five_seconds_ago,),
        )
        chat_ids = cur.fetchall()

        for chat_id_tuple in chat_ids:
            chat_id = chat_id_tuple[0]

            cur.execute(
                """
                SELECT message
                FROM chat_logs
                WHERE chat_id = %s
                ORDER BY id ASC
                LIMIT 1
                """,
                (chat_id,),
            )
            first_message_row = cur.fetchone()

            if first_message_row:
                first_message = first_message_row[0]
                prompt = f"{first_message} bu mesajın ne ile alakalı olduğunu belirten bir Türkçe konu başlığı bul ve cevap olarak sadece konu başlığının Türkçe adını yaz! Not: Verdiğin cevapta herhangi bir tırnak işareti veya sembol kullanma ve her kelimenin baş harfi büyük olsun."

                title, _ = gpt4free_sorgula(prompt)

                if title and not title.startswith("❌"):
                    cur.execute(
                        """
                        UPDATE chat_title
                        SET title = %s
                        WHERE chat_id = %s
                        """,
                        (title, chat_id),
                    )
                    conn.commit()
                else:
                    print(f"Chat ID {chat_id} için başlık alınamadı: {title}")

        cur.close()
        conn.close()

    except Exception as e:
        print(f"define_chat_title sırasında hata: {e}")


@app.route("/api/create-chat", methods=["POST"])
def create_chat():
    chat_id = str(uuid.uuid4())

    try:
        conn = get_db_connection()
        cur = conn.cursor()

        cur.execute(
            """
            INSERT INTO chat_title (chat_id, title, created_at)
            VALUES (%s, %s, %s)
            """,
            (chat_id, None, datetime.now()),
        )

        conn.commit()
        cur.close()
        conn.close()

    except Exception as e:
        print(f"Chat title oluşturulamadı: {e}")
        pass

    return jsonify({"chat_id": chat_id})


@app.route("/api/delete-chat/<chat_id>", methods=["DELETE"])
def delete_chat(chat_id):
    try:
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute("DELETE FROM chat_logs WHERE chat_id = %s", (chat_id,))
        cur.execute("DELETE FROM chat_title WHERE chat_id = %s", (chat_id,))
        conn.commit()
        cur.close()
        conn.close()
        return jsonify({"success": True, "chat_id": chat_id})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)})


@app.route("/api/chats", methods=["GET"])
def get_chats():
    try:
        query = """
            SELECT DISTINCT
                cl.chat_id,
                ct.title,
                ct.created_at
            FROM chat_logs cl
            LEFT JOIN chat_title ct ON cl.chat_id = ct.chat_id
            ORDER BY ct.created_at DESC NULLS LAST, cl.chat_id DESC;
        """

        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(query)
        rows = cur.fetchall()

        chat_titles = []

        for row in rows:
            chat_id = str(row[0])
            title = row[1]
            created_at = row[2]

            if not title:
                message_query = """
                    SELECT message
                    FROM chat_logs
                    WHERE chat_id = %s
                    ORDER BY id ASC
                    LIMIT 1;
                """
                cur.execute(message_query, (chat_id,))
                first_message_row = cur.fetchone()

                if first_message_row is None:
                    print(f"No messages found for chat_id: {chat_id}")
                    title = "Yeni Sohbet"
                else:
                    title = (
                        first_message_row[0][:50] + "..."
                        if len(first_message_row[0]) > 50
                        else first_message_row[0]
                    )

            chat_titles.append(
                {
                    "chat_id": chat_id,
                    "title": title,
                    "earliest_created_at": (
                        created_at.isoformat() if created_at else None
                    ),
                }
            )

        cur.close()
        conn.close()

        return jsonify(chat_titles)

    except Exception as e:
        print(f"Hata oluştu: {e}")
        return jsonify({"error": "Sohbetler getirilemedi"}), 500


@app.route("/api/chat/<chat_id>", methods=["GET"])
def get_chat_messages(chat_id):
    try:
        query = """
            SELECT cl.message, cl.answer, cl.gpt_name, ct.created_at
            FROM chat_logs cl
            LEFT JOIN chat_title ct ON cl.chat_id = ct.chat_id
            WHERE cl.chat_id = %s
            ORDER BY cl.id ASC;
        """
        conn = get_db_connection()
        cur = conn.cursor()
        cur.execute(query, (chat_id,))
        rows = cur.fetchall()
        cur.close()
        conn.close()

        messages = [
            {
                "message": row[0],
                "answer": row[1],
                "gpt": row[2],
                "created_at": row[3].isoformat() if row[3] else None,
            }
            for row in rows
        ]
        return jsonify(messages)
    except Exception as e:
        print(e)
        return jsonify({"error": "Failed to fetch chat messages"}), 500


@app.route("/api/ask-gpt", methods=["POST"])
def ask_gpt():
    data = request.get_json()
    prompt = data.get("prompt")
    chat_id = data.get("chat_id")
    if not prompt:
        return jsonify({"error": "Sorgu gerekli"}), 400

    conn = get_db_connection()
    cur = conn.cursor()

    try:
        cur.execute("SELECT 1 FROM chat_title WHERE chat_id = %s LIMIT 1", (chat_id,))

        if cur.fetchone() is None:
            cur.execute(
                "INSERT INTO chat_title (chat_id, title, created_at) VALUES (%s, %s, %s)",
                (chat_id, None, datetime.now()),
            )
            conn.commit()

    except Exception as e:
        print(f"Chat title işlemi hatası: {e}")
        chat_id = str(uuid.uuid4())
        try:
            cur.execute(
                "INSERT INTO chat_title (chat_id, title, created_at) VALUES (%s, %s, %s)",
                (chat_id, None, datetime.now()),
            )
            conn.commit()
        except Exception as e2:
            print(f"Yeni chat ID ile de hata: {e2}")

    answer, provider = gpt4free_sorgula(prompt)

    cur.close()
    conn.close()

    return jsonify({"answer": answer, "gpt": provider, "chat_id": chat_id})


@app.route("/api/save-partial-message", methods=["POST"])
def save_partial_message():
    data = request.get_json()
    chat_id = data.get("chat_id")
    prompt = data.get("prompt")
    answer = data.get("answer")
    provider = data.get("provider")

    if not all([chat_id, prompt, answer]):
        return jsonify({"error": "chat_id, prompt ve answer gerekli"}), 400

    try:
        log_chat(chat_id, prompt, answer, provider)
        return jsonify({"success": True})

    except Exception as e:
        print(f"Kısmi mesaj kaydetme hatası: {e}")
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":

    def run_scheduler():
        schedule.every(5).seconds.do(define_chat_title)
        while True:
            schedule.run_pending()
            time.sleep(1)

    scheduler_thread = threading.Thread(target=run_scheduler)
    scheduler_thread.daemon = True
    scheduler_thread.start()
    app.run(host="0.0.0.0", port=PORT)
