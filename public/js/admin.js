// Connects admin dashboard to GET /api/bookings, POST /api/services, and DELETE /api/services/:id
// Producer Admin Panel: view bookings, add service cards, delete service cards (Owner: Aliya)
function formatAdminPrice(amount) {
  return `${Number(amount).toLocaleString("ru-RU")} ₸`;
}

function createSubmissionCard(booking) {
  const card = document.createElement("article");
  card.className = "submission-card";

  const top = document.createElement("div");
  top.className = "submission-card__top";

  const nameBlock = document.createElement("div");
  const title = document.createElement("h3");
  title.textContent = `#${booking.id} — ${booking.client_name}`;

  const emailLink = document.createElement("a");
  emailLink.href = `mailto:${booking.client_email}`;
  emailLink.textContent = booking.client_email;
  nameBlock.append(title, emailLink);

  const badge = document.createElement("span");
  badge.className = "service-card__badge";
  badge.textContent = booking.department;

  top.append(nameBlock, badge);

  const notes = document.createElement("p");
  notes.className = "submission-card__notes";
  notes.textContent = booking.project_notes;

  const footer = document.createElement("div");
  footer.className = "submission-card__footer";

  const shootInfo = document.createElement("span");
  shootInfo.textContent = `Shoot date: ${booking.shoot_date} · Crew: ${booking.crew_size}`;

  const submittedDate = booking.created_at
    ? new Date(booking.created_at).toLocaleDateString("en-GB")
    : "Saved";
  const createdInfo = document.createElement("span");
  createdInfo.textContent = `Submitted: ${submittedDate}`;

  footer.append(shootInfo, createdInfo);
  card.append(top, notes, footer);

  return card;
}

function createAdminServiceRow(service) {
  const row = document.createElement("article");
  row.className = "admin-item";

  const body = document.createElement("div");
  body.className = "admin-item__body";

  const title = document.createElement("h3");
  title.textContent = `#${service.id} · ${service.name}`;

  const meta = document.createElement("div");
  meta.className = "admin-item__meta";

  const catSpan = document.createElement("span");
  catSpan.textContent = `Department: ${service.category_label}`;

  const priceSpan = document.createElement("strong");
  priceSpan.textContent = formatAdminPrice(service.price);

  const turnSpan = document.createElement("span");
  turnSpan.textContent = `Unit: ${service.turnaround}`;

  meta.append(catSpan, priceSpan, turnSpan);
  body.append(title, meta);

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "button button--small button--danger delete-service-btn";
  deleteBtn.type = "button";
  deleteBtn.dataset.id = String(service.id);
  deleteBtn.textContent = "Delete";

  row.append(body, deleteBtn);
  return row;
}

function initAdminDashboard() {
  const bookingsList = document.querySelector("#bookings-list");
  const bookingsCount = document.querySelector("#bookings-count-text");
  const bookingsLoading = document.querySelector("#bookings-loading");
  const bookingsError = document.querySelector("#bookings-error");
  const bookingsErrorText = document.querySelector("#bookings-error-text");
  const bookingsEmpty = document.querySelector("#bookings-empty");
  const refreshBookingsBtn = document.querySelector("#refresh-bookings-btn");

  const servicesList = document.querySelector("#admin-services-list");
  const servicesCount = document.querySelector("#admin-services-count");
  const servicesLoading = document.querySelector("#admin-services-loading");
  const servicesError = document.querySelector("#admin-services-error");
  const servicesErrorText = document.querySelector("#admin-services-error-text");

  const addForm = document.querySelector("#add-service-form");
  const addBtn = document.querySelector("#add-service-btn");
  const addError = document.querySelector("#add-service-error");
  const addSuccess = document.querySelector("#add-service-success");

  if (!bookingsList || !servicesList || !addForm) {
    return;
  }

  async function loadBookings() {
    bookingsLoading.classList.remove("is-hidden");
    bookingsError.classList.add("is-hidden");
    bookingsEmpty.classList.add("is-hidden");
    bookingsList.replaceChildren();

    try {
      const response = await fetch("/api/bookings");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rows = await response.json();

      bookingsCount.textContent =
        rows.length === 1
          ? "1 client submission in PostgreSQL"
          : `${rows.length} client submissions in PostgreSQL`;

      if (rows.length === 0) {
        bookingsEmpty.classList.remove("is-hidden");
        return;
      }

      for (const item of rows) {
        bookingsList.append(createSubmissionCard(item));
      }
    } catch (err) {
      bookingsErrorText.textContent =
        "Could not load client submissions. Check that the server and PostgreSQL are running.";
      bookingsError.classList.remove("is-hidden");
      bookingsCount.textContent = "Connection error";
    } finally {
      bookingsLoading.classList.add("is-hidden");
    }
  }

  async function loadAdminServices() {
    servicesLoading.classList.remove("is-hidden");
    servicesError.classList.add("is-hidden");
    servicesList.replaceChildren();

    try {
      const response = await fetch("/api/services");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rows = await response.json();

      servicesCount.textContent = `${rows.length} active service cards`;

      for (const service of rows) {
        servicesList.append(createAdminServiceRow(service));
      }
    } catch (err) {
      servicesErrorText.textContent = "Could not load service cards from the database.";
      servicesError.classList.remove("is-hidden");
      servicesCount.textContent = "Connection error";
    } finally {
      servicesLoading.classList.add("is-hidden");
    }
  }

  // Add a new service card via POST /api/services
  addForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    addError.classList.add("is-hidden");
    addSuccess.classList.add("is-hidden");

    const payload = {
      name: addForm.elements.name.value.trim(),
      category: addForm.elements.category.value,
      price: Number(addForm.elements.price.value),
      turnaround: addForm.elements.turnaround.value.trim(),
      image: addForm.elements.image.value,
      description: addForm.elements.description.value.trim()
    };

    addBtn.disabled = true;
    addBtn.textContent = "Publishing...";

    try {
      const response = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const answer = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(answer.error || `Error (${response.status})`);
      }

      addSuccess.textContent = `Added "${answer.name}" (#${answer.id}) to the catalog.`;
      addSuccess.classList.remove("is-hidden");
      addForm.reset();
      await loadAdminServices();
    } catch (err) {
      addError.textContent = err.message || "Could not publish service card.";
      addError.classList.remove("is-hidden");
    } finally {
      addBtn.disabled = false;
      addBtn.textContent = "Publish Service Card";
    }
  });

  // Delete a service card via DELETE /api/services/:id using event delegation (Owner: Nurasyl)
  servicesList.addEventListener("click", async (event) => {
    const deleteBtn = event.target.closest(".delete-service-btn");
    if (!deleteBtn) {
      return;
    }

    const serviceId = Number(deleteBtn.dataset.id);
    if (!serviceId) {
      return;
    }

    deleteBtn.disabled = true;
    deleteBtn.textContent = "Deleting...";
    servicesError.classList.add("is-hidden");

    try {
      const response = await fetch(`/api/services/${serviceId}`, {
        method: "DELETE"
      });

      if (!response.ok && response.status !== 204) {
        const answer = await response.json().catch(() => ({}));
        throw new Error(answer.error || `Delete failed (${response.status})`);
      }

      await loadAdminServices();
    } catch (err) {
      servicesErrorText.textContent = err.message || "Could not delete service card.";
      servicesError.classList.remove("is-hidden");
      deleteBtn.disabled = false;
      deleteBtn.textContent = "Delete";
    }
  });

  if (refreshBookingsBtn) {
    refreshBookingsBtn.addEventListener("click", loadBookings);
  }

  loadBookings();
  loadAdminServices();
}

initAdminDashboard();
