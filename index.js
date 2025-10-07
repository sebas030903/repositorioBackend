require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;           // Render inyecta PORT
const JWT_SECRET = process.env.JWT_SECRET || 'change_me';

// Salud
app.get('/', (req, res) => {
  res.json({ ok: true, service: 'despliegue01', status: 'up' });
});

// Login: genera token (demo, sin DB)
app.post('/login', (req, res) => {
  const { user = 'demo' } = req.body || {};
  const token = jwt.sign({ user }, JWT_SECRET, { expiresIn: '1h' });
  res.json({ token });
});

// Middleware de auth
function auth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

// Ruta protegida
app.get('/private', auth, (req, res) => {
  res.json({ message: `Hola ${req.user.user}`, time: new Date().toISOString() });
});

app.listen(PORT, () => console.log(`Servidor escuchando en puerto ${PORT}`));
