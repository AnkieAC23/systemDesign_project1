import fetch from 'node-fetch';

export default async function handler(req, res) {
  const url = `https://api.themoviedb.org/3/discover/movie?${req.url.split('?')[1] || ''}`;
  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`,
        Accept: 'application/json'
      }
    });
    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
}
