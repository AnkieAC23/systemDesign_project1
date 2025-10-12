const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJhNGFmY2JiNmMyYjcwNDc1NjkzZjA0NjdjODZjODA0NCIsIm5iZiI6MTc1NzYxMTIwMS42Mywic3ViIjoiNjhjMzA0YzFiNzBjODI1ODFiOWMxYjE5Iiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.W-br9Zrp348sRs-O6ka5d4Hnhn-N_0Ok3CYEUriflC4'
  }
};

// Elements
const genreSelect = document.getElementById('genre');
const yearInput = document.getElementById('year');
const languageSelect = document.getElementById('language');
const regionSelect = document.getElementById('region');
const adultCheckbox = document.getElementById('adult');
const applyBtn = document.getElementById('apply');
const shuffleBtn = document.getElementById('shuffle');
const statusEl = document.getElementById('status');

const movieCard = document.getElementById('movie');
const posterImg = document.getElementById('poster');
const titleEl = document.getElementById('title');
const overviewEl = document.getElementById('overview');
const metaEl = document.getElementById('meta');

let lastResults = [];

function setStatus(msg){
  statusEl.textContent = msg || '';
}

async function fetchGenres(){
  setStatus('Loading genres...');
  try{
    const res = await fetch('https://api.themoviedb.org/3/genre/movie/list?language=en-US', options);
    const data = await res.json();
    populateGenres(data.genres || []);
    setStatus('');
  }catch(e){
    console.error(e);
    setStatus('Failed to load genres');
  }
}

function populateGenres(genres){
  genres.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g.id;
    opt.textContent = g.name;
    genreSelect.appendChild(opt);
  });
}

function buildDiscoverUrl(page=1){
  const base = 'https://api.themoviedb.org/3/discover/movie';
  const params = new URLSearchParams();
  params.set('page', page);
  params.set('sort_by', 'popularity.desc');
  if(genreSelect.value) params.set('with_genres', genreSelect.value);
  if(yearInput.value) params.set('primary_release_year', yearInput.value);
  if(languageSelect.value) params.set('with_original_language', languageSelect.value);
  if(regionSelect.value) params.set('region', regionSelect.value);
  params.set('include_adult', adultCheckbox.checked ? 'true' : 'false');
  return `${base}?${params.toString()}`;
}

async function fetchMovies(page=1){
  setStatus('Searching movies...');
  try{
    const url = buildDiscoverUrl(page);
    const res = await fetch(url, options);
    const data = await res.json();
    return data;
  }catch(e){
    console.error(e);
    setStatus('Failed to fetch movies');
    return null;
  }
}

function pickRandomFromResults(results){
  if(!results || results.length===0) return null;
  const idx = Math.floor(Math.random()*results.length);
  return results[idx];
}

function renderMovie(movie){
  if(!movie){
    movieCard.classList.add('hidden');
    setStatus('No movie found');
    return;
  }
  titleEl.textContent = movie.title || movie.name || 'Untitled';
  overviewEl.textContent = movie.overview || 'No description available.';
  const meta = [];
  if(movie.release_date) meta.push(movie.release_date.split('-')[0]);
  if(movie.original_language) meta.push(movie.original_language.toUpperCase());
  metaEl.textContent = meta.join(' • ');
  if(movie.poster_path){
    posterImg.src = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
    posterImg.alt = movie.title + ' poster';
  }else{
    posterImg.src = '';
    posterImg.alt = 'No poster available';
  }
  movieCard.classList.remove('hidden');
  setStatus('');
}

async function shuffleMovie(){
  setStatus('Shuffling...');
  // If we have cached results, pick from them first. otherwise fetch page 1..5 randomly
  if(lastResults && lastResults.length>0){
    const movie = pickRandomFromResults(lastResults);
    renderMovie(movie);
    return;
  }
  // fetch a few pages to get variety
  const randomPage = Math.floor(Math.random()*5)+1; // 1-5
  const data = await fetchMovies(randomPage);
  if(data && data.results){
    lastResults = data.results;
    const movie = pickRandomFromResults(data.results);
    renderMovie(movie);
  }else{
    renderMovie(null);
  }
}

applyBtn.addEventListener('click', async ()=>{
  // clear cache and fetch fresh
  lastResults = [];
  await shuffleMovie();
});

shuffleBtn.addEventListener('click', async ()=>{
  await shuffleMovie();
});

// initial load
fetchGenres().then(()=>{
  // automatically run one initial shuffle
  shuffleMovie();
});

