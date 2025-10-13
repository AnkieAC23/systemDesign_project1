export default async function handler(req, res) {
  try {
    const { id } = req.query;
    const resp = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${process.env.TMDB_API_KEY}`);
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch movie details' });
  }
}
