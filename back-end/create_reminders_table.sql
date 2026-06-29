-- Run this SQL in your PostgreSQL database to create the reminders table
-- You can run it via: psql $DATABASE_URL -f create_reminders_table.sql
-- Or paste it directly into your DB client (e.g. PgAdmin, Neon console)

CREATE TABLE IF NOT EXISTS reminders (
    id              SERIAL PRIMARY KEY,
    user_id         INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title           TEXT NOT NULL,
    description     TEXT,
    amount          TEXT NOT NULL,
    reminder_date   DATE NOT NULL,
    repeat_monthly  BOOLEAN DEFAULT FALSE,
    is_paid         BOOLEAN DEFAULT FALSE,
    next_reminder_date DATE NOT NULL,
    created_at      TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for fast user-specific queries
CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_reminders_next_date ON reminders(next_reminder_date);
