const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJhNGFmY2JiNmMyYjcwNDc1NjkzZjA0NjdjODZjODA0NCIsIm5iZiI6MTc1NzYxMTIwMS42Mywic3ViIjoiNjhjMzA0YzFiNzBjODI1ODFiOWMxYjE5Iiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.W-br9Zrp348sRs-O6ka5d4Hnhn-N_0Ok3CYEUriflC4'
  }
};

// Elements
const genreSelect = document.getElementById('genre');
const genresContainer = document.getElementById('genres');
const decadeSelect = document.getElementById('decade');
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
  // render genres as selectable chips/checkboxes
  genresContainer.innerHTML = '';
  genres.forEach(g => {
    const label = document.createElement('label');
    label.className = 'genre-chip';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = g.id;
    input.name = 'genre';
    const span = document.createElement('span');
    span.textContent = g.name;
    label.appendChild(input);
    label.appendChild(span);
    genresContainer.appendChild(label);
  });
  populateDecades();
}

function populateDecades(){
  // create decades from 1900 to current decade
  const currentYear = new Date().getFullYear();
  const start = 1900;
  const decades = [];
  for(let y = start; y <= currentYear; y += 10){
    decades.push(y);
  }
  decadeSelect.innerHTML = '';
  const any = document.createElement('option'); any.value = ''; any.textContent = 'Any'; decadeSelect.appendChild(any);
  decades.reverse().forEach(d => {
    const opt = document.createElement('option');
    opt.value = d; // store start year
    opt.textContent = d + 's';
    decadeSelect.appendChild(opt);
  });
}

async function fetchLanguages(){
  try{
    const res = await fetch('https://api.themoviedb.org/3/configuration/languages', options);
    const data = await res.json();
    populateLanguages(data || []);
  }catch(e){
    console.error('Failed to fetch languages', e);
  }
}

function populateLanguages(list){
  // list items have {iso_639_1, english_name, name}
  // clear existing (but keep the first "Any" option)
  while(languageSelect.options.length > 1){ languageSelect.remove(1); }

  // normalize and sort remaining alphabetically by english_name
  const items = (list || []).slice();
  items.sort((a,b)=> (a.english_name||'').localeCompare(b.english_name||''));

  // extract English (iso 'en') if present and place it first after 'Any'
  const enIdx = items.findIndex(l => ((l.iso_639_1||'').toLowerCase() === 'en') || ((l.english_name||'').toLowerCase() === 'english'));
  if(enIdx > -1){
    const en = items.splice(enIdx,1)[0];
    const opt = document.createElement('option');
    opt.value = en.iso_639_1 || en.iso_639_2 || '';
    opt.textContent = en.english_name || en.name || opt.value;
    languageSelect.appendChild(opt);

    // add a disabled separator to visually separate priority languages
    const sep = document.createElement('option');
    sep.textContent = '──────────';
    sep.disabled = true;
    sep.className = 'separator';
    languageSelect.appendChild(sep);
  }

  // append the rest
  items.forEach(l => {
    const opt = document.createElement('option');
    opt.value = l.iso_639_1 || l.iso_639_2 || '';
    opt.textContent = l.english_name || l.name || opt.value;
    languageSelect.appendChild(opt);
  });
}

async function fetchCountries(){
  try{
    const res = await fetch('https://api.themoviedb.org/3/configuration/countries', options);
    const data = await res.json();
    populateCountries(data || []);
  }catch(e){
    console.error('Failed to fetch countries', e);
  }
}

function populateCountries(list){
  // list items have {iso_3166_1, english_name}
  // clear existing (but keep the first "Any" option)
  while(regionSelect.options.length > 1){ regionSelect.remove(1); }

  const items = (list || []).slice();
  // sort alphabetically by english_name
  items.sort((a,b)=> (a.english_name||'').localeCompare(b.english_name||''));

  // helper to pull by code case-insensitively
  function pullByCode(code){
    const idx = items.findIndex(c => ((c.iso_3166_1||'').toUpperCase() === (code||'').toUpperCase()));
    return idx > -1 ? items.splice(idx,1)[0] : null;
  }

  // Priority: Canada (CA) then United States (US)
  const ca = pullByCode('CA');
  const us = pullByCode('US');
  if(ca){
    const opt = document.createElement('option');
    opt.value = ca.iso_3166_1 || '';
    opt.textContent = ca.english_name || opt.value;
    regionSelect.appendChild(opt);
  }
  if(us){
    const opt = document.createElement('option');
    opt.value = us.iso_3166_1 || '';
    opt.textContent = us.english_name || opt.value;
    regionSelect.appendChild(opt);
  }

  // if we added any priority items, add a disabled separator
  if(ca || us){
    const sep = document.createElement('option');
    sep.textContent = '──────────';
    sep.disabled = true;
    sep.className = 'separator';
    regionSelect.appendChild(sep);
  }

  // append the rest
  items.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.iso_3166_1 || '';
    opt.textContent = c.english_name || opt.value;
    regionSelect.appendChild(opt);
  });
}

function buildDiscoverUrl(page=1){
  const base = 'https://api.themoviedb.org/3/discover/movie';
  const params = new URLSearchParams();
  params.set('page', page);
  params.set('sort_by', 'popularity.desc');

  // collect selected genres (checkboxes)
  const selectedGenres = Array.from(document.querySelectorAll('input[name="genre"]:checked')).map(i => i.value);
  if(selectedGenres.length>0) params.set('with_genres', selectedGenres.join(','));

  // decade filter -> primary_release_date.gte and lte
  const decade = decadeSelect.value;
  if(decade){
    const start = parseInt(decade,10);
    const end = start + 9;
    params.set('primary_release_date.gte', `${start}-01-01`);
    params.set('primary_release_date.lte', `${end}-12-31`);
  }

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

// also load languages and countries
fetchLanguages();
fetchCountries();

