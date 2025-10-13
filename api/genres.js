import fetch from 'node-fetch';

export default async function handler(req, res) {
  const token = process.env.TMDB_TOKEN;
  if (!token) return res.status(500).json({ error: 'TMDB token not set' });

  try {
    const r = await fetch('https://api.themoviedb.org/3/genre/movie/list?language=en-US', {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    const json = await r.json();
    res.status(200).json(json);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch genres', detail: err.message });
  }
}
