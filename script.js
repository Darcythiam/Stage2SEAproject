// STATE

//track what the user has selected
let activeDecade = "all";      // Current decade filter ('all', '70s', '80s', etc.)
let activeGenre = "all";       // Current genre filter ('all' or specific genre string)
let activeSort = "default";    // Current sort method
let searchQuery = "";          // Current search input value (lowercase for case-insensitive matching)

//Working copy of albums array (allows for modifications like removeLastCard)
let displayAlbums = [...albums];

// INITIALIZATION

//Wait for DOM to be fully loaded before setting up the page
document.addEventListener("DOMContentLoaded", () => {
  populateGenreDropdown();  // Fill genre filter options from album data
  updateStats();            // Update header statistics (total albums, decades, genres)
  bindEvents();             // Attach all event listeners
  renderCards();            // Render the initial album grid
});

// GENRE DROPDOWN POPULATION

//Extracts unique genres from albums and adds them as options to the genre select dropdown

function populateGenreDropdown() {
  // Get unique genres, sort alphabetically
  const genres = [...new Set(albums.map((a) => a.genre))].sort();
  const select = document.getElementById("genre-select");

  // Append each genre as an option
  genres.forEach((g) => {
    const opt = document.createElement("option");
    opt.value = g;
    opt.textContent = g;
    select.appendChild(opt);
  });
}

// EVENTS

//Sets up all interactive event listeners

function bindEvents() {
  const searchInput = document.getElementById("search-input");

  //Real-time search as user types
  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    //Show/hide clear button based on whether there's text to clear
    document.getElementById("clear-search").style.display =
      searchQuery ? "block" : "none";
    renderCards();  // Re-render with new search term
  });

  //Clear search button functionality
  document.getElementById("clear-search").addEventListener("click", () => {
    searchQuery = "";
    searchInput.value = "";
    document.getElementById("clear-search").style.display = "none";
    renderCards();
  });

  //Decade filter pills
  document.getElementById("decade-filters").addEventListener("click", (e) => {
    if (!e.target.matches(".pill")) return;  // Only handle pill clicks

    //Remove active class from all pills
    document.querySelectorAll(".pill").forEach((p) =>
      p.classList.remove("active")
    );

    //Activate clicked pill and update filter state
    e.target.classList.add("active");
    activeDecade = e.target.dataset.decade;
    renderCards();
  });

  //Genre dropdown change handler
  document.getElementById("genre-select").addEventListener("change", (e) => {
    activeGenre = e.target.value;
    renderCards();
  });

  // Sort dropdown change handler
  document.getElementById("sort-select").addEventListener("change", (e) => {
    activeSort = e.target.value;
    renderCards();
  });

  // Reset button - clears all filters at once
  document.getElementById("reset-btn").addEventListener("click", resetAllFilters);

  // Modal close handlers
  document.getElementById("modal-close").addEventListener("click", closeTracksModal);
  document.getElementById("modal-backdrop").addEventListener("click", closeTracksModal);

  // Pressing Escape key closes the modal
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeTracksModal();
    }
  });
}

// FILTERING AND SORTING LOGIC

//Returns a new array of albums filtered and sorted according to current UI state
function getFilteredAlbums() {
  let result = [...displayAlbums];  // Start with working copy (allows removal)

  //Apply search filter (title OR artist contains search query)
  if (searchQuery) {
    result = result.filter(
      (a) =>
        a.title.toLowerCase().includes(searchQuery) ||
        a.artist.toLowerCase().includes(searchQuery)
    );
  }

  //Apply decade filter
  if (activeDecade !== "all") {
    result = result.filter((a) => a.decade === activeDecade);
  }

  //Apply genre filter
  if (activeGenre !== "all") {
    result = result.filter((a) => a.genre === activeGenre);
  }

  //Apply sorting
  const sorters = {
    "year-asc": (a, b) => a.year - b.year,
    "year-desc": (a, b) => b.year - a.year,
    "rating-desc": (a, b) => b.rating - a.rating,
    "artist-asc": (a, b) => a.artist.localeCompare(b.artist),
  };

  if (sorters[activeSort]) {
    result.sort(sorters[activeSort]);
  }

  return result;
}

// RENDERING

// Main render function: updates the entire card grid based on current filters
function renderCards() {
  const container = document.getElementById("card-container");
  const emptyState = document.getElementById("empty-state");
  const filtered = getFilteredAlbums();

  // Update results count text with proper pluralization
  document.getElementById("results-count").textContent =
    filtered.length === 0
      ? "No results"
      : `${filtered.length} album${filtered.length !== 1 ? "s" : ""} found`;

  // Clear the container
  container.innerHTML = "";

  // Show empty state if no results
  if (filtered.length === 0) {
    emptyState.style.display = "flex";
    return;
  }

  emptyState.style.display = "none";

  // Clone the hidden template card for each album
  const templateCard = document.querySelector(".card");

  filtered.forEach((album, i) => {
    const card = templateCard.cloneNode(true);
    editCardContent(card, album);
    // Staggered animation delay for visual polish
    card.style.animationDelay = `${i * 40}ms`;
    container.appendChild(card);
  });
}

// CARD CONTENT POPULATION

// Fills a cloned card template with actual album data
function editCardContent(card, album) {
  card.style.display = "block";

  // Set album title
  card.querySelector("h2").textContent = album.title;

  // Set album cover image with fallback
  const img = card.querySelector("img");
  img.src = album.cover;
  img.alt = `${album.title} cover`;

  // Fallback image if the provided cover URL fails to load
  img.onerror = () => {
    img.src = `https://placehold.co/300x300/1a1a2e/e0e0ff?text=${encodeURIComponent(
      album.title
    )}`;
  };

  // Populate list items (artist, year/decade, genre)
  const items = card.querySelectorAll("li");
  items[0].innerHTML = `<span class="li-label">Artist</span> ${album.artist}`;
  items[1].innerHTML = `<span class="li-label">Year</span> ${album.year} · ${album.decade}`;
  items[2].innerHTML = `<span class="li-label">Genre</span> ${album.genre}`;

  const content = card.querySelector(".card-content");

  // Add or update rating badge (top-right corner)
  let badge = card.querySelector(".rating-badge");
  if (!badge) {
    badge = document.createElement("div");
    badge.className = "rating-badge";
    card.appendChild(badge);
  }

  badge.textContent = album.rating.toFixed(1);
  badge.style.setProperty("--rating-color", ratingColor(album.rating));

  // Add description paragraph if not present
  let desc = content.querySelector(".card-desc");
  if (!desc) {
    desc = document.createElement("p");
    desc.className = "card-desc";
    content.appendChild(desc);
  }
  desc.textContent = album.description;

  // Attach click handler for tracks button
  const tracksBtn = card.querySelector(".tracks-btn");
  if (tracksBtn) {
    tracksBtn.addEventListener("click", () => openTracksModal(album));
  }
}

// MODAL FUNCTIONS

//Opens the track list modal for a given album
function openTracksModal(album) {
  const modal = document.getElementById("tracks-modal");
  const titleEl = document.getElementById("modal-album-title");
  const metaEl = document.getElementById("modal-album-meta");
  const listEl = document.getElementById("modal-track-list");

  //Set modal header content
  titleEl.textContent = album.title;
  metaEl.textContent = `${album.artist} · ${album.year} · ${album.genre}`;

  //Clear and populate track list
  listEl.innerHTML = "";

  const songs = Array.isArray(album.songs) ? album.songs : [];

  if (songs.length === 0) {
    const li = document.createElement("li");
    li.textContent = "No tracks available.";
    listEl.appendChild(li);
  } else {
    songs.forEach((song) => {
      const li = document.createElement("li");
      li.textContent = song;
      listEl.appendChild(li);
    });
  }

  //Show modal and prevent body scrolling
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}

//Closes the track list modal
function closeTracksModal() {
  const modal = document.getElementById("tracks-modal");
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

// HELPER FUNCTIONS

//Returns a color hex based on rating value for the rating badge
function ratingColor(r) {
  if (r >= 9.5) return "#ffd700";  // Gold for near-perfect
  if (r >= 9.0) return "#a8e6cf";  // Mint green for excellent
  if (r >= 8.5) return "#88c0d0";  // Light blue for great
  return "#81a1c1";                 // Default muted blue
}

// STATS UPDATE

//Updates the header statistics (total albums, unique decades, unique genres)
function updateStats() {
  document.getElementById("stat-total").textContent = albums.length;
  document.getElementById("stat-decades").textContent =
    new Set(albums.map((a) => a.decade)).size;
  document.getElementById("stat-genres").textContent =
    new Set(albums.map((a) => a.genre)).size;
}

// RESET FUNCTION

//Resets all filters to their default/initial state
function resetAllFilters() {
  searchQuery = "";
  activeDecade = "all";
  activeGenre = "all";
  activeSort = "default";

  //Reset UI elements
  document.getElementById("search-input").value = "";
  document.getElementById("clear-search").style.display = "none";
  document.getElementById("genre-select").value = "all";
  document.getElementById("sort-select").value = "default";

  //Reset decade pills: remove all active, then activate 'all'
  document.querySelectorAll(".pill").forEach((p) =>
    p.classList.remove("active")
  );
  document.querySelector('[data-decade="all"]').classList.add("active");

  renderCards();  //Re-render with reset filters
}

//FUNCTIONS


//Wrapper for renderCards to be called from HTML button onclick (e.g. "Show Cards" button)
function showCards() {
  renderCards();
}

//Shows an alert with a music-related quote
function quoteAlert() {
  alert("Music expresses that which cannot be put into words.");
}

//Removes the last album from displayAlbums and re-renders
function removeLastCard() {
  if (displayAlbums.length === 0) {
    alert("No more albums to remove!");
    return;
  }

  displayAlbums.pop();  //Remove last album from working array
  renderCards();
}