export default async function handler(req, res) {
  const { id } = req.query;
  const token = process.env.TMDB_TOKEN;
  try {
    const resp = await fetch(`https://api.themoviedb.org/3/movie/${id}`, { headers: { Accept: 'application/json', Authorization: `Bearer ${token || ''}` } });
    if(!resp.ok){
      const text = await resp.text();
      return res.status(resp.status).json({ error: 'TMDB error', status: resp.status, body: text });
    }
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch movie details', detail: err.message });
  }
}
