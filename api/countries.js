export default async function handler(req, res) {
  try {
    const token = process.env.TMDB_TOKEN;
    const response = await fetch('https://api.themoviedb.org/3/configuration/countries', {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    console.error('Error fetching countries:', err);
    res.status(500).json({ error: 'Failed to fetch countries', detail: err.message });
  }
}
