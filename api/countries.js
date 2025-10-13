import fetch from 'node-fetch';
import dotenv from 'dotenv';
dotenv.config();

export default async function handler(req, res) {
  try {
    const tmdbRes = await fetch(
      'https://api.themoviedb.org/3/configuration/countries',
      {
        headers: {
          Authorization: `Bearer ${process.env.TMDB_API_TOKEN}`,
          'Content-Type': 'application/json',
        },
      }
    );
    const data = await tmdbRes.json();
    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch countries' });
  }
}
