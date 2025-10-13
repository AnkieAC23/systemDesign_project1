export default async function handler(req, res) {
  const token = process.env.TMDB_TOKEN;
  try {
    // rebuild query using URLSearchParams to avoid malformed qs
    const incoming = new URL(req.url, `http://localhost`);
    const qs = incoming.search ? incoming.search : '';
    const url = `https://api.themoviedb.org/3/discover/movie${qs}`;
    const resp = await fetch(url, { headers: { Accept: 'application/json', Authorization: `Bearer ${token || ''}` } });
    if(!resp.ok){
      const text = await resp.text();
      return res.status(resp.status).json({ error: 'TMDB error', status: resp.status, body: text });
    }
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch discover results', detail: err.message });
  }
}
