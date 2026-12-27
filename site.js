(() => {
  const isEnPage = document.documentElement.getAttribute("data-l") === "en";
  const prefix = document.documentElement.getAttribute("data-prefix") || "";

  // Redirect legacy ?lang=en on root live site to dedicated SEO page /en/
  if (!isEnPage && location.protocol.startsWith("http")) {
    const p = new URLSearchParams(location.search);
    if (p.get("lang") === "en") {
      location.replace("/en/");
      return;
    }
  }

  const SLIDE_META = {
    id: [
      { label: "Gerbang 1 Ayat", src: prefix + "img/v162_gerbang_id.webp" },
      { label: "Cukup, Kembali", src: prefix + "img/v162_cukup_id.webp" },
      { label: "Pengingat 15–30m", src: prefix + "img/v162_pengingat_id.webp" },
      { label: "Tajwid Berwarna", src: prefix + "img/id_5.webp" },
      { label: "▶ Ayat Jadi Video", isVideo: true },
      { label: "Khatam & Dzikir", src: prefix + "img/v162_beranda_id.webp" },
      { label: "Layar Kunci Gerak", src: prefix + "img/id_4.webp" },
      { label: "Tema Zamrud", src: prefix + "img/v162_tema_id.webp" }
    ],
    en: [
      { label: "1-Ayah Gate", src: prefix + "img/v162_gerbang_en.webp" },
      { label: "Enough, Go Back", src: prefix + "img/v162_cukup_en.webp" },
      { label: "Gentle Reminder", src: prefix + "img/v162_pengingat_id.webp" },
      { label: "Color Tajweed", src: prefix + "img/en_5.webp" },
      { label: "▶ Verse to Video", isVideo: true },
      { label: "Khatam & Dhikr", src: prefix + "img/v162_beranda_en.webp" },
      { label: "Live Lock Screen", src: prefix + "img/en_4.webp" },
      { label: "Emerald Theme", src: prefix + "img/v162_tema_id.webp" }
    ]
  };

  const lang = isEnPage ? "en" : "id";
  let curSlide = 0;
  let lastAutoStation = -1;
  let curX = null, curY = null;

  const slideEls = Array.from(document.querySelectorAll("#screenVp .slide"));
  const flyingStage = document.getElementById("flyingStage");
  const body3d = document.getElementById("titaniumBody");
  const screenVp = document.getElementById("screenVp");
  const silLayer = document.getElementById("silLayer");
  const glare = document.getElementById("screenGlare");
  const ayatVid = document.getElementById("ayatVid");
  const slots = Array.from(document.querySelectorAll(".phone-slot[data-station]"));
  const menuEl = document.getElementById("pillMenu");

  if (menuEl) {
    SLIDE_META[lang].forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "menu-pill" + (i === 0 ? " active" : "");
      b.textContent = s.label;
      b.onclick = () => goSlide(i);
      menuEl.appendChild(b);
    });
  }

  function goSlide(idx) {
    const next = (idx + slideEls.length) % slideEls.length;
    curSlide = next;
    slideEls.forEach((el, i) => el.classList.toggle("active", i === curSlide));
    if (menuEl) {
      menuEl.querySelectorAll(".menu-pill").forEach((b, i) => b.classList.toggle("active", i === curSlide));
    }
    if (curSlide === 4 && ayatVid) {
      if (ayatVid.preload === "none") ayatVid.preload = "auto";
      ayatVid.play().catch(() => {});
    }
  }
  window.stepSlide = delta => goSlide(curSlide + delta);

  window.toggleAyatSound = () => {
    if (!ayatVid) return;
    goSlide(4);
    ayatVid.muted = !ayatVid.muted;
    if (!ayatVid.muted) {
      ayatVid.currentTime = 0;
      ayatVid.play().catch(() => {});
    }
    const on = !ayatVid.muted;
    const btn = document.getElementById("vidSoundBtn");
    const badge = document.getElementById("vidSoundBadge");
    if (btn) {
      btn.textContent = lang === "en"
        ? (on ? "🔇 Mute QS Al-'Alaq 1–3" : "🔊 Play Recitation QS Al-'Alaq 1–3")
        : (on ? "🔇 Matikan Suara QS Al-'Alaq 1–3" : "🔊 Nyalakan Suara QS Al-'Alaq 1–3");
    }
    if (badge) {
      badge.textContent = on
        ? (lang === "en" ? "🔊 Sound On" : "🔊 Suara Aktif")
        : (lang === "en" ? "🔇 Sound On" : "🔇 Nyalakan Suara");
    }
  };

  // SWIPE DRAG INSIDE 3D PHONE
  let startX = null, dragging = false;
  if (body3d) {
    body3d.addEventListener("pointerdown", e => { startX = e.clientX; dragging = true; });
    window.addEventListener("pointerup", e => {
      if (!dragging || startX === null) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 34) window.stepSlide(dx < 0 ? 1 : -1);
      startX = null; dragging = false;
    });
  }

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
    if (flyingStage && window.innerWidth >= 640 && slots.length >= 2) {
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

  // SEPARATE 10-SECOND INTERACTIVE SIMULATOR
  let simTimer = null, simApp = "";
  window.openGate = app => {
    simApp = app;
    document.getElementById("simHome").style.display = "none";
    document.getElementById("simDone").style.display = "none";
    document.getElementById("simGate").style.display = "block";
    document.getElementById("simPill").textContent = lang === "en"
      ? `Read 1 verse before ${app}`
      : `Baca 1 ayat sebelum ${app}`;
    const btn = document.getElementById("simGo");
    btn.disabled = true;
    btn.textContent = lang === "en" ? "Read first (2s)…" : "Baca dulu (2 dtk)…";
    clearTimeout(simTimer);
    simTimer = setTimeout(() => {
      btn.disabled = false;
      btn.textContent = lang === "en" ? `Continue to ${app}` : `Lanjut buka ${app}`;
    }, 2000);
  };
  window.finishSim = opened => {
    document.getElementById("simGate").style.display = "none";
    document.getElementById("simDone").style.display = "block";
    document.getElementById("simMsg").textContent = opened
      ? (lang === "en" ? `You opened ${simApp} after reading 1 verse.` : `Anda membuka ${simApp} setelah membaca 1 ayat.`)
      : (lang === "en" ? `MashaAllah — you chose to step back without opening ${simApp}.` : `Masya Allah — Anda memilih kembali tanpa membuka ${simApp}.`);
  };
  window.resetSim = () => {
    document.getElementById("simDone").style.display = "none";
    document.getElementById("simHome").style.display = "block";
  };
})();
