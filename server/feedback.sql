-- The feedback table, shared by every hermitsh tool: the one place on the site where anything a person writes is kept.
-- This is the live table as it was read on 26 December 2026. A column that is added there is added here first, and
-- server/test.mjs then asks that the privacy page names it.
CREATE TABLE feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, app TEXT NOT NULL, kind TEXT NOT NULL, text TEXT NOT NULL, contact TEXT NOT NULL DEFAULT '', at INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'new');
CREATE INDEX feedback_at ON feedback (at);
