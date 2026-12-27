(() => {
  const SLIDE_META = {
    id: [
      { label: "Gerbang 1 Ayat", src: "img/v162_gerbang_id.webp" },
      { label: "Cukup, Kembali", src: "img/v162_cukup_id.webp" },
      { label: "Pengingat 15–30m", src: "img/v162_pengingat_id.webp" },
      { label: "Tajwid Berwarna", src: "img/id_5.webp" },
      { label: "▶ Ayat Jadi Video", isVideo: true },
      { label: "Khatam & Dzikir", src: "img/v162_beranda_id.webp" },
      { label: "Layar Kunci Gerak", src: "img/id_4.webp" },
      { label: "Tema Zamrud", src: "img/v162_tema_id.webp" }
    ],
    en: [
      { label: "1-Ayah Gate", src: "img/v162_gerbang_en.webp" },
      { label: "Enough, Go Back", src: "img/v162_cukup_en.webp" },
      { label: "Gentle Reminder", src: "img/v162_pengingat_id.webp" },
      { label: "Color Tajweed", src: "img/en_5.webp" },
      { label: "▶ Verse to Video", isVideo: true },
      { label: "Khatam & Dhikr", src: "img/v162_beranda_en.webp" },
      { label: "Live Lock Screen", src: "img/en_4.webp" },
      { label: "Emerald Theme", src: "img/v162_tema_id.webp" }
    ]
  };

  let lang = "id";
  let curSlide = 0;
  let lastAutoStation = -1;
  let curX = null, curY = null;

  const htmlEl = document.documentElement;
  const slideEls = Array.from(document.querySelectorAll("#screenVp .slide"));
  const flyingStage = document.getElementById("flyingStage");
  const body3d = document.getElementById("titaniumBody");
  const screenVp = document.getElementById("screenVp");
  const silLayer = document.getElementById("silLayer");
  const glare = document.getElementById("screenGlare");
  const ayatVid = document.getElementById("ayatVid");

  function getActiveSlots() {
    return Array.from(document.querySelectorAll(`.lang-${lang} .phone-slot[data-station]`));
  }

  function renderPillMenus() {
    ["id", "en"].forEach(l => {
      const container = document.getElementById(`pillMenu-${l}`);
      if (!container) return;
      container.innerHTML = "";
      SLIDE_META[l].forEach((s, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "menu-pill" + (i === curSlide ? " active" : "");
        b.textContent = s.label;
        b.onclick = () => goSlide(i);
        container.appendChild(b);
      });
    });
  }

  function syncSlideSources() {
    SLIDE_META[lang].forEach((m, i) => {
      if (!m.isVideo && slideEls[i]) {
        const img = slideEls[i].querySelector("img");
        if (img && img.getAttribute("src") !== m.src) img.setAttribute("src", m.src);
      }
    });
  }

  function goSlide(idx) {
    const next = (idx + slideEls.length) % slideEls.length;
    curSlide = next;
    slideEls.forEach((el, i) => el.classList.toggle("active", i === curSlide));
    document.querySelectorAll(".pill-menu").forEach(menu => {
      menu.querySelectorAll(".menu-pill").forEach((b, i) => b.classList.toggle("active", i === curSlide));
    });
    if (curSlide === 4 && ayatVid) {
      ayatVid.play().catch(() => {});
    }
  }
  window.stepSlide = delta => goSlide(curSlide + delta);

  function syncSoundLabels() {
    if (!ayatVid) return;
    const on = !ayatVid.muted;
    const btnId = document.getElementById("vidSoundBtn-id");
    const btnEn = document.getElementById("vidSoundBtn-en");
    const badge = document.getElementById("vidSoundBadge");
    if (btnId) btnId.textContent = on ? "🔇 Matikan Suara QS Al-'Alaq 1–3" : "🔊 Nyalakan Suara QS Al-'Alaq 1–3";
    if (btnEn) btnEn.textContent = on ? "🔇 Mute QS Al-'Alaq 1–3" : "🔊 Play Recitation QS Al-'Alaq 1–3";
    if (badge) {
      badge.textContent = on
        ? (lang === "id" ? "🔊 Suara Aktif" : "🔊 Sound On")
        : (lang === "id" ? "🔇 Nyalakan Suara" : "🔇 Sound On");
    }
  }

  window.toggleAyatSound = () => {
    if (!ayatVid) return;
    goSlide(4);
    ayatVid.muted = !ayatVid.muted;
    if (!ayatVid.muted) {
      ayatVid.currentTime = 0;
      ayatVid.play().catch(() => {});
    }
    syncSoundLabels();
  };

  function setLang(nextLang, persist) {
    lang = nextLang === "en" ? "en" : "id";
    htmlEl.setAttribute("lang", lang);
    htmlEl.setAttribute("data-l", lang);
    document.title = lang === "en"
      ? "Ayah First — Read One Quran Verse Before Social Media"
      : "Ayat Dulu — Baca Satu Ayat Al-Qur'an Sebelum Buka Sosmed";
    document.querySelectorAll(".lang-switch button[data-l]").forEach(b => {
      b.setAttribute("aria-pressed", String(b.dataset.l === lang));
    });
    lastAutoStation = -1;
    curX = null;
    curY = null;
    syncSlideSources();
    syncSoundLabels();
    if (persist) {
      try { localStorage.setItem("ayatdulu_lang", lang); } catch (_) {}
    }
  }

  document.querySelectorAll(".lang-switch button[data-l]").forEach(b => {
    b.addEventListener("click", () => setLang(b.dataset.l, true));
  });

  // Detect initial language from URL ?lang= or localStorage
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get("lang");
  let savedLang = null;
  try { savedLang = localStorage.getItem("ayatdulu_lang"); } catch (_) {}
  renderPillMenus();
  setLang(urlLang || savedLang || "id", false);

  // SWIPE DRAG INSIDE 3D PHONE
  let startX = null, dragging = false;
  body3d.addEventListener("pointerdown", e => { startX = e.clientX; dragging = true; });
  window.addEventListener("pointerup", e => {
    if (!dragging || startX === null) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 34) window.stepSlide(dx < 0 ? 1 : -1);
    startX = null; dragging = false;
  });

  // SMOOTH 60FPS VELOCITY-DAMPED 7-STATION ZIG-ZAG ENGINE
  let targetMX = -0.28, targetMY = 0.08;
  let curRY = -8, curRX = 2;
  let smoothScrollY = window.scrollY;

  window.addEventListener("pointermove", e => {
    targetMX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  const lerp = (a, b, t) => a + (b - a) * t;
  const smootherstep = t => t * t * t * (t * (t * 6 - 15) + 10);

  function tick() {
    const slots = getActiveSlots();
    if (window.innerWidth >= 640 && slots.length >= 2) {
      smoothScrollY = lerp(smoothScrollY, window.scrollY, 0.16);
      if (Math.abs(window.scrollY - smoothScrollY) < 0.5) smoothScrollY = window.scrollY;

      const rects = slots.map(el => el.getBoundingClientRect());
      const docCenters = rects.map(r => r.top + window.scrollY + r.height * 0.5);
      const vpCenter = smoothScrollY + window.innerHeight * 0.52;
      const focusY = (smoothScrollY < 4) ? docCenters[0] : Math.max(docCenters[0], vpCenter);

      let seg = 0;
      for (let i = 0; i < docCenters.length - 1; i++) {
        if (focusY >= docCenters[i]) seg = i;
      }
      const span = Math.max(1, docCenters[seg + 1] - docCenters[seg]);
      const rawT = Math.min(1, Math.max(0, (focusY - docCenters[seg]) / span));

      let ease = 0;
      if (rawT <= 0.16) ease = 0;
      else if (rawT >= 0.84) ease = 1;
      else ease = smootherstep((rawT - 0.16) / 0.68);

      const rA = rects[seg], rB = rects[seg + 1];
      const wantX = lerp(rA.left, rB.left, ease);
      const wantY = lerp(rA.top, rB.top, ease);

      if (curX === null) { curX = wantX; curY = wantY; }
      else {
        curX = lerp(curX, wantX, 0.18);
        curY = lerp(curY, wantY, 0.42);
      }

      const silCurve = (ease <= 0.02 || ease >= 0.98) ? 0 : Math.pow(Math.sin(ease * Math.PI), 0.78);
      const scaleFlight = 1 - silCurve * 0.05;
      flyingStage.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) scale(${scaleFlight.toFixed(3)})`;

      screenVp.style.opacity = (1 - silCurve * 0.32).toFixed(3);
      silLayer.style.opacity = (silCurve * 0.85).toFixed(3);

      const lastR = rects[rects.length - 1];
      const pastEnd = lastR.bottom < -40;
      flyingStage.style.opacity = pastEnd ? "0" : (1 - silCurve * 0.22).toFixed(3);
      flyingStage.style.pointerEvents = (pastEnd || silCurve > 0.25) ? "none" : "auto";
      flyingStage.style.zIndex = (silCurve > 0.08) ? "45" : "49";

      const activeSt = (ease >= 0.5) ? seg + 1 : seg;
      slots.forEach((el, idx) => {
        const halo = el.querySelector(".dock-halo");
        if (halo) halo.classList.toggle("lit", idx === activeSt && silCurve < 0.08);
      });
      if (activeSt !== lastAutoStation) {
        lastAutoStation = activeSt;
        const targetSlide = Number(slots[activeSt].dataset.slide || 0);
        goSlide(targetSlide);
      }

      const dir = (rB.left > rA.left) ? 1 : -1;
      const flightTwist = Math.sin(ease * Math.PI) * 22 * dir;
      const wantRY = targetMX * 24 + flightTwist;
      const wantRX = -targetMY * 10;
      curRY = lerp(curRY, wantRY, 0.11);
      curRX = lerp(curRX, wantRX, 0.11);
      body3d.style.transform = `rotateY(${curRY.toFixed(2)}deg) rotateX(${curRX.toFixed(2)}deg)`;

      const glarePos = 35 + curRY * 1.1;
      glare.style.background = `linear-gradient(${(115 + curRY * 0.8).toFixed(0)}deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.03) ${glarePos.toFixed(0)}%, transparent 68%)`;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // SEPARATE 10-SECOND INTERACTIVE SIMULATOR (ID & EN)
  const simTimers = {};
  const simApps = {};
  window.openGate = (l, app) => {
    simApps[l] = app;
    document.getElementById(`simHome-${l}`).style.display = "none";
    document.getElementById(`simDone-${l}`).style.display = "none";
    document.getElementById(`simGate-${l}`).style.display = "block";
    document.getElementById(`simPill-${l}`).textContent = l === "en"
      ? `Read 1 verse before ${app}`
      : `Baca 1 ayat sebelum ${app}`;
    const btn = document.getElementById(`simGo-${l}`);
    btn.disabled = true;
    btn.textContent = l === "en" ? "Read first (2s)…" : "Baca dulu (2 dtk)…";
    clearTimeout(simTimers[l]);
    simTimers[l] = setTimeout(() => {
      btn.disabled = false;
      btn.textContent = l === "en" ? `Continue to ${app}` : `Lanjut buka ${app}`;
    }, 2000);
  };
  window.finishSim = (l, opened) => {
    const app = simApps[l] || "Instagram";
    document.getElementById(`simGate-${l}`).style.display = "none";
    document.getElementById(`simDone-${l}`).style.display = "block";
    document.getElementById(`simMsg-${l}`).textContent = opened
      ? (l === "en" ? `You opened ${app} after reading 1 verse.` : `Anda membuka ${app} setelah membaca 1 ayat.`)
      : (l === "en" ? `MashaAllah — you chose to step back without opening ${app}.` : `Masya Allah — Anda memilih kembali tanpa membuka ${app}.`);
  };
  window.resetSim = l => {
    document.getElementById(`simDone-${l}`).style.display = "none";
    document.getElementById(`simHome-${l}`).style.display = "block";
  };
})();
