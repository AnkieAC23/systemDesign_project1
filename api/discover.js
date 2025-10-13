export default async function handler(req, res) {
  try {
    const query = new URLSearchParams(req.query).toString();
    const resp = await fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${process.env.TMDB_API_KEY}&${query}`);
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
}
