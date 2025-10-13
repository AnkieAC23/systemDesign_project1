import fetch from 'node-fetch';
const TMDB_TOKEN = process.env.TMDB_TOKEN;
const TMDB_BASE = 'https://api.themoviedb.org/3';

export default async function handler(req, res) {
  try {
    const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    const r = await fetch(`${TMDB_BASE}/discover/movie${query}`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${TMDB_TOKEN}` },
    });
    const json = await r.json();
    res.status(200).json(json);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch discover', detail: err.message });
  }
}
