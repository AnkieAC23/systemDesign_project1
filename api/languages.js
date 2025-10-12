export default async function handler(req, res) {
  try {
    const token = process.env.TMDB_TOKEN;
    const r = await fetch('https://api.themoviedb.org/3/configuration/languages', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await r.json();
    res.status(r.status).json(data);
  } catch (err) {
    console.error('Error fetching languages:', err);
    res.status(500).json({ error: 'Failed to fetch languages', detail: err.message });
  }
}
