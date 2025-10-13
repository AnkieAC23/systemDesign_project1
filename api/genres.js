export default async function handler(req, res) {
  try {
    const resp = await fetch('https://corsproxy.io/?url=https://api.themoviedb.org/3/genre/movie/list?language=en-US', {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${process.env.TMDB_TOKEN}`
      }
    });
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch genres', details: err.message });
  }
}
