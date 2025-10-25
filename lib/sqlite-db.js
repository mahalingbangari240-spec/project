const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const DATA_DIR = path.join(__dirname, '..', 'data');

function initSqlite(dbPath) {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);

  // PRAGMA for WAL for concurrency
  db.pragma('journal_mode = WAL');

  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      salt TEXT NOT NULL,
      hash TEXT NOT NULL,
      token TEXT,
      createdAt TEXT
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      propertyId TEXT,
      createdAt TEXT
    );

    CREATE TABLE IF NOT EXISTS properties (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      price TEXT,
      type TEXT,
      location TEXT,
      img TEXT
    );
  `);

  return {
    db,
    close() { db.close(); },
    getUserByEmail(email) {
      return db.prepare('SELECT * FROM users WHERE email = ? LIMIT 1').get(String(email).toLowerCase());
    },
    getUserByToken(token) {
      if (!token) return null;
      return db.prepare('SELECT * FROM users WHERE token = ? LIMIT 1').get(token);
    },
    createUser(user) {
      const stmt = db.prepare('INSERT INTO users (id,name,email,salt,hash,createdAt) VALUES (?,?,?,?,?,?)');
      stmt.run(user.id, user.name, String(user.email).toLowerCase(), user.salt, user.hash, user.createdAt || new Date().toISOString());
      return db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    },
    saveTokenForUser(id, token) {
      const stmt = db.prepare('UPDATE users SET token = ? WHERE id = ?');
      stmt.run(token, id);
      return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    },
    saveEnquiry(en) {
      const stmt = db.prepare('INSERT INTO enquiries (id,name,email,message,propertyId,createdAt) VALUES (?,?,?,?,?,?)');
      stmt.run(en.id, en.name, en.email, en.message, en.propertyId || null, en.createdAt || new Date().toISOString());
      return db.prepare('SELECT * FROM enquiries WHERE id = ?').get(en.id);
    },
    getProperties(seedProperties) {
      const rows = db.prepare('SELECT * FROM properties').all();
      if (!rows || rows.length === 0) {
        const insert = db.prepare('INSERT INTO properties (id,title,price,type,location,img) VALUES (?,?,?,?,?,?)');
        const insertMany = db.transaction((props) => {
          for (const p of props) insert.run(p.id, p.title, p.price, p.type, p.location, p.img);
        });
        if (seedProperties && seedProperties.length) insertMany(seedProperties);
        return seedProperties || [];
      }
      return rows;
    },
    migrateFromJson() {
      try {
        const usersFile = path.join(DATA_DIR, 'users.json');
        const enquiriesFile = path.join(DATA_DIR, 'enquiries.json');
        if (fs.existsSync(usersFile)) {
          const users = JSON.parse(fs.readFileSync(usersFile, 'utf8') || '[]');
          const ins = db.prepare('INSERT OR IGNORE INTO users (id,name,email,salt,hash,token,createdAt) VALUES (?,?,?,?,?,?,?)');
          const t = db.transaction((arr) => { for (const u of arr) ins.run(u.id, u.name, u.email, u.salt || '', u.hash || '', u.token || null, u.createdAt || new Date().toISOString()); });
          t(users);
        }
        if (fs.existsSync(enquiriesFile)) {
          const arr = JSON.parse(fs.readFileSync(enquiriesFile, 'utf8') || '[]');
          const ins2 = db.prepare('INSERT OR IGNORE INTO enquiries (id,name,email,message,propertyId,createdAt) VALUES (?,?,?,?,?,?)');
          const t2 = db.transaction((a) => { for (const e of a) ins2.run(e.id, e.name, e.email, e.message, e.propertyId || null, e.createdAt || new Date().toISOString()); });
          t2(arr);
        }
        return true;
      } catch (e) {
        console.error('SQLite migration error', e && e.message ? e.message : e);
        return false;
      }
    }
  };
}

module.exports = { initSqlite };
