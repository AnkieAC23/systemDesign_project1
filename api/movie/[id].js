export default async function handler(req, res) {
  const { id } = req.query;
  try {
    const token = process.env.TMDB_TOKEN;
    const r = await fetch(`https://api.themoviedb.org/3/movie/${id}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await r.json();
    res.status(r.status).json(data);
  } catch (err) {
    console.error('Error fetching movie:', err);
    res.status(500).json({ error: 'Failed to fetch movie', detail: err.message });
  }
}
