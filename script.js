/* ============================================================
   MIXTAPE SPA ENGINE & LOGIC - 90s GRUNGE EDITION
   ============================================================ */

const MKEY = "mixtape_playing";
let audio = null,
  isPlaying = false;

// ── 1. AUDIO PERSISTENCE ──
function initMusic() {
  if (!audio) {
    audio = new Audio();
    audio.loop = true;
    audio.src = "asset/music.mp3";
  }

  if (sessionStorage.getItem(MKEY) !== "false") {
    playMusic();
  } else {
    updateMusicUI();
  }
}

function playMusic() {
  if (!audio) return;
  audio
    .play()
    .then(() => {
      isPlaying = true;
      sessionStorage.setItem(MKEY, "true");
      updateMusicUI();
    })
    .catch(() => {
      isPlaying = false;
      updateMusicUI();
    });
}

function pauseMusic() {
  if (!audio) return;
  audio.pause();
  isPlaying = false;
  sessionStorage.setItem(MKEY, "false");
  updateMusicUI();
}

function toggleMusic() {
  isPlaying ? pauseMusic() : playMusic();
}

function updateMusicUI() {
  const btn = document.getElementById("play-btn");
  const visual = document.querySelector(".player-visual img");
  if (!btn || !visual) return;

  if (isPlaying) {
    btn.innerText = "⏸ PAUSE";
    visual.style.filter = "grayscale(0%)";
  } else {
    btn.innerText = "▶ PLAY";
    visual.style.filter = "grayscale(100%)";
  }
}

// ── 2. SPA ROUTER ──
async function navigateTo(url) {
  if (audio && !audio.paused) {
    sessionStorage.setItem(MKEY, "true");
  }

  const transition = document.getElementById("page-transition");
  if (transition) transition.classList.add("active");

  try {
    const res = await fetch(url);
    const html = await res.text();
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");

    setTimeout(() => {
      document.title = doc.title;

      const newContent = doc.getElementById("app-content");
      const currentContent = document.getElementById("app-content");
      if (newContent && currentContent) {
        currentContent.innerHTML = newContent.innerHTML;
      }

      pageLoad();
      setupNavLinks();
      setupReveal();
      setupGallery();
      setupRunawayButton();
      setupTypewriter();

      window.history.pushState({}, "", url);
      window.scrollTo(0, 0);
    }, 400);
  } catch (e) {
    location.href = url;
  }
}

function setupNavLinks() {
  document.querySelectorAll("a[data-nav], button[data-nav]").forEach((el) => {
    const newEl = el.cloneNode(true);
    el.parentNode.replaceChild(newEl, el);

    newEl.addEventListener("click", (e) => {
      e.preventDefault();
      const targetUrl = newEl.getAttribute("href") || newEl.dataset.href;
      if (targetUrl) navigateTo(targetUrl);
    });
  });
}

window.addEventListener("popstate", () => {
  navigateTo(location.pathname);
});

// ── 3. UI ANIMATIONS & REVEAL (Diperbaiki ke Observer agar PASTI muncul) ──
function pageLoad() {
  const transition = document.getElementById("page-transition");
  if (transition) transition.classList.remove("active");
  setTimeout(setupReveal, 100);
}

function setupReveal() {
  const reveals = document.querySelectorAll(".reveal");

  // Menggunakan IntersectionObserver dijamin akan mendeteksi kemunculan elemen dengan tepat
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -20px 0px" },
  );

  reveals.forEach((el) => observer.observe(el));
}

// ── 4. GALERI: CD SLEEVE PULL-OUT & LIGHTBOX ──
function setupGallery() {
  const tracks = document.querySelectorAll(".track-sleeve");
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbNote = document.getElementById("lb-note");
  const closeLb = document.getElementById("close-lightbox");

  if (!lightbox || tracks.length === 0) return;

  tracks.forEach((track) => {
    track.addEventListener("click", function () {
      const imgSrc = this.getAttribute("data-img");
      const noteText = this.getAttribute("data-note");

      if (lbImg && lbNote) {
        lbImg.src = imgSrc;
        lbNote.innerText = noteText;
      }
      lightbox.classList.add("active");
    });
  });

  closeLb.addEventListener("click", () => lightbox.classList.remove("active"));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.classList.remove("active");
  });
}

// ── 5. THE QUESTION: RUNAWAY "NO" + YES MODAL ──
function setupRunawayButton() {
  const btnNo = document.getElementById("btn-no");
  const btnYes = document.getElementById("btn-yes");
  const modal = document.getElementById("yes-modal");
  const closeBtn = document.getElementById("yes-modal-close");

  if (!btnNo || !btnYes) return;

  const noCycle = [
    "Umm...",
    "Yakin nih?",
    "Pikir dulu deh...",
    "Masa sih?",
    "Gabisa nolak!",
    "Coba lagi...",
    "Hmm, aku tunggu.",
    "Sayang... 🥺",
    "Harus Yes!",
    "Oke fine. YES.",
  ];
  let noIdx = 0;

  function openYesModal() {
    if (!modal) return;
    btnYes.innerText = "I KNEW IT! 🖤";
    btnNo.style.display = "none";
    modal.classList.add("active");
  }

  function moveOrCycle() {
    noIdx = Math.min(noIdx + 1, noCycle.length - 1);
    btnNo.innerText = noCycle[noIdx];

    if (noIdx >= noCycle.length - 1) {
      setTimeout(openYesModal, 600);
      return;
    }

    if (window.innerWidth > 768) {
      const container = document.querySelector(".interactive-btns");
      if (!container) return;
      const maxX = Math.max(0, container.clientWidth - btnNo.offsetWidth - 10);
      const maxY = 60;
      const rx = Math.floor(Math.random() * maxX) - maxX / 2;
      const ry = Math.floor(Math.random() * maxY * 2) - maxY;
      btnNo.style.transform = `translate(${rx}px, ${ry}px)`;
    }
  }

  btnNo.addEventListener("mouseover", moveOrCycle);
  btnNo.addEventListener(
    "touchstart",
    (e) => {
      e.preventDefault();
      moveOrCycle();
    },
    { passive: false },
  );
  btnNo.addEventListener("click", moveOrCycle);
  btnYes.addEventListener("click", openYesModal);

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      modal.classList.remove("active");
    });
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) modal.classList.remove("active");
    });
  }
}

// ── 6. TYPEWRITER EFFECT ──
function setupTypewriter() {
  const source = document.getElementById("tw-source");
  const output = document.getElementById("tw-output");
  const box = document.getElementById("typewriter-box");
  if (!source || !output) return;

  const paragraphs = [...source.querySelectorAll("p")];
  if (!paragraphs.length) return;

  output.innerHTML = "";

  const blocks = paragraphs.map((p) => ({
    text: p.innerText || p.textContent,
    cls: p.className || "",
    style: p.getAttribute("style") || "",
  }));

  let blockIdx = 0;
  let charIdx = 0;
  let started = false;
  let currentEl = null;
  let cursorEl = null;

  function startTyping() {
    if (started) return;
    started = true;
    typeNext();
  }

  function typeNext() {
    if (blockIdx >= blocks.length) {
      if (cursorEl && cursorEl.parentNode) {
        cursorEl.parentNode.removeChild(cursorEl);
      }
      return;
    }

    if (charIdx === 0) {
      currentEl = document.createElement("p");
      if (blocks[blockIdx].cls) currentEl.className = blocks[blockIdx].cls;
      if (blocks[blockIdx].style)
        currentEl.setAttribute("style", blocks[blockIdx].style);

      if (cursorEl && cursorEl.parentNode)
        cursorEl.parentNode.removeChild(cursorEl);

      cursorEl = document.createElement("span");
      cursorEl.className = "tw-cursor";
      currentEl.appendChild(cursorEl);
      output.appendChild(currentEl);
    }

    const block = blocks[blockIdx];
    const ch = block.text[charIdx];

    if (ch !== undefined) {
      const span = document.createElement("span");
      span.className = "tw-char";
      span.textContent = ch;
      currentEl.insertBefore(span, cursorEl);
      charIdx++;
    }

    if (charIdx < block.text.length) {
      const delay =
        ch === "." || ch === "!" || ch === "?"
          ? 60
          : ch === ","
            ? 40
            : 18 + Math.random() * 14;
      setTimeout(typeNext, delay);
    } else {
      charIdx = 0;
      blockIdx++;
      if (blockIdx < blocks.length) {
        const gap = document.createElement("div");
        gap.style.height = "0.9rem";
        output.appendChild(gap);
        setTimeout(typeNext, 220);
      } else {
        if (cursorEl && cursorEl.parentNode)
          cursorEl.parentNode.removeChild(cursorEl);
      }
    }
  }

  const obs = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        obs.disconnect();
        setTimeout(startTyping, 400);
      }
    },
    { threshold: 0.15 },
  );

  if (box) obs.observe(box);
  else startTyping();
}

// ── 7. INITIALIZATION CORE ──
function initApp() {
  pageLoad();
  if (!audio) initMusic();
  setupNavLinks();
  setupReveal();
  setupGallery();
  setupRunawayButton();
  setupTypewriter();

  const mBtn = document.getElementById("play-btn");
  if (mBtn) {
    mBtn.removeEventListener("click", toggleMusic);
    mBtn.addEventListener("click", toggleMusic);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initApp();

  const firstInteraction = () => {
    if (sessionStorage.getItem(MKEY) !== "false" && !isPlaying && audio) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            isPlaying = true;
            sessionStorage.setItem(MKEY, "true");
            updateMusicUI();
            document.removeEventListener("click", firstInteraction);
            document.removeEventListener("touchstart", firstInteraction);
            document.removeEventListener("scroll", firstInteraction);
          })
          .catch((error) => {});
      }
    }
  };

  document.addEventListener("click", firstInteraction);
  document.addEventListener("touchstart", firstInteraction, { passive: true });
  document.addEventListener("scroll", firstInteraction, { passive: true });
});
