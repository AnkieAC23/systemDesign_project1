require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static client files
app.use(express.static(path.join(__dirname)));
app.use(cors());

const TMDB_BASE = 'https://api.themoviedb.org/3';
const AUTH = process.env.TMDB_BEARER || '';

if(!AUTH){
  console.warn('TMDB_BEARER not set in environment; proxy requests will fail until it is configured.');
}

// Proxy helper
async function proxyFetch(req, res, targetPath){
  try{
    const url = `${TMDB_BASE}${targetPath}${req.url.includes('?') ? '' : req.url}`;
    const upstream = await fetch(url, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${AUTH}`
      }
    });
    const body = await upstream.text();
    res.status(upstream.status);
    res.send(body);
  }catch(err){
    console.error('Proxy error', err);
    res.status(502).json({error:'Bad upstream response'});
  }
}

// Proxy routes for the TMDB endpoints used by the client
app.get('/api/genre/movie/list', (req,res)=> proxyFetch(req,res,'/genre/movie/list'));
app.get('/api/configuration/languages', (req,res)=> proxyFetch(req,res,'/configuration/languages'));
app.get('/api/configuration/countries', (req,res)=> proxyFetch(req,res,'/configuration/countries'));
app.get('/api/discover/movie', (req,res)=> proxyFetch(req,res,'/discover/movie'));
app.get('/api/movie/:id', (req,res)=> proxyFetch(req,res,`/movie/${req.params.id}`));

app.listen(PORT, ()=> console.log(`Server listening on http://localhost:${PORT}`));
