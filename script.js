// client-side fetch options (no Authorization header) — API requests are proxied through the server
const options = {
  method: 'GET',
  headers: {
    accept: 'application/json'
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
const resetBtn = document.getElementById('reset');
const statusEl = document.getElementById('status');

const movieCard = document.getElementById('movie');
const posterImg = document.getElementById('poster');
const titleEl = document.getElementById('title');
const overviewEl = document.getElementById('overview');
const metaEl = document.getElementById('meta');

let lastResults = [];
let filtersApplied = false;
let shuffledPool = [];
let poolIndex = 0;
let lastShownId = null;

function setStatus(msg){
  statusEl.textContent = msg || '';
}

async function fetchGenres(){
  setStatus('Loading genres...');
  try{
    const res = await fetch('/api/genres', options);
    let data;
    try{ data = await res.json(); }catch(err){
      const text = await res.text().catch(()=>'<no body>');
      console.error('Genres endpoint returned non-JSON:', res.status, text);
      setStatus('Failed to load genres (bad response)');
      return;
    }
    populateGenres(data.genres || []);
    setStatus('');
  }catch(e){
    console.error(e);
    setStatus('Failed to load genres');
  }
}

function populateGenres(genres){
  // render genres as selectable chips/checkboxes, with an 'Any' option at the start
  genresContainer.innerHTML = '';
  // Any chip
  const anyLabel = document.createElement('label');
  anyLabel.className = 'genre-chip any-chip';
  const anyInput = document.createElement('input');
  anyInput.type = 'checkbox';
  anyInput.value = '';
  anyInput.name = 'genre-any';
  anyInput.checked = true; // default
  const anySpan = document.createElement('span');
  anySpan.textContent = 'Any';
  anyLabel.appendChild(anyInput);
  anyLabel.appendChild(anySpan);
  genresContainer.appendChild(anyLabel);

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

  // handle toggling: if Any is checked, uncheck others; if any other checked, uncheck Any
  genresContainer.addEventListener('change', (e)=>{
    const target = e.target;
    if(!target) return;
    if(target.name === 'genre-any'){
      if(target.checked){
        // uncheck all others
        document.querySelectorAll('#genres input[name="genre"]').forEach(i=> i.checked = false);
      }
    }else if(target.name === 'genre'){
      if(target.checked){
        anyInput.checked = false;
      }else{
        // if none checked, re-check Any
        const anyChecked = Array.from(document.querySelectorAll('#genres input[name="genre"]')).some(i=>i.checked);
        if(!anyChecked) anyInput.checked = true;
      }
    }
    // because user changed selection, mark filters not applied until they press Apply
    filtersApplied = false;
    setStatus('Changes ready — click Apply to enable Shuffle');
  }, {passive:true});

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
    const res = await fetch('/api/languages', options);
    let data;
    try{ data = await res.json(); }catch(err){
      const text = await res.text().catch(()=>'<no body>');
      console.error('Languages endpoint returned non-JSON:', res.status, text);
      setStatus('Failed to load languages (bad response)');
      return;
    }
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
    const res = await fetch('/api/countries', options);
    let data;
    try{ data = await res.json(); }catch(err){
      const text = await res.text().catch(()=>'<no body>');
      console.error('Countries endpoint returned non-JSON:', res.status, text);
      setStatus('Failed to load countries (bad response)');
      return;
    }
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
  // proxy to server-side discover endpoint
  const base = '/api/discover';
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
  if(regionSelect.value){
    // Prefer stricter production-country filtering so results are produced in the selected country
    // This uses TMDB's with_production_countries parameter (ISO 3166-1 code)
    params.set('with_production_countries', regionSelect.value);
    // Keep region as well to help constrain release information by country
    params.set('region', regionSelect.value);
  }
  params.set('include_adult', adultCheckbox.checked ? 'true' : 'false');
  return `${base}?${params.toString()}`;
}

async function fetchMovies(page=1){
  setStatus('Searching movies...');
  try{
  const url = buildDiscoverUrl(page);
  const res = await fetch(url, options);
    const data = await res.json();
    // If a strict production-country filter is requested, double-check results
    const regionCode = regionSelect.value;
    if(regionCode && data && data.results && data.results.length>0){
      // check details for top results (limit to avoid many calls)
      const limit = Math.min(data.results.length, 20);
      const checks = data.results.slice(0, limit).map(r =>
        fetch(`/api/movie/${r.id}`, options)
          .then(resp => resp.json())
          .then(details => ({result: r, details}))
          .catch(() => null)
      );
      const checked = await Promise.all(checks);
      const filtered = (checked || []).reduce((acc, item) => {
        if(!item || !item.details) return acc;
        const prod = item.details.production_countries || [];
        const found = prod.some(p => (p.iso_3166_1||'').toUpperCase() === regionCode.toUpperCase());
        if(found) acc.push(item.result);
        return acc;
      }, []);

      if(filtered.length > 0){
        // replace results with filtered ones (we only validated up to 'limit')
        data.results = filtered;
      }
    }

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

function shuffleArray(arr){
  // Fisher-Yates
  const a = arr.slice();
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function renderMovie(movie){
  if(!movie){
    movieCard.classList.add('hidden');
    setStatus('No movie found');
    return;
  }
  // basic text
  titleEl.textContent = movie.title || movie.name || 'Untitled';
  overviewEl.textContent = movie.overview || 'No description available.';

  // ensure .header wrapper exists so CSS grid can place title and badges side-by-side
  const infoEl = movieCard.querySelector('.info');
  let header = infoEl.querySelector('.header');
  if(!header){
    header = document.createElement('div');
    header.className = 'header';
    // insert header before the overview paragraph
    infoEl.insertBefore(header, overviewEl);
  }
  // move the title and meta elements into the header (appendChild moves existing nodes)
  header.appendChild(titleEl);
  header.appendChild(metaEl);

  // year and language shown as separate badges for clarity
  metaEl.innerHTML = '';
  if(movie.release_date){
    const year = document.createElement('span');
    year.className = 'badge';
    year.textContent = movie.release_date.split('-')[0];
    metaEl.appendChild(year);
  }
  if(movie.original_language){
    const lang = document.createElement('span');
    lang.className = 'badge lang';
    lang.textContent = (movie.original_language||'').toUpperCase();
    metaEl.appendChild(lang);
  }

  // poster handling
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
  // Use a shuffled pool to avoid immediate repeats
  if(lastResults && lastResults.length>0){
    // ensure pool exists
    if(!shuffledPool || shuffledPool.length === 0 || poolIndex >= shuffledPool.length){
      shuffledPool = shuffleArray(lastResults);
      poolIndex = 0;
      // if first is same as lastShown, try to move it
      if(shuffledPool.length > 1 && lastShownId && shuffledPool[0].id === lastShownId){
        // swap first two
        [shuffledPool[0], shuffledPool[1]] = [shuffledPool[1], shuffledPool[0]];
      }
    }

    // pick next from pool
    const movie = shuffledPool[poolIndex++];
    lastShownId = movie && movie.id ? movie.id : lastShownId;
    renderMovie(movie);
    return;
  }

  // fetch a few pages to get variety
  const randomPage = Math.floor(Math.random()*5)+1; // 1-5
  const data = await fetchMovies(randomPage);
  if(data && data.results){
    lastResults = data.results;
    // build the pool and pick first non-repeating
    shuffledPool = shuffleArray(lastResults);
    poolIndex = 0;
    if(shuffledPool.length > 1 && lastShownId && shuffledPool[0].id === lastShownId){
      [shuffledPool[0], shuffledPool[1]] = [shuffledPool[1], shuffledPool[0]];
    }
    const movie = shuffledPool[poolIndex++];
    lastShownId = movie && movie.id ? movie.id : lastShownId;
    renderMovie(movie);
  }else{
    renderMovie(null);
  }
}

applyBtn.addEventListener('click', async ()=>{
  // mark filters applied and clear cached results
  lastResults = [];
  filtersApplied = true;
  setStatus('Filters applied. Click Shuffle to retrieve a movie.');
});

function resetFilters(){
  // reset genres: check Any and uncheck others
  const any = document.querySelector('#genres input[name="genre-any"]');
  if(any) any.checked = true;
  document.querySelectorAll('#genres input[name="genre"]').forEach(i=> i.checked = false);

  // reset decade
  if(decadeSelect) decadeSelect.value = '';

  // reset language/region/adult
  if(languageSelect) languageSelect.value = '';
  if(regionSelect) regionSelect.value = '';
  if(adultCheckbox) adultCheckbox.checked = false;

  // clear state
  lastResults = [];
  shuffledPool = [];
  poolIndex = 0;
  filtersApplied = false;

  // hide movie
  movieCard.classList.add('hidden');
  setStatus('Filters reset. Choose filters and click Apply, then Shuffle.');
}

resetBtn.addEventListener('click', ()=>{
  resetFilters();
});

shuffleBtn.addEventListener('click', async ()=>{
  if(!filtersApplied){
    setStatus('Please apply filters first (click Apply) before shuffling.');
    return;
  }
  await shuffleMovie();
});

// initial load
fetchGenres().then(()=>{
  // DO NOT auto-shuffle: wait for user to apply filters and shuffle
  setStatus('Choose filters and click Apply, then Shuffle to see a movie.');
});

// also load languages and countries
fetchLanguages();
fetchCountries();

