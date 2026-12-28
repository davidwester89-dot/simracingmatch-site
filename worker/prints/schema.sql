CREATE TABLE IF NOT EXISTS srm_print_order (
  id TEXT PRIMARY KEY, created TEXT NOT NULL, status TEXT NOT NULL,
  track TEXT NOT NULL, style TEXT NOT NULL, size TEXT NOT NULL, frame TEXT DEFAULT 'none', product TEXT DEFAULT 'poster', model TEXT,
  driver TEXT, laptime TEXT, car TEXT, eur REAL NOT NULL,
  address TEXT NOT NULL, email TEXT NOT NULL,
  mollie_id TEXT, paid TEXT, gelato_id TEXT, sent TEXT, error TEXT, tries INTEGER DEFAULT 0,
  site TEXT, lang TEXT, terms INTEGER, mailed TEXT, mail_tries INTEGER DEFAULT 0 -- 28-12-2026: ALTER TABLE ... ADD COLUMN on the live table
);
CREATE INDEX IF NOT EXISTS srm_print_order_status ON srm_print_order (status);
-- Withdrawals from a contract (POST /withdraw, art. 6:230oa BW). order_ref is what the customer typed.
CREATE TABLE IF NOT EXISTS srm_print_withdrawal (
  id TEXT PRIMARY KEY, created TEXT NOT NULL, site TEXT NOT NULL, lang TEXT NOT NULL,
  name TEXT NOT NULL, order_ref TEXT NOT NULL, email TEXT NOT NULL, mailed TEXT, mail_tries INTEGER DEFAULT 0
);
