CREATE TABLE IF NOT EXISTS srm_print_order (
  id TEXT PRIMARY KEY, created TEXT NOT NULL, status TEXT NOT NULL,
  track TEXT NOT NULL, style TEXT NOT NULL, size TEXT NOT NULL, frame TEXT DEFAULT 'none', product TEXT DEFAULT 'poster', model TEXT,
  driver TEXT, laptime TEXT, car TEXT, eur REAL NOT NULL,
  address TEXT NOT NULL, email TEXT NOT NULL,
  mollie_id TEXT, paid TEXT, gelato_id TEXT, sent TEXT, error TEXT, tries INTEGER DEFAULT 0
);
CREATE INDEX IF NOT EXISTS srm_print_order_status ON srm_print_order (status);
