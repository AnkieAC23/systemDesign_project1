// client-side fetch options — no Authorization needed, proxy handles it
const options = { method: 'GET', headers: { accept: 'application/json' } };

// Elements
const genreContainer = document.getElementById('genres');
const decadeSelect = document.getElementById('decade');
const languageSelect = document.getElementById('language');
const regionSelect = document.getElementById('region');
const adultCheckbox = document.getElementById('adult');
const applyBtn = document.getElementById('apply');
const shuffleBtn = document.getElementById('shuffle');
const resetBtn = document.getElementById('reset');
const statusEl = document.getElementById('status');

const movieCard = document.getElementById('movie');
const posterImg = document.getElementById('poster');
const titleEl = document.getElementById('title');
const overviewEl = document.getElementById('overview');
const metaEl = document.getElementById('meta');

// State
let lastResults = [];
let filtersApplied = false;
let shuffledPool = [];
let poolIndex = 0;
let lastShownId = null;

function setStatus(msg) {
  statusEl.textContent = msg || '';
}

// ------------------ FETCH & POPULATE ------------------

async function fetchGenres() {
  try {
    const res = await fetch('/api/genres', options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    populateGenres(data.genres || []);
  } catch (e) {
    console.error('Failed to fetch genres', e);
  }
}

function populateGenres(genres) {
  genreContainer.innerHTML = '';

  // "Any" chip
  const anyLabel = document.createElement('label');
  anyLabel.className = 'genre-chip any-chip';
  const anyInput = document.createElement('input');
  anyInput.type = 'checkbox';
  anyInput.checked = true;
  const anySpan = document.createElement('span');
  anySpan.textContent = 'Any';
  anyLabel.append(anyInput, anySpan);
  genreContainer.appendChild(anyLabel);

  // Other genres
  genres.forEach(g => {
    const label = document.createElement('label');
    label.className = 'genre-chip';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.value = g.id;
    const span = document.createElement('span');
    span.textContent = g.name;
    label.append(input, span);
    genreContainer.appendChild(label);
  });

  // Toggle logic
  genreContainer.addEventListener('change', (e) => {
    const target = e.target;
    if (!target) return;

    if (target.checked && target.parentElement.classList.contains('any-chip')) {
      document.querySelectorAll('#genres input:not(.any-chip input)').forEach(i => i.checked = false);
    } else if (target.value) {
      anyInput.checked = false;
      if (!Array.from(document.querySelectorAll('#genres input:not(.any-chip input)')).some(i => i.checked)) {
        anyInput.checked = true;
      }
    }

    filtersApplied = false;
    setStatus('Changes ready — click Apply to enable Shuffle');
  });

  populateDecades();
}

function populateDecades() {
  const currentYear = new Date().getFullYear();
  decadeSelect.innerHTML = '';
  const any = document.createElement('option'); any.value = ''; any.textContent = 'Any'; decadeSelect.appendChild(any);

  for (let y = Math.floor(currentYear / 10) * 10; y >= 1900; y -= 10) {
    const opt = document.createElement('option');
    opt.value = y;
    opt.textContent = `${y}s`;
    decadeSelect.appendChild(opt);
  }
}

async function fetchLanguages() {
  try {
    const res = await fetch('/api/languages', options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();          // TMDB returns an array
    populateLanguages(data);                // pass directly
  } catch (e) {
    console.error('Failed to fetch languages', e);
  }
}

function populateLanguages(list) {
  while(languageSelect.options.length > 1) languageSelect.remove(1);

  list.sort((a,b) => (a.english_name||'').localeCompare(b.english_name||''));

  const enIdx = list.findIndex(l => l.iso_639_1 === 'en');
  if (enIdx > -1) {
    const en = list.splice(enIdx,1)[0];
    const opt = document.createElement('option');
    opt.value = en.iso_639_1;
    opt.textContent = en.english_name;
    languageSelect.appendChild(opt);
    const sep = document.createElement('option'); sep.disabled = true; sep.textContent = '──────────'; languageSelect.appendChild(sep);
  }

  list.forEach(l => {
    const opt = document.createElement('option');
    opt.value = l.iso_639_1;
    opt.textContent = l.english_name;
    languageSelect.appendChild(opt);
  });
}

async function fetchCountries() {
  try {
    const res = await fetch('/api/countries', options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();          // TMDB returns an array
    populateCountries(data);                // pass directly
  } catch (e) {
    console.error('Failed to fetch countries', e);
  }
}

function populateCountries(list) {
  while(regionSelect.options.length > 1) regionSelect.remove(1);
  list.sort((a,b) => (a.english_name||'').localeCompare(b.english_name||''));

  ['CA','US'].forEach(code => {
    const idx = list.findIndex(c => c.iso_3166_1 === code);
    if(idx > -1){
      const c = list.splice(idx,1)[0];
      const opt = document.createElement('option');
      opt.value = c.iso_3166_1;
      opt.textContent = c.english_name;
      regionSelect.appendChild(opt);
    }
  });

  if(list.length) { const sep = document.createElement('option'); sep.disabled = true; sep.textContent = '──────────'; regionSelect.appendChild(sep); }

  list.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.iso_3166_1;
    opt.textContent = c.english_name;
    regionSelect.appendChild(opt);
  });
}

// ------------------ DISCOVER & SHUFFLE ------------------

function buildDiscoverUrl(page=1) {
  const params = new URLSearchParams();
  params.set('page', page);
  params.set('sort_by','popularity.desc');

  const selectedGenres = Array.from(document.querySelectorAll('#genres input:checked')).map(i => i.value).filter(Boolean);
  if(selectedGenres.length) params.set('with_genres', selectedGenres.join(','));

  const decade = decadeSelect.value;
  if(decade) { params.set('primary_release_date.gte', `${decade}-01-01`); params.set('primary_release_date.lte', `${parseInt(decade)+9}-12-31`); }

  if(languageSelect.value) params.set('with_original_language', languageSelect.value);
  if(regionSelect.value) { params.set('with_production_countries', regionSelect.value); params.set('region', regionSelect.value); }

  params.set('include_adult', adultCheckbox.checked ? 'true' : 'false');

  return `/api/discover?${params.toString()}`;
}

async function fetchMovies() {
  try {
    const res = await fetch(buildDiscoverUrl(), options);  // /api/discover?...
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return data.results || [];        // TMDB returns { results: [...] }
  } catch (e) {
    console.error('Failed to fetch movies', e);
    return [];
  }
}

function shuffleArray(arr){
  const a = arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}

function renderMovie(movie){
  if(!movie) { movieCard.classList.add('hidden'); setStatus('No movie found'); return; }

  titleEl.textContent = movie.title || movie.name || 'Untitled';
  overviewEl.textContent = movie.overview || 'No description available';
  metaEl.innerHTML = '';

  if(movie.release_date){
    const y = document.createElement('span'); y.className='badge'; y.textContent = movie.release_date.split('-')[0]; metaEl.appendChild(y);
  }
  if(movie.original_language){
    const l = document.createElement('span'); l.className='badge lang'; l.textContent = movie.original_language.toUpperCase(); metaEl.appendChild(l);
  }

  if(movie.poster_path){
    posterImg.src = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;
    posterImg.alt = movie.title+' poster';
  } else {
    posterImg.src=''; posterImg.alt='No poster available';
  }

  movieCard.classList.remove('hidden');
  setStatus('');
}

async function shuffleMovie(){
  if(lastResults.length){
    if(!shuffledPool.length || poolIndex>=shuffledPool.length){
      shuffledPool = shuffleArray(lastResults);
      poolIndex=0;
      if(shuffledPool.length>1 && lastShownId===shuffledPool[0].id){
        [shuffledPool[0],shuffledPool[1]]=[shuffledPool[1],shuffledPool[0]];
      }
    }
    const movie = shuffledPool[poolIndex++];
    lastShownId = movie.id;
    renderMovie(movie);
    return;
  }

 const randomPage = Math.floor(Math.random() * 5) + 1;
const results = await fetchMovies(randomPage);  // results already array
if (results && results.length) {
  lastResults = results;
  shuffledPool = shuffleArray(lastResults);
  poolIndex = 0;
  if (shuffledPool.length > 1 && lastShownId === shuffledPool[0].id) {
    [shuffledPool[0], shuffledPool[1]] = [shuffledPool[1], shuffledPool[0]];
  }
  const movie = shuffledPool[poolIndex++];
  lastShownId = movie.id;
  renderMovie(movie);
} else {
  renderMovie(null);
}
}

// ------------------ BUTTONS ------------------

applyBtn.addEventListener('click', ()=>{
  lastResults = [];
  filtersApplied = true;
  setStatus('Filters applied. Click Shuffle to retrieve a movie.');
});

resetBtn.addEventListener('click', ()=>{
  document.querySelectorAll('#genres input').forEach(i => i.checked = i.parentElement.classList.contains('any-chip'));
  decadeSelect.value='';
  languageSelect.value='';
  regionSelect.value='';
  adultCheckbox.checked=false;

  lastResults=[];
  shuffledPool=[];
  poolIndex=0;
  filtersApplied=false;
  movieCard.classList.add('hidden');
  setStatus('Filters reset. Choose filters, Apply, then Shuffle.');
});

shuffleBtn.addEventListener('click', async ()=>{
  if(!filtersApplied){ setStatus('Please apply filters first (click Apply)'); return; }
  await shuffleMovie();
});

// ------------------ INITIAL LOAD ------------------

fetchGenres().then(()=> setStatus('Choose filters, Apply, then Shuffle'));
fetchLanguages();
fetchCountries();
