CREATE TABLE chat_title (
    chat_id TEXT PRIMARY KEY,
    title TEXT,
    created_at TIMESTAMP
);

CREATE TABLE chat_logs (
    id SERIAL PRIMARY KEY,
    chat_id TEXT,
    message TEXT,
    answer TEXT,
    gpt_name TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);