import Database from 'better-sqlite3';
import path from 'path';

const dbPath = '/Users/junjian/GitHub/wang-junjian/LingMaster/lingmaster.db';

const db = new Database(dbPath, { readonly: true });

export default db;
