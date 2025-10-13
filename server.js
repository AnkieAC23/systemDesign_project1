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

app.use(express.static(path.join(__dirname)));

function tmdbFetch(pathname, reqQuery = ''){
  const url = `${TMDB_BASE}${pathname}${reqQuery}`;
  return fetch(url, {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${TOKEN || ''}`
    }
  });
}

app.get('/api/genres', async (req, res) => {
  try{
    const r = await tmdbFetch('/genre/movie/list', '?language=en-US');
    const json = await r.json();
    res.json(json);
  }catch(e){
    res.status(500).json({error: 'failed to proxy genres'});
  }
});

app.get('/api/languages', async (req, res) => {
  try{
    const r = await tmdbFetch('/configuration/languages');
    const json = await r.json();
    res.json(json);
  }catch(e){
    res.status(500).json({error: 'failed to proxy languages'});
  }
});

app.get('/api/countries', async (req, res) => {
  try{
    const r = await tmdbFetch('/configuration/countries');
    const json = await r.json();
    res.json(json);
  }catch(e){
    res.status(500).json({error: 'failed to proxy countries'});
  }
});

// generic discover proxy; forwards querystring as-is
app.get('/api/discover', async (req, res) => {
  try{
    const qs = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    const r = await tmdbFetch('/discover/movie', qs);
    const json = await r.json();
    res.json(json);
  }catch(e){
    res.status(500).json({error: 'failed to proxy discover'});
  }
});

app.get('/api/movie/:id', async (req, res) => {
  try{
    const r = await tmdbFetch(`/movie/${req.params.id}`);
    const json = await r.json();
    res.json(json);
  }catch(e){
    res.status(500).json({error: 'failed to proxy movie details'});
  }
});

app.listen(PORT, () => {
  console.log(`Proxy server listening on http://localhost:${PORT}`);
});

app.get('/test', async (req, res) => {
  try {
    const r = await fetch('https://api.themoviedb.org/3/genre/movie/list?language=en-US', {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${process.env.TMDB_TOKEN || ''}`
      }
    });
    const json = await r.json();
    res.json({status: r.status, ok: r.ok, data: json});
  } catch(e) {
    res.status(500).json({error: e.message});
  }
});

