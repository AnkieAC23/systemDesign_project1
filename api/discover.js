export default async function handler(req, res) {
  try {
    const token = process.env.TMDB_TOKEN;
    const qs = req.url.split('?')[1] || '';
    const r = await fetch(`https://api.themoviedb.org/3/discover/movie?${qs}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await r.json();
    res.status(r.status).json(data);
  } catch (err) {
    console.error('Error fetching discover:', err);
    res.status(500).json({ error: 'Failed to fetch discover', detail: err.message });
  }
}
