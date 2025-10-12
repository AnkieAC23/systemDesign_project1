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
    if(req.query.debug === '1'){
      // return minimal debug info to help diagnose deploy env
      return res.status(200).json({ proxiedStatus: r.status, proxiedOk: r.ok, sample: Array.isArray(json.genres)? json.genres.slice(0,5): json });
    }
    res.status(r.status || 200).send(JSON.stringify(json));
  } catch (err) {
    res.status(500).json({ error: 'failed to proxy genres', detail: err.message });
  }
};
