const fetch = require('node-fetch');

module.exports = async (req, res) => {
  const token = process.env.TMDB_TOKEN || '';
  try {
    const r = await fetch('https://api.themoviedb.org/3/genre/movie/list?language=en-US', {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    const json = await r.json();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(r.status || 200).send(JSON.stringify(json));
  } catch (err) {
    res.status(500).json({ error: 'failed to proxy genres', detail: err.message });
  }
};
