export default async function handler(req, res) {
  try {
    const response = await fetch(
      `https://api.themoviedb.org/3/genre/movie/list?language=en-US`,
      {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${process.env.TMDB_TOKEN}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`TMDB responded with ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    console.error('Error fetching genres:', err);
    res.status(500).json({ error: 'Failed to fetch genres' });
  }
}
