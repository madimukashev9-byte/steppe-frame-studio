// Portfolio page: looping BTS cinema slider and accessible case-study modal
const btsSlides = [
  {
    src: "images/bts-slide-1.svg",
    alt: "Night rain street filming in Almaty with dolly track and neon lights",
    title: "Night Rain Commercial Set — Panfilov St., Almaty",
    caption: "Shot on ARRI Alexa Mini LF with rain towers, 18K HMI street backlights, and 24-foot dolly track."
  },
  {
    src: "images/bts-slide-2.svg",
    alt: "Heavy-lift cinema drone flying over Charyn Canyon red cliffs at sunrise",
    title: "Anamorphic Aerial Unit — Charyn Canyon Sunrise",
    caption: "Dual-operator octocopter carrying 2x anamorphic prime lenses in -8 C morning canyon winds."
  },
  {
    src: "images/bts-slide-3.svg",
    alt: "Curved LED virtual production wall inside Stage A studio",
    title: "Stage A Virtual Production Volume — Sci-Fi Short",
    caption: "Real-time Unreal Engine background rendered on a 14-meter curved LED wall with camera tracking."
  },
  {
    src: "images/bts-slide-4.svg",
    alt: "DaVinci Resolve theatrical color grading theater with dual waveforms",
    title: "HDR Theatrical Color Grading — Final Look Session",
    caption: "Director and senior colorist matching film grain emulation and 1000-nit HDR highlights."
  },
  {
    src: "images/bts-slide-5.svg",
    alt: "Dolby Atmos mixing desk and acoustic spectrum wall during scoring",
    title: "Dolby Atmos 7.1.4 Mix Stage — Foley & Score",
    caption: "Recording custom horse-hoof Foley effects and spatial orchestral stems for cinema DCP release."
  }
];

const projectCases = {
  "nomad-pulse": {
    tag: "TV & Cinema Commercial",
    title: "Nomad Pulse — Electric SUV Launch Film",
    summary: "A 90-second high-speed mountain and city commercial shot across Almaty, Kok-Tobe, and the Assy Plateau.",
    director: "Timur Kassymov",
    camera: "ARRI Alexa Mini LF + Atlas Orion Anamorphic",
    postPipeline: "3D weather VFX, car rig wire removal, DaVinci HDR grade, 5.1 cinema mix",
    turnaround: "4 shoot days + 12 days post-production"
  },
  "echo-of-balkhash": {
    tag: "Feature Documentary",
    title: "Echo of Balkhash — Festival Documentary",
    summary: "An intimate 52-minute environmental documentary following fishermen, hydrologists, and steppe wildlife.",
    director: "Saule Beketova",
    camera: "RED V-Raptor 8K VV + Angenieux EZ Zooms",
    postPipeline: "Offline narrative cut, archival 16mm restoration, Dolby Atmos nature soundscape, SMPTE DCP",
    turnaround: "14 expedition days + 4 weeks post-production"
  },
  "orbit-nine": {
    tag: "Sci-Fi Short & VFX",
    title: "Orbit-9 — Virtual Production Sci-Fi Short",
    summary: "Filmed entirely inside Steppe Frame Stage A using real-time LED wall environments and 48 CGI shots.",
    director: "Daniyar Ospan",
    camera: "Sony VENICE 2 (8.6K X-OCN) + Cooke S7/i",
    postPipeline: "Nuke multi-pass compositing, 3D orbital station assets, custom synthesizer score",
    turnaround: "3 stage days + 3 weeks VFX & finishing"
  }
};

// Extra feature: Looping behind-the-scenes image slider with keyboard arrows (Owner: Lev)
function initBtsSlider() {
  const slideImg = document.querySelector("#slider-img");
  const slideTitle = document.querySelector("#slider-title");
  const slideDesc = document.querySelector("#slider-desc");
  const slideCounter = document.querySelector("#slider-counter");
  const prevBtn = document.querySelector("#slider-prev");
  const nextBtn = document.querySelector("#slider-next");
  const thumbButtons = document.querySelectorAll(".slider-thumb");

  if (!slideImg || !prevBtn || !nextBtn) {
    return;
  }

  let currentIndex = 0;

  function showSlide(index) {
    const total = btsSlides.length;
    currentIndex = (index + total) % total;

    const slide = btsSlides[currentIndex];
    slideImg.src = slide.src;
    slideImg.alt = slide.alt;

    if (slideTitle) {
      slideTitle.textContent = slide.title;
    }
    if (slideDesc) {
      slideDesc.textContent = slide.caption;
    }
    if (slideCounter) {
      slideCounter.textContent = `${currentIndex + 1} / ${total}`;
    }

    thumbButtons.forEach((btn, idx) => {
      btn.classList.toggle("active", idx === currentIndex);
    });
  }

  prevBtn.addEventListener("click", () => {
    showSlide(currentIndex - 1);
  });

  nextBtn.addEventListener("click", () => {
    showSlide(currentIndex + 1);
  });

  thumbButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      showSlide(idx);
    });
  });

  document.addEventListener("keydown", (event) => {
    const modalBackdrop = document.querySelector("#case-modal");
    if (modalBackdrop && modalBackdrop.classList.contains("open")) {
      return;
    }

    if (event.key === "ArrowLeft") {
      showSlide(currentIndex - 1);
    } else if (event.key === "ArrowRight") {
      showSlide(currentIndex + 1);
    }
  });

  showSlide(0);
}

// Extra feature: Case study details modal window (Owner: Lev)
function initCaseStudyModal() {
  const modalBackdrop = document.querySelector("#case-modal");
  const closeBtn = document.querySelector("#modal-close");
  const openButtons = document.querySelectorAll(".open-case-btn");

  const modalTag = document.querySelector("#modal-tag");
  const modalTitle = document.querySelector("#modal-title");
  const modalSummary = document.querySelector("#modal-summary");
  const modalDirector = document.querySelector("#modal-director");
  const modalCamera = document.querySelector("#modal-camera");
  const modalPost = document.querySelector("#modal-post");
  const modalTurnaround = document.querySelector("#modal-turnaround");

  if (!modalBackdrop || !closeBtn) {
    return;
  }

  function openModal(caseKey) {
    const info = projectCases[caseKey];
    if (!info) {
      return;
    }

    modalTag.textContent = info.tag;
    modalTitle.textContent = info.title;
    modalSummary.textContent = info.summary;
    modalDirector.textContent = info.director;
    modalCamera.textContent = info.camera;
    modalPost.textContent = info.postPipeline;
    modalTurnaround.textContent = info.turnaround;

    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    closeBtn.focus();
  }

  function closeModal() {
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
  }

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(btn.dataset.case);
    });
  });

  closeBtn.addEventListener("click", closeModal);

  modalBackdrop.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modalBackdrop.classList.contains("open")) {
      closeModal();
    }
  });
}

initBtsSlider();
initCaseStudyModal();
