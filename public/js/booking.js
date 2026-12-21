function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function showFieldError(field, errorEl, message) {
  const hasError = message !== "";

  if (errorEl) {
    errorEl.textContent = message;
  }

  field.classList.toggle("invalid", hasError);
  field.classList.toggle("valid", !hasError);
  field.setAttribute("aria-invalid", String(hasError));
}

// R4: Client-side brief form validation + POST /api/bookings save to PostgreSQL (Owner: Madi)
function initBriefFormValidation() {
  const form = document.querySelector("#brief-form");
  if (!form) {
    return;
  }

  const nameField = form.elements.clientName;
  const emailField = form.elements.clientEmail;
  const dateField = form.elements.shootDate;
  const crewField = form.elements.crewSize;
  const deptField = form.elements.department;
  const notesField = form.elements.projectNotes;
  const termsField = form.elements.agreeTerms;

  const charCounter = document.querySelector("#notes-counter");
  const submitBtn = document.querySelector("#brief-submit-btn");
  const errorBox = document.querySelector("#brief-error");
  const successBox = document.querySelector("#brief-success");

  dateField.min = getTodayDateString();

  function validateSingleField(field) {
    const value = field.value.trim();

    if (field === nameField) {
      if (value === "") {
        return "Please enter your name.";
      }
      if (value.length < 2) {
        return "Name must be at least 2 characters long.";
      }
      return "";
    }

    if (field === emailField) {
      if (value === "") {
        return "Please enter your email address.";
      }
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailPattern.test(value)) {
        return "Enter an email like name@mail.kz.";
      }
      return "";
    }

    if (field === dateField) {
      if (value === "") {
        return "Please choose a preferred shoot date.";
      }
      if (value < getTodayDateString()) {
        return "Choose a shoot date from today on.";
      }
      return "";
    }

    if (field === crewField) {
      if (value === "") {
        return "Please enter estimated crew or cast size.";
      }
      const count = Number(value);
      if (!Number.isInteger(count) || count < 1 || count > 30) {
        return "Enter a crew size from 1 to 30 people.";
      }
      return "";
    }

    if (field === deptField) {
      if (value === "") {
        return "Please select a production service.";
      }
      return "";
    }

    if (field === notesField) {
      if (value === "") {
        return "Please describe your project concept.";
      }
      if (value.length < 15) {
        return `Please write at least 15 characters (currently ${value.length}).`;
      }
      return "";
    }

    if (field === termsField) {
      if (!termsField.checked) {
        return "Please confirm the studio production terms.";
      }
      return "";
    }

    return "";
  }

  const allFields = [
    nameField,
    emailField,
    dateField,
    crewField,
    deptField,
    notesField,
    termsField
  ];

  function checkAndRenderField(field) {
    const errorEl = document.querySelector(`#${field.id}-error`);
    const errorMsg = validateSingleField(field);
    showFieldError(field, errorEl, errorMsg);
    return errorMsg === "";
  }

  function updateCharacterCounter() {
    if (!charCounter) {
      return;
    }
    const len = notesField.value.length;
    const maxLen = 300;
    charCounter.textContent = `${len} / ${maxLen}`;
    charCounter.classList.toggle("near-limit", len >= 260);
  }

  notesField.addEventListener("input", updateCharacterCounter);

  allFields.forEach((field) => {
    field.addEventListener("blur", () => {
      checkAndRenderField(field);
    });

    const liveEvent =
      field.type === "checkbox" || field.tagName === "SELECT" ? "change" : "input";
    field.addEventListener(liveEvent, () => {
      if (field.classList.contains("invalid")) {
        checkAndRenderField(field);
      }
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (successBox) {
      successBox.classList.add("is-hidden");
    }
    if (errorBox) {
      errorBox.classList.add("is-hidden");
    }

    let firstInvalidField = null;

    allFields.forEach((field) => {
      const isValid = checkAndRenderField(field);
      if (!isValid && !firstInvalidField) {
        firstInvalidField = field;
      }
    });

    if (firstInvalidField) {
      firstInvalidField.focus();
      return;
    }

    const chosenDeptText = deptField.options[deptField.selectedIndex].text;
    const payload = {
      clientName: nameField.value.trim(),
      clientEmail: emailField.value.trim(),
      shootDate: dateField.value,
      crewSize: Number(crewField.value),
      department: chosenDeptText,
      projectNotes: notesField.value.trim()
    };

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Saving Brief...";
    }

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const answer = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(answer.error || `Server rejected request (${response.status}).`);
      }

      if (successBox) {
        successBox.textContent =
          `Thank you, ${answer.client_name}! Brief #${answer.id} for "${answer.department}" starting on ${answer.shoot_date} has been saved. Our producer will contact you at ${answer.client_email}.`;
        successBox.classList.remove("is-hidden");
      }

      form.reset();
      updateCharacterCounter();

      allFields.forEach((field) => {
        field.classList.remove("valid", "invalid");
        field.removeAttribute("aria-invalid");
      });
    } catch (err) {
      if (errorBox) {
        errorBox.textContent =
          err.message || "Could not connect to the server. Please try again.";
        errorBox.classList.remove("is-hidden");
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Production Brief";
      }
    }
  });
}

initBriefFormValidation();
