export default async function handler(req, res) {
  try {
    const token = process.env.TMDB_TOKEN;

    if (!token) {
      return res.status(500).json({ error: 'Missing TMDB_TOKEN environment variable' });
    }

    const response = await fetch('https://api.themoviedb.org/3/genre/movie/list?language=en-US', {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    // Debug mode
    if (req.query.debug === '1') {
      return res.status(200).json({
        proxiedStatus: response.status,
        proxiedOk: response.ok,
        sample: Array.isArray(data.genres) ? data.genres.slice(0, 5) : data,
      });
    }

    res.status(response.status).json(data);

  } catch (err) {
    console.error('Error fetching genres:', err);
    res.status(500).json({ error: 'Failed to fetch genres', detail: err.message });
  }
}
