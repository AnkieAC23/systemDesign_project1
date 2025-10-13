export default async function handler(req, res) {
  try {
    const query = req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '';
    const resp = await fetch(`https://api.themoviedb.org/3/discover/movie${query}`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`
      }
    });
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch discover results', details: err.message });
  }
}
