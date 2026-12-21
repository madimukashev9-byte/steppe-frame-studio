// Services catalog: async/await fetch from GET /api/services, search, filter, and sort
function formatKztPrice(amount) {
  return `${Number(amount).toLocaleString("ru-RU")} ₸`;
}

// R3: Build service cards from server JSON data via createElement (Owner: Sergey)
function createServiceCard(service) {
  const card = document.createElement("article");
  card.className = "service-card";

  const img = document.createElement("img");
  img.className = "service-card__img";
  img.src = service.image;
  img.alt = service.alt;
  img.width = 480;
  img.height = 280;
  img.loading = "lazy";

  const body = document.createElement("div");
  body.className = "service-card__body";

  const badge = document.createElement("span");
  badge.className = "service-card__badge";
  badge.textContent = service.category_label || service.categoryLabel || service.category;

  const title = document.createElement("h3");
  title.textContent = service.name;

  const desc = document.createElement("p");
  desc.className = "service-card__desc";
  desc.textContent = service.description;

  const footer = document.createElement("div");
  footer.className = "service-card__footer";

  const price = document.createElement("span");
  price.className = "service-card__price";
  price.textContent = formatKztPrice(service.price);

  const turnaround = document.createElement("span");
  turnaround.className = "service-card__turnaround";
  turnaround.textContent = service.turnaround;

  footer.append(price, turnaround);
  body.append(badge, title, desc, footer);
  card.append(img, body);

  return card;
}

function renderServiceCards(list, totalCount, listEl, emptyEl, countEl) {
  listEl.replaceChildren();

  if (countEl) {
    countEl.textContent = `Showing ${list.length} of ${totalCount} studio services`;
  }

  if (list.length === 0) {
    emptyEl.classList.remove("is-hidden");
    return;
  }

  emptyEl.classList.add("is-hidden");

  for (const item of list) {
    listEl.append(createServiceCard(item));
  }
}

// Extra feature: Sort cards by price and name in both directions (Owner: Sergey)
function sortServicesList(list, sortMode) {
  const sorted = [...list];

  if (sortMode === "price-asc") {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortMode === "price-desc") {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sortMode === "name-asc") {
    sorted.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortMode === "name-desc") {
    sorted.sort((a, b) => b.name.localeCompare(a.name));
  }

  return sorted;
}

// Load cards from PostgreSQL via GET /api/services with loading & error states (Owner: Sergey)
function initServicesCatalog() {
  const listEl = document.querySelector("#services-list");
  const emptyEl = document.querySelector("#services-empty");
  const countEl = document.querySelector("#services-count");
  const loadingEl = document.querySelector("#services-loading");
  const errorEl = document.querySelector("#services-error");
  const errorTextEl = document.querySelector("#services-error-text");
  const retryBtn = document.querySelector("#services-retry");
  const allBtn = document.querySelector("#filter-all-btn");

  const searchInput = document.querySelector("#service-search");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const sortSelect = document.querySelector("#service-sort");

  if (!listEl || !emptyEl) {
    return;
  }

  let allServices = [];
  let activeCategory = "all";
  let searchQuery = "";
  let currentSort = "default";

  function updateCatalogView() {
    const filtered = allServices.filter((service) => {
      const matchesCategory =
        activeCategory === "all" || service.category === activeCategory;
      const fullText = `${service.name} ${service.description}`.toLowerCase();
      const matchesSearch = fullText.includes(searchQuery);
      return matchesCategory && matchesSearch;
    });

    const finalItems = sortServicesList(filtered, currentSort);
    renderServiceCards(finalItems, allServices.length, listEl, emptyEl, countEl);
  }

  async function loadServicesFromServer() {
    if (loadingEl) {
      loadingEl.classList.remove("is-hidden");
    }
    if (errorEl) {
      errorEl.classList.add("is-hidden");
    }
    emptyEl.classList.add("is-hidden");
    listEl.replaceChildren();
    if (countEl) {
      countEl.textContent = "";
    }

    try {
      const response = await fetch("/api/services");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      allServices = await response.json();

      if (allBtn) {
        allBtn.textContent = `All (${allServices.length})`;
      }

      updateCatalogView();
    } catch (err) {
      if (errorTextEl) {
        errorTextEl.textContent =
          "Could not load studio services from the server. Make sure the Express & PostgreSQL server is running.";
      }
      if (errorEl) {
        errorEl.classList.remove("is-hidden");
      }
    } finally {
      if (loadingEl) {
        loadingEl.classList.add("is-hidden");
      }
    }
  }

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value.trim().toLowerCase();
      updateCatalogView();
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category || "all";

      filterButtons.forEach((btn) => {
        btn.classList.toggle("active", btn === button);
      });

      updateCatalogView();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener("change", (event) => {
      currentSort = event.target.value;
      updateCatalogView();
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener("click", loadServicesFromServer);
  }

  loadServicesFromServer();
}

initServicesCatalog();
