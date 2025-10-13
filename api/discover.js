import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

export default async function handler(req, res) {
  try {
    const query = req.url.split('?')[1] || '';
    const url = `https://api.themoviedb.org/3/discover/movie?${query}`;
    const tmdbRes = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
    });
    const data = await tmdbRes.json();
    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
}
