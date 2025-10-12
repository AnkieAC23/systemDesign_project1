export default async function handler(req, res) {
  try {
    const token = process.env.TMDB_TOKEN;
    if (!token) {
      return res.status(500).json({ error: 'Missing TMDB_TOKEN' });
    }

    const r = await fetch('https://api.themoviedb.org/3/genre/movie/list?language=en-US', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await r.json();
    res.status(r.status).json(data);
  } catch (err) {
    console.error('Error fetching genres:', err);
    res.status(500).json({ error: 'Failed to fetch genres', detail: err.message });
  }
}
