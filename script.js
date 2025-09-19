const options = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJhNGFmY2JiNmMyYjcwNDc1NjkzZjA0NjdjODZjODA0NCIsIm5iZiI6MTc1NzYxMTIwMS42Mywic3ViIjoiNjhjMzA0YzFiNzBjODI1ODFiOWMxYjE5Iiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.W-br9Zrp348sRs-O6ka5d4Hnhn-N_0Ok3CYEUriflC4'
  }
};

fetch('https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc', options)
  .then(res => res.json())
  .then(res => console.log(res))
  .catch(err => console.error(err));