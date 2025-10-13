require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TOKEN = process.env.TMDB_TOKEN;
if(!TOKEN){
  console.warn('Warning: TMDB_TOKEN is not set. Proxy requests will fail until you add it to .env');
}

// Serve static files from /public
app.use(express.static(path.join(__dirname, 'public')));
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public/index.html')));

// TMDB helper
function tmdbFetch(pathname, queryString = '') {
  const url = `${TMDB_BASE}${pathname}${queryString}`;
  return fetch(url, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN || ''}`
    }
  });
}

// Routes

app.get('/api/genres', async (req, res) => {
  try {
    const r = await tmdbFetch('/genre/movie/list', '?language=en-US');
    const json = await r.json();
    res.json(json);
  } catch(e) {
    res.status(500).json({ error: 'Failed to proxy genres' });
  }
});

app.get('/api/languages', async (req, res) => {
  try {
    const r = await tmdbFetch('/configuration/languages');
    const json = await r.json();
    res.json(json);
  } catch(e) {
    res.status(500).json({ error: 'Failed to proxy languages' });
  }
});

app.get('/api/countries', async (req, res) => {
  try {
    const r = await tmdbFetch('/configuration/countries');
    const json = await r.json();
    res.json(json);
  } catch(e) {
    res.status(500).json({ error: 'Failed to proxy countries' });
  }
});

// Forward discover query
app.get('/api/discover', async (req, res) => {
  try {
    const qs = new URLSearchParams(req.query).toString();
    const r = await tmdbFetch('/discover/movie', qs ? `?${qs}` : '');
    const json = await r.json();
    res.json(json);
  } catch(e) {
    res.status(500).json({ error: 'Failed to proxy discover' });
  }
});

// Movie details by id
app.get('/api/movie/:id', async (req, res) => {
  try {
    const r = await tmdbFetch(`/movie/${req.params.id}`);
    const json = await r.json();
    res.json(json);
  } catch(e) {
    res.status(500).json({ error: 'Failed to proxy movie details' });
  }
});

// Test route
app.get('/test', async (req, res) => {
  try {
    const r = await tmdbFetch('/genre/movie/list', '?language=en-US');
    const json = await r.json();
    res.json({ status: r.status, ok: r.ok, data: json });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
