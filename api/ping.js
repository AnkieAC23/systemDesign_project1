module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.status(200).json({ ok: true, time: new Date().toISOString(), note: 'ping from serverless function' });
};
