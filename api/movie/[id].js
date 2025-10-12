const fetch = require('node-fetch');

module.exports = async (req, res) => {
  const token = process.env.TMDB_TOKEN || '';
  const id = req.query.id || req.url.split('/').pop();
  try {
    const r = await fetch(`https://api.themoviedb.org/3/movie/${id}`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    const json = await r.json();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Access-Control-Allow-Origin', '*');
    if(req.query.debug === '1'){
      return res.status(200).json({ proxiedStatus: r.status, proxiedOk: r.ok, sampleKeys: Object.keys(json).slice(0,8) });
    }
    res.status(r.status || 200).send(JSON.stringify(json));
  } catch (err) {
    res.status(500).json({ error: 'failed to proxy movie details', detail: err.message });
  }
};
