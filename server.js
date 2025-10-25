// serve frontend static files from repo root
const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors');
const crypto = require('crypto');
const { initSqlite } = require('./lib/sqlite-db');

const app = express();
app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'enquiries.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// serve frontend static files from repo root
app.use(express.static(path.join(__dirname)));

// default properties to seed into DB if empty
const seedProperties = [
  { id: 'p1', title: 'New Apartment Nice View', price: '$34,900', type: 'For Rent', location: 'Belmont Gardens, Chicago', img: '/assets/images/property-1.jpg' },
  { id: 'p2', title: 'Modern Apartments', price: '$34,900', type: 'For Sales', location: 'Belmont Gardens, Chicago', img: '/assets/images/property-2.jpg' },
  { id: 'p3', title: 'Comfortable Apartment', price: '$34,900', type: 'For Rent', location: 'Belmont Gardens, Chicago', img: '/assets/images/property-3.jpg' },
  { id: 'p4', title: 'Luxury villa in Rego Park', price: '$34,900', type: 'For Rent', location: 'Belmont Gardens, Chicago', img: '/assets/images/property-4.png' }
];

const DB_PATH = process.env.SQLITE_PATH || path.join(__dirname, 'data', 'homeverse.db');

let useFileDB = false;
let sqliteDb = null;

function initDatabase() {
  // ensure data dir exists
  try { fs.mkdirSync(DATA_DIR, { recursive: true }); } catch (e) { /* ignore */ }

  try {
    const dbPath = DB_PATH;
    console.log('Initializing SQLite DB at', dbPath);
    sqliteDb = initSqlite(dbPath);
    // migrate any existing JSON files into sqlite (idempotent)
    if (sqliteDb && typeof sqliteDb.migrateFromJson === 'function') sqliteDb.migrateFromJson();
    useFileDB = false;
    console.log('SQLite initialized and ready.');
  } catch (e) {
    console.error('Failed to initialize SQLite; falling back to JSON file storage. Error:', e && e.stack ? e.stack : e);
    sqliteDb = null;
    useFileDB = true;
    if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]');
    if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, '[]');
  }
}

function genSalt() { return crypto.randomBytes(16).toString('hex'); }
function hashPassword(password, salt) { return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex'); }

// DB helpers with fallback to file
async function findUserByEmail(email) {
  email = String(email).toLowerCase();
  if (sqliteDb) return sqliteDb.getUserByEmail(email) || null;
  try { const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]'); return users.find(u => u.email === email) || null; } catch { return null; }
}

async function findUserByToken(token) {
  if (!token) return null;
  if (sqliteDb) return sqliteDb.getUserByToken(token) || null;
  try { const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]'); return users.find(u => u.token === token) || null; } catch { return null; }
}

async function createUser({ id, name, email, salt, hash }) {
  if (sqliteDb) return sqliteDb.createUser({ id, name, email, salt, hash, createdAt: new Date().toISOString() });
  const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]');
  const user = { id, name, email, salt, hash, createdAt: new Date().toISOString() };
  users.push(user);
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
  return user;
}

async function saveTokenForUser(id, token) {
  if (sqliteDb) return sqliteDb.saveTokenForUser(id, token);
  const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]');
  const u = users.find(x => x.id === id);
  if (u) { u.token = token; fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2)); }
  return u;
}

async function saveEnquiry({ id, name, email, message, propertyId }) {
  if (sqliteDb) return sqliteDb.saveEnquiry({ id, name, email, message, propertyId, createdAt: new Date().toISOString() });
  const arr = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
  const entry = { id, name, email, message, propertyId: propertyId || null, createdAt: new Date().toISOString() };
  arr.push(entry);
  fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2));
  return entry;
}

async function getProperties() {
  if (sqliteDb) return sqliteDb.getProperties(seedProperties || []);
  return seedProperties;
}

// initialize DB (async)
initDatabase();

// API endpoints
app.get('/api/properties', async (req, res) => {
  try { const props = await getProperties(); return res.json(props); } catch (e) { return res.status(500).json({ error: 'failed' }); }
});

// Dev-only admin endpoint to list users (safe fields only). Enable by setting DEV_ADMIN=true in env.
app.get('/__dev/users', async (req, res) => {
  if (String(process.env.DEV_ADMIN) !== 'true') return res.status(404).send('Not found');
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    // sqlite
    if (sqliteDb) {
      const total = sqliteDb.db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt || 0;
      const rows = sqliteDb.db.prepare('SELECT id, name, email, createdAt FROM users LIMIT ? OFFSET ?').all(limit, offset);
      res.setHeader('X-Total-Count', String(total));
      return res.json(rows.map(r => ({ id: r.id, name: r.name, email: r.email, createdAt: r.createdAt })));
    }

    // (MySQL removed) - only sqlite or file fallback supported

    // file fallback
    try {
      const users = JSON.parse(fs.readFileSync(USERS_FILE, 'utf8') || '[]');
      const total = users.length;
      const pageItems = users.slice(offset, offset + limit).map(u => ({ id: u.id, name: u.name, email: u.email, createdAt: u.createdAt }));
      res.setHeader('X-Total-Count', String(total));
      return res.json(pageItems);
    } catch (e) {
      return res.status(500).json({ error: 'failed to read users' });
    }
  } catch (e) {
    return res.status(500).json({ error: 'failed' });
  }
});

// Dev-only enquiries listing with pagination
app.get('/__dev/enquiries', async (req, res) => {
  if (String(process.env.DEV_ADMIN) !== 'true') return res.status(404).send('Not found');
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 50));
    const offset = (page - 1) * limit;

    if (sqliteDb) {
      const total = sqliteDb.db.prepare('SELECT COUNT(*) as cnt FROM enquiries').get().cnt || 0;
      const rows = sqliteDb.db.prepare('SELECT id, name, email, message, propertyId, createdAt FROM enquiries LIMIT ? OFFSET ?').all(limit, offset);
      res.setHeader('X-Total-Count', String(total));
      return res.json(rows.map(r => ({ id: r.id, name: r.name, email: r.email, message: r.message, propertyId: r.propertyId, createdAt: r.createdAt })));
    }

    // (MySQL removed) - only sqlite or file fallback supported

    try {
      const arr = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '[]');
      const total = arr.length;
      const pageItems = arr.slice(offset, offset + limit).map(e => ({ id: e.id, name: e.name, email: e.email, message: e.message, propertyId: e.propertyId, createdAt: e.createdAt }));
      res.setHeader('X-Total-Count', String(total));
      return res.json(pageItems);
    } catch (e) {
      return res.status(500).json({ error: 'failed to read enquiries' });
    }
  } catch (e) {
    return res.status(500).json({ error: 'failed' });
  }
});

// POST /api/signup
app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) return res.status(400).json({ error: 'name, email and password are required' });
  try {
    const exists = await findUserByEmail(email);
    if (exists) return res.status(409).json({ error: 'email already registered' });
    const id = Date.now().toString();
    const salt = genSalt();
    const hash = hashPassword(password, salt);
    const user = await createUser({ id, name, email: String(email).toLowerCase(), salt, hash });
    const { hash: _h, salt: _s, ...publicUser } = user;
    return res.json({ success: true, user: publicUser });
  } catch (e) { return res.status(500).json({ error: 'failed to create user' }); }
});

// POST /api/login
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email and password are required' });
  try {
    const user = await findUserByEmail(email);
    if (!user) return res.status(401).json({ error: 'invalid credentials' });
    const hash = hashPassword(password, user.salt);
    if (hash !== user.hash) return res.status(401).json({ error: 'invalid credentials' });
    const token = crypto.randomBytes(24).toString('hex');
    const updated = await saveTokenForUser(user.id, token);
    const { hash: _h, salt: _s, ...publicUser } = updated || user;
    return res.json({ success: true, user: publicUser, token });
  } catch (e) { return res.status(500).json({ error: 'login failed' }); }
});

// GET /api/me
app.get('/api/me', async (req, res) => {
  const auth = req.headers['authorization'] || req.headers['x-token'] || '';
  let token = '';
  if (auth && auth.startsWith('Bearer ')) token = auth.slice(7).trim(); else if (auth) token = auth.trim();
  if (!token) return res.status(401).json({ error: 'missing token' });
  try {
    const user = await findUserByToken(token);
    if (!user) return res.status(401).json({ error: 'invalid token' });
    const { hash: _h2, salt: _s2, ...publicUser } = user;
    return res.json({ success: true, user: publicUser });
  } catch (e) { return res.status(500).json({ error: 'failed' }); }
});

// POST /api/enquiry
app.post('/api/enquiry', async (req, res) => {
  const { name, email, message, propertyId } = req.body || {};
  if (!name || !email || !message) return res.status(400).json({ error: 'name, email and message are required' });
  try {
    const entry = await saveEnquiry({ id: Date.now().toString(), name, email, message, propertyId });
    return res.json({ success: true, entry });
  } catch (e) { return res.status(500).json({ error: 'failed to save enquiry' }); }
});

// fallback
app.get('*', (req, res) => { res.sendFile(path.join(__dirname, 'index.html')); });

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 3000;
function startServer(port, maxAttempts = 10) {
  const server = app.listen(port, () => console.log(`Homeverse backend listening on http://localhost:${port}`));
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && maxAttempts > 0) {
      console.warn(`Port ${port} in use, trying ${port + 1}...`);
      setTimeout(() => startServer(port + 1, maxAttempts - 1), 200);
    } else { console.error('Server failed to start:', err); process.exit(1); }
  });
}
startServer(DEFAULT_PORT);
