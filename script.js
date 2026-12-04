const games = [
  { id: 1, name: "Shadow Circuit", genre: "Acción", price: 499, rating: 4.8, icon: "⚔️", colors: ["#422b69", "#9a5c9c"], description: "Combate rápido en una ciudad futurista." },
  { id: 2, name: "Wild Horizon", genre: "Aventura", price: 599, rating: 4.7, icon: "🌄", colors: ["#285b60", "#79a88c"], description: "Explora paisajes y descubre secretos." },
  { id: 3, name: "Eternal Kingdom", genre: "RPG", price: 699, rating: 4.9, icon: "🐉", colors: ["#553b2d", "#b77b48"], description: "Una aventura de fantasía y magia." },
  { id: 4, name: "Turbo Lane", genre: "Carreras", price: 399, rating: 4.3, icon: "🏎️", colors: ["#6b3438", "#d56c52"], description: "Compite en circuitos de alta velocidad." },
  { id: 5, name: "Empire Tactics", genre: "Estrategia", price: 449, rating: 4.5, icon: "🏰", colors: ["#33466a", "#708bb3"], description: "Planea tus movimientos y construye un imperio." },
  { id: 6, name: "Neon Breaker", genre: "Acción", price: 529, rating: 4.6, icon: "⚡", colors: ["#254b68", "#4d9fbd"], description: "Enfrenta desafíos en escenarios digitales." },
  { id: 7, name: "Forgotten Isles", genre: "Aventura", price: 349, rating: 4.2, icon: "🗺️", colors: ["#3c6248", "#9aa66a"], description: "Recorre islas llenas de misterios." },
  { id: 8, name: "Astral Path", genre: "RPG", price: 649, rating: 4.8, icon: "✨", colors: ["#3f3471", "#9679c7"], description: "Viaja por mundos conectados por estrellas." }
];

const gameGrid = document.querySelector("#gameGrid");
const searchInput = document.querySelector("#searchInput");
const genreFilter = document.querySelector("#genreFilter");
const sortSelect = document.querySelector("#sortSelect");
const resultCount = document.querySelector("#resultCount");
const emptyState = document.querySelector("#emptyState");
const errorState = document.querySelector("#errorState");
const cartList = document.querySelector("#cartList");
const cartTotal = document.querySelector("#cartTotal");
const cartMessage = document.querySelector("#cartMessage");

let cart = [];

function getVisibleGames() {
  const searchText = searchInput.value.trim().toLowerCase();
  const selectedGenre = genreFilter.value;
  const sortMode = sortSelect.value;

  let visibleGames = games.filter((game) => {
    const matchesText = game.name.toLowerCase().includes(searchText) ||
      game.genre.toLowerCase().includes(searchText);
    const matchesGenre = selectedGenre === "all" || game.genre === selectedGenre;
    return matchesText && matchesGenre;
  });

  visibleGames.sort((a, b) => {
    if (sortMode === "price-asc") return a.price - b.price;
    if (sortMode === "price-desc") return b.price - a.price;
    if (sortMode === "rating-desc") return b.rating - a.rating;
    return a.name.localeCompare(b.name);
  });

  return visibleGames;
}

function renderGames() {
  try {
    const visibleGames = getVisibleGames();
    gameGrid.innerHTML = "";

    visibleGames.forEach((game) => {
      const card = document.createElement("article");
      card.className = "game-card";
      card.innerHTML = `
        <div class="game-art" style="--art-a:${game.colors[0]};--art-b:${game.colors[1]}">
          <span aria-hidden="true">${game.icon}</span>
        </div>
        <div class="game-info">
          <div class="game-meta"><span>${game.genre}</span><span class="rating">★ ${game.rating.toFixed(1)}</span></div>
          <h3>${game.name}</h3>
          <p class="game-description">${game.description}</p>
          <div class="game-bottom">
            <span class="price">${formatPrice(game.price)}</span>
            <button class="button button-add" type="button" data-action="add" data-id="${game.id}">Agregar</button>
          </div>
        </div>
      `;
      gameGrid.appendChild(card);
    });

    resultCount.textContent = `${visibleGames.length} videojuego(s) encontrado(s)`;
    emptyState.hidden = visibleGames.length !== 0;
    errorState.hidden = true;
    gameGrid.hidden = visibleGames.length === 0;
  } catch (error) {
    console.error("No se pudo mostrar el catálogo:", error);
    gameGrid.hidden = true;
    emptyState.hidden = true;
    errorState.hidden = false;
    resultCount.textContent = "Ocurrió un problema";
  }
}

function formatPrice(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2
  }).format(value);
}

function renderCart() {
  cartList.innerHTML = "";

  if (cart.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "cart-empty";
    emptyItem.textContent = "Todavía no agregas videojuegos.";
    cartList.appendChild(emptyItem);
  } else {
    cart.forEach((game) => {
      const item = document.createElement("li");
      item.className = "cart-row";
      item.innerHTML = `
        <span>${game.name} <small>(${formatPrice(game.price)})</small></span>
        <button class="remove-button" type="button" data-action="remove" data-id="${game.id}">Quitar</button>
      `;
      cartList.appendChild(item);
    });
  }

  const total = cart.reduce((sum, game) => sum + game.price, 0);
  cartTotal.textContent = formatPrice(total);
  cartMessage.textContent = cart.length
    ? `${cart.length} videojuego(s) en tu lista.`
    : "Puedes agregar uno o varios juegos al listado.";
}

function handleCartClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const gameId = Number(button.dataset.id);
  const action = button.dataset.action;
  const selectedGame = games.find((game) => game.id === gameId);

  if (action === "add" && selectedGame) {
    cart.push(selectedGame);
  }

  if (action === "remove") {
    const cartIndex = cart.findIndex((game) => game.id === gameId);
    if (cartIndex !== -1) cart.splice(cartIndex, 1);
  }

  renderCart();
}

searchInput.addEventListener("input", renderGames);
genreFilter.addEventListener("change", renderGames);
sortSelect.addEventListener("change", renderGames);

document.querySelector("#clearFilters").addEventListener("click", () => {
  searchInput.value = "";
  genreFilter.value = "all";
  sortSelect.value = "name";
  renderGames();
});

gameGrid.addEventListener("click", handleCartClick);
cartList.addEventListener("click", handleCartClick);

document.querySelector("#clearCart").addEventListener("click", () => {
  cart = [];
  renderCart();
});

renderGames();
renderCart();
