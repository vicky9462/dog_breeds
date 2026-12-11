import {open, type QuickSQLiteConnection} from 'react-native-quick-sqlite';

let connection: QuickSQLiteConnection | null = null;
let schemaApplied = false;

const SCHEMA_STATEMENTS: string[] = [
  `CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS breeds (
    id TEXT PRIMARY KEY NOT NULL,
    group_id TEXT NOT NULL,
    name TEXT NOT NULL,
    hypoallergenic INTEGER NOT NULL,
    coat_length TEXT NOT NULL,
    size_band TEXT NOT NULL,
    other_names_json TEXT NOT NULL,
    attributes_json TEXT NOT NULL,
    thumb_url TEXT,
    synced_at INTEGER NOT NULL,
    FOREIGN KEY (group_id) REFERENCES groups(id)
  )`,
  `CREATE TABLE IF NOT EXISTS breed_images (
    id TEXT PRIMARY KEY NOT NULL,
    breed_id TEXT NOT NULL,
    thumb_url TEXT,
    medium_url TEXT,
    large_url TEXT,
    attribution_json TEXT NOT NULL,
    FOREIGN KEY (breed_id) REFERENCES breeds(id)
  )`,
  `CREATE TABLE IF NOT EXISTS sync_metadata (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS idx_breeds_group_id ON breeds(group_id)',
  'CREATE INDEX IF NOT EXISTS idx_breed_images_breed_id ON breed_images(breed_id)',
];

function applySchema(db: QuickSQLiteConnection): void {
  if (schemaApplied) {
    return;
  }
  const batch = SCHEMA_STATEMENTS.map(statement => [statement] as [string]);
  db.executeBatch(batch);
  schemaApplied = true;
}

export function getDatabase(): QuickSQLiteConnection {
  if (!connection) {
    connection = open({name: 'tripare-dog-breeds.db'});
    applySchema(connection);
  }
  return connection;
}

export function initializeDatabase(): void {
  getDatabase();
}

export function getMetadata(key: string): string | null {
  const db = getDatabase();
  const result = db.execute('SELECT value FROM sync_metadata WHERE key = ?', [
    key,
  ]);
  if (result.rows && result.rows.length > 0) {
    const row = result.rows.item(0) as {value?: string};
    return row.value ?? null;
  }
  return null;
}

export function setMetadata(key: string, value: string): void {
  const db = getDatabase();
  db.execute(
    `INSERT INTO sync_metadata (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, value],
  );
}