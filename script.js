/* ==========================================================================
   Fidha & Shiyas  ·  Wedding Invitation
   All editable content lives in weddingData / wishesConfig below.
   ========================================================================== */

const weddingData = {
  nikkah: {
    date: "2026-12-27",  // YYYY-MM-DD
    time: "11:30",        // 24hr, IST (UTC+05:30)
    label: "Nikkah"
  },
  venue: "Sheikh Palace Auditorium",
  address: "Chemmannur",
  googleMaps: "https://www.google.com/maps/search/?api=1&query=Sheikh+Palace+Auditorium+Chemmannur",
  music: "music.mp3"
};

/* --------------------------------------------------------------------------
   Wishes storage.
   To make wishes visible to EVERY guest (and survive refreshes), fill in your
   Firebase project below (Firestore, free Spark plan).
   While projectId/apiKey are empty, wishes are kept in this browser only.
   -------------------------------------------------------------------------- */
const wishesConfig = {
  firebase: {
    projectId: "",   // e.g. "fidha-shiyas-wedding"
    apiKey: ""       // Firebase web API key
  },
  collection: "wishes",
  maxStored: 200,
  initialVisible: 6,
  cooldownSeconds: 20
};

document.addEventListener("DOMContentLoaded", () => {
  initPreloader();
  initArchReveal();
  initCountdown();
  initMusicToggle();
  initSideNav();
  initAOS();
  initHeroParallax();
  initWishes();
});

/* ---------------------------------- Preloader ---------------------------------- */
function initPreloader() {
  const el = document.getElementById("preloader");
  if (!el) return;
  window.addEventListener("load", () => {
    setTimeout(() => el.classList.add("is-hidden"), 700);
  });
  setTimeout(() => el.classList.add("is-hidden"), 3400);
}

/* ---------------------------------- Arch reveal (signature interaction) ---------------------------------- */
function initArchReveal() {
  const cta = document.getElementById("archCta");
  const frame = document.getElementById("archFrame");
  const stage = document.getElementById("heroStage");
  const hero = document.getElementById("hero");
  const music = document.getElementById("bgMusic");
  const musicBtn = document.getElementById("musicToggle");

  if (!cta || !frame || !stage || !hero) return;

  let opened = false;

  const openArch = () => {
    if (opened) return;
    opened = true;
    frame.classList.add("is-open");
    stage.classList.add("is-revealed");
    hero.classList.add("is-open");
    spawnRingParticles();

    if (music && musicBtn && !musicBtn.hidden) {
      music.volume = 0.55;
      music.play().then(() => {
        musicBtn.classList.add("is-playing");
      }).catch(() => { /* autoplay blocked — user can tap the music button manually */ });
    }
  };

  cta.addEventListener("click", openArch);
  cta.addEventListener("keyup", (e) => {
    if (e.key === "Enter" || e.key === " ") openArch();
  });

  // Also allow scrolling / swiping on the closed gate to open the invitation
  hero.addEventListener("wheel", (e) => { if (!opened && e.deltaY > 0) openArch(); }, { passive: true });
  let touchStartY = null;
  hero.addEventListener("touchstart", (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener("touchmove", (e) => {
    if (opened || touchStartY === null) return;
    if (touchStartY - e.touches[0].clientY > 24) openArch();
  }, { passive: true });
}

/* ---------------------------------- Ring particle burst ---------------------------------- */
function spawnRingParticles() {
  const holder = document.getElementById("ringParticles");
  if (!holder || holder.dataset.played) return;
  holder.dataset.played = "true";

  const RING_SVG = (size, hue) => `
    <svg viewBox="0 0 40 40" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="15" fill="none" stroke="${hue}" stroke-width="2.4"/>
    </svg>`;

  const COUNT = 18;
  for (let i = 0; i < COUNT; i++) {
    const p = document.createElement("span");
    p.className = "ring-particle";

    const size = 12 + Math.random() * 22;
    const hue = Math.random() > 0.5 ? "#F3D998" : "#D4AF37";
    p.innerHTML = RING_SVG(size, hue);

    const startX = 50 + (Math.random() * 60 - 30);
    const drift = (Math.random() * 220 - 110);
    const rise = 260 + Math.random() * 220;
    const rotate = (Math.random() * 360 - 180).toFixed(0);
    const delay = (Math.random() * 0.35).toFixed(2);
    const duration = (2.2 + Math.random() * 1.4).toFixed(2);

    p.style.left = `${startX}%`;
    p.style.setProperty("--drift", `${drift}px`);
    p.style.setProperty("--rise", `-${rise}px`);
    p.style.setProperty("--rotate", `${rotate}deg`);
    p.style.animationDelay = `${delay}s`;
    p.style.animationDuration = `${duration}s`;

    holder.appendChild(p);
    setTimeout(() => p.remove(), (parseFloat(duration) + parseFloat(delay)) * 1000 + 200);
  }
}

/* ---------------------------------- Countdown ---------------------------------- */
function initCountdown() {
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");
  const labelEl = document.getElementById("countdownLabel");
  if (!daysEl) return;

  const target = new Date(`${weddingData.nikkah.date}T${weddingData.nikkah.time}:00+05:30`).getTime();
  const pad = (n) => String(Math.max(n, 0)).padStart(2, "0");

  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) {
      if (labelEl) labelEl.textContent = "The celebrations have begun";
      daysEl.textContent = "00"; hoursEl.textContent = "00"; minsEl.textContent = "00"; secsEl.textContent = "00";
      return;
    }
    if (labelEl) labelEl.textContent = "Counting down to the Nikkah";
    daysEl.textContent = pad(Math.floor(diff / 86400000));
    hoursEl.textContent = pad(Math.floor((diff / 3600000) % 24));
    minsEl.textContent = pad(Math.floor((diff / 60000) % 60));
    secsEl.textContent = pad(Math.floor((diff / 1000) % 60));
  }

  tick();
  setInterval(tick, 1000);
}

/* ---------------------------------- Music toggle ---------------------------------- */
function initMusicToggle() {
  const btn = document.getElementById("musicToggle");
  const audio = document.getElementById("bgMusic");
  if (!btn || !audio || !weddingData.music) return;

  audio.addEventListener("canplaythrough", () => { btn.hidden = false; }, { once: true });
  audio.addEventListener("error", () => { btn.hidden = true; });
  audio.src = weddingData.music;
  audio.load();

  btn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().then(() => btn.classList.add("is-playing")).catch(() => {});
    } else {
      audio.pause();
      btn.classList.remove("is-playing");
    }
  });
}

/* ---------------------------------- Side nav active state ---------------------------------- */
function initSideNav() {
  const dots = document.querySelectorAll(".side-nav__dot");
  const sections = Array.from(dots).map((d) => document.querySelector(d.getAttribute("href")));
  if (!dots.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const idx = sections.indexOf(entry.target);
      dots.forEach((d) => d.removeAttribute("aria-current"));
      if (dots[idx]) dots[idx].setAttribute("aria-current", "true");
    });
  }, { threshold: 0.4 });

  sections.forEach((s) => s && observer.observe(s));
}

/* ---------------------------------- AOS init ---------------------------------- */
function initAOS() {
  if (!window.AOS) return;
  AOS.init({ duration: 900, easing: "ease-out-cubic", once: true, offset: 60 });

  // Web fonts swapping in late (and images finishing decode) shift section
  // positions after AOS has already cached its trigger offsets. On iOS Safari
  // this is the main reason scroll-reveal animations look "broken" — they fire
  // at the wrong scroll position, or not at all. Recalculate once everything
  // has actually settled.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => AOS.refreshHard());
  }
  window.addEventListener("load", () => {
    setTimeout(() => AOS.refreshHard(), 300);
  });
}

/* ---------------------------------- Subtle hero parallax ---------------------------------- */
function initHeroParallax() {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const heroHeight = hero.offsetHeight;
      if (y < heroHeight) {
        hero.style.setProperty("--parallax", `${y * 0.05}px`);
      }
      ticking = false;
    });
  }, { passive: true });
}

/* ---------------------------------- Wishes ---------------------------------- */
function initWishes() {
  const form = document.getElementById("wishForm");
  if (!form) return;

  const nameEl = document.getElementById("wishName");
  const msgEl = document.getElementById("wishMessage");
  const countEl = document.getElementById("wishCount");
  const hpEl = document.getElementById("wishWebsite");
  const btn = document.getElementById("wishSubmit");
  const statusEl = document.getElementById("wishStatus");
  const listEl = document.getElementById("wishList");
  const emptyEl = document.getElementById("wishEmpty");
  const moreBtn = document.getElementById("wishMore");

  const cfg = wishesConfig;
  const fb = cfg.firebase || {};
  const remote = !!(fb.projectId && fb.apiKey);
  const LS_KEY = "wishes:fidha-shiyas";
  const LS_LAST = "wishes:fidha-shiyas:last";
  const base = remote
    ? `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(fb.projectId)}/databases/(default)/documents/${cfg.collection}`
    : "";

  let wishes = [];
  let visible = cfg.initialVisible;

  /* ----- storage layer ----- */
  const lsRead = () => { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch (e) { return []; } };
  const lsWrite = (arr) => { try { localStorage.setItem(LS_KEY, JSON.stringify(arr.slice(0, cfg.maxStored))); } catch (e) {} };

  async function loadWishes() {
    if (!remote) return lsRead();
    const url = `${base}?pageSize=${cfg.maxStored}&orderBy=${encodeURIComponent("createdAt desc")}&key=${encodeURIComponent(fb.apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("load failed");
    const data = await res.json();
    return (data.documents || []).map((d) => ({
      name: (d.fields.name && d.fields.name.stringValue) || "Guest",
      message: (d.fields.message && d.fields.message.stringValue) || "",
      createdAt: (d.fields.createdAt && d.fields.createdAt.timestampValue) || ""
    }));
  }

  async function storeWish(w) {
    if (!remote) { lsWrite([w, ...lsRead()]); return; }
    const res = await fetch(`${base}?key=${encodeURIComponent(fb.apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fields: {
        name: { stringValue: w.name },
        message: { stringValue: w.message },
        createdAt: { timestampValue: w.createdAt }
      } })
    });
    if (!res.ok) throw new Error("save failed");
  }

  /* ----- rendering (textContent only — never innerHTML with guest input) ----- */
  function timeAgo(iso) {
    const t = new Date(iso).getTime();
    if (!t) return "";
    const s = Math.max(0, (Date.now() - t) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
    if (s < 86400 * 30) return `${Math.floor(s / 86400)} day${Math.floor(s / 86400) > 1 ? "s" : ""} ago`;
    return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  function render(animateFirst) {
    listEl.querySelectorAll(".wish-card").forEach((n) => n.remove());
    emptyEl.hidden = wishes.length > 0;

    wishes.slice(0, visible).forEach((w, i) => {
      const card = document.createElement("article");
      card.className = "wish-card" + (animateFirst && i === 0 ? " is-new" : "");

      const quote = document.createElement("i");
      quote.className = "fa-solid fa-quote-left wish-card__quote";
      quote.setAttribute("aria-hidden", "true");

      const msg = document.createElement("p");
      msg.className = "wish-card__msg";
      msg.textContent = w.message;

      const foot = document.createElement("div");
      foot.className = "wish-card__foot";
      const who = document.createElement("strong");
      who.textContent = w.name;
      const when = document.createElement("span");
      when.textContent = timeAgo(w.createdAt);
      foot.append(who, when);

      card.append(quote, msg, foot);
      listEl.appendChild(card);
    });

    moreBtn.hidden = wishes.length <= visible;
    if (window.AOS && AOS.refresh) AOS.refresh();
  }

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = "wish-status" + (kind ? ` is-${kind}` : "");
  }

  /* ----- events ----- */
  msgEl.addEventListener("input", () => { countEl.textContent = `${msgEl.value.length} / 400`; });
  moreBtn.addEventListener("click", () => { visible += cfg.initialVisible; render(false); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (hpEl && hpEl.value) return; // bot

    const name = nameEl.value.trim().replace(/\s+/g, " ").slice(0, 60);
    const message = msgEl.value.trim().slice(0, 400);

    if (!name) { setStatus("Please enter your name.", "error"); nameEl.focus(); return; }
    if (message.length < 3) { setStatus("Please write a few words of blessing.", "error"); msgEl.focus(); return; }

    const last = Number(localStorage.getItem(LS_LAST) || 0);
    const wait = cfg.cooldownSeconds - (Date.now() - last) / 1000;
    if (wait > 0) { setStatus(`Please wait ${Math.ceil(wait)} seconds before sending another wish.`, "error"); return; }

    btn.disabled = true;
    btn.classList.add("is-loading");
    setStatus("Sending your wishes…", "");

    const wish = { name, message, createdAt: new Date().toISOString() };
    try {
      await storeWish(wish);
      try { localStorage.setItem(LS_LAST, String(Date.now())); } catch (err) {}
      wishes.unshift(wish);
      render(true);
      form.reset();
      countEl.textContent = "0 / 400";
      setStatus("Thank you! Your wishes have been sent with love ❤", "success");
    } catch (err) {
      setStatus("Sorry, we couldn't send your wishes. Please check your connection and try again.", "error");
    } finally {
      btn.disabled = false;
      btn.classList.remove("is-loading");
    }
  });

  loadWishes().then((arr) => { wishes = arr; render(false); }).catch(() => { render(false); });
}
