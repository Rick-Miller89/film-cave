let currentMovies = [];

function displayMovies(movies) {
  const movieCards = movies.map((movie) => {
    let poster = movie.Poster;

    if (!poster || poster === "N/A") {
      poster = "assets/poster-unavailable.png";
    }
    return `
      <div class="movie__card">
        <img src="${poster}" alt="${movie.Title}">
        <h2>${movie.Title}</h2>
        <p>${movie.Year}</p>
      </div>
    `;
  });
  const movieHTML = movieCards.join("");
  document.getElementById("movieResults").innerHTML = movieHTML;
}

let featuredMovieData = [];

const featuredMovies = [
  "The Matrix",
  "The Matrix Reloaded",
  "The Matrix Revolutions",
];

Promise.all(
  featuredMovies.map((title) => {
    const url = `/api/search?t=${encodeURIComponent(title)}`;
    return fetch(url).then((response) => response.json());
  }),
).then((movies) => {
  featuredMovieData = movies;
  displayMovies(movies);
});

const searchInput = document.getElementById("searchInput");
const submitButton = document.getElementById("submitButton");
const searchStatus = document.getElementById("searchStatus");
const sortSelect = document.getElementById("sortSelect");
const loadingSpinner = document.getElementById("loadingSpinner");

sortSelect.addEventListener("change", () => {
  const sortValue = sortSelect.value;
  const sortedMovies = [...currentMovies];
  if (sortValue === "az") {
    sortedMovies.sort((a, b) => a.Title.localeCompare(b.Title));
  }
  if (sortValue === "za") {
    sortedMovies.sort((a, b) => b.Title.localeCompare(a.Title));
  }
  if (sortValue === "newest") {
    sortedMovies.sort((a, b) => Number(b.Year) - Number(a.Year));
  }
  if (sortValue === "oldest") {
    sortedMovies.sort((a, b) => Number(a.Year) - Number(b.Year));
  }
  displayMovies(sortedMovies);
});

submitButton.addEventListener("click", (event) => {
  event.preventDefault();

  const searchTerm = searchInput.value.trim();

  searchStatus.textContent = ""; // Clears previous status message

  if (!searchTerm) {
    searchStatus.textContent = "Please enter a search term.";
    return;
  }

  const url = `/api/search?s=${encodeURIComponent(searchTerm)}`;

  loadingSpinner.style.display = "block";

  const minimumLoadingTime = new Promise((resolve) => {
    setTimeout(resolve, 500);
  });
  requestAnimationFrame(() => {
    Promise.all([
      fetch(url).then((response) => response.json()),
      minimumLoadingTime,
    ])
      .then(([data]) => {
        currentMovies = data.Search;
        if (data.Response === "False") {
          searchStatus.textContent = "No movies found. Try another search!";
          document.getElementById("movieResults").innerHTML = "";
          return;
        }
        const movieCards = data.Search.map((movie) => {
          return `
        <div class= "movie__card">
         <img src="${movie.Poster}" alt="${movie.Title}"
           onerror="this.onerror=null; this.src='assets/poster-unavailable.png'">
         <h2>${movie.Title}</h2>
         <p>${movie.Year}</p>
        </div>
        `;
        });

        const movieHTML = movieCards.join("");
        document.getElementById("movieResults").innerHTML = movieHTML;
      })
      .finally(() => {
        loadingSpinner.style.display = "none";
      });
  });
});

  searchInput.addEventListener("input", () => {
  if (searchInput.value.trim() === "") {
    displayMovies(featuredMovieData);
    searchStatus.textContent = "Search for a movie to get started.";
  }
});
