export default async function handler(req, res) {
  try {
    const resp = await fetch(`https://api.themoviedb.org/3/configuration/languages?api_key=${process.env.TMDB_API_KEY}`);
    const data = await resp.json();
    res.status(200).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch languages' });
  }
}
