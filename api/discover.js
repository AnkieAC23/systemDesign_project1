export default async function handler(req, res) {
  try {
    const token = process.env.TMDB_TOKEN;

    // Grab query parameters from frontend request
    const queryString = req.url.split('?')[1] || '';
    const tmdbUrl = `https://api.themoviedb.org/3/discover/movie?${queryString}`;

    const response = await fetch(tmdbUrl, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error('Error fetching discover results:', err);
    res.status(500).json({ error: 'Failed to discover movies', detail: err.message });
  }
}
