export default async function handler(req, res) {
  try {
    const { id } = req.query; // Next.js style dynamic route
    const resp = await fetch(`https://api.themoviedb.org/3/movie/${id}`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`
      }
    });
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch movie details', details: err.message });
  }
}
