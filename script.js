"use strict";

/* ========== 1. MENU DATA ==========
   To add or change a dish, edit this array only. category: south | north | chinese | sweets */
const MENU = [
  { name: "Ghee Podi Dosa",      cat: "south",   price: 120, veg: true,  img: "dosa",       desc: "Crisp dosa brushed with ghee and gunpowder, served with sambar and chutneys." },
  { name: "Idli Sambar",         cat: "south",   price: 80,  veg: true,  img: "idli",       desc: "Four soft idlis with hot sambar and coconut chutney." },
  { name: "Chettinad Chicken",   cat: "south",   price: 260, veg: false, img: "chettinad",  desc: "Chicken in a fiery masala of freshly roasted spices and curry leaf." },
  { name: "Butter Chicken",      cat: "north",   price: 280, veg: false, img: "butter",     desc: "Tandoori chicken in a creamy tomato-butter gravy. Best with garlic naan." },
  { name: "Paneer Tikka Masala", cat: "north",   price: 220, veg: true,  img: "paneer",     desc: "Charred paneer cubes in a smoky onion-tomato gravy." },
  { name: "Dum Biryani",         cat: "north",   price: 240, veg: false, img: "biryani",    desc: "Slow-cooked basmati rice layered with spiced chicken, served with raita." },
  { name: "Veg Hakka Noodles",   cat: "chinese", price: 160, veg: true,  img: "noodles",    desc: "Wok-tossed noodles with crunchy vegetables, soy and spring onion." },
  { name: "Gobi Manchurian",     cat: "chinese", price: 150, veg: true,  img: "manchurian", desc: "Crispy cauliflower tossed in a tangy garlic-soy sauce." },
  { name: "Chilli Chicken",      cat: "chinese", price: 210, veg: false, img: "chilli",     desc: "Crispy chicken with peppers, garlic and a sharp chilli glaze." },
  { name: "Gulab Jamun",         cat: "sweets",  price: 70,  veg: true,  img: "gulab",      desc: "Two warm milk dumplings soaked in cardamom syrup." },
  { name: "Sweet Lassi",         cat: "sweets",  price: 60,  veg: true,  img: "lassi",      desc: "Thick chilled yoghurt drink, lightly sweetened." }
];

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* ========== 2. MOBILE NAVIGATION ========== */
const toggle = $(".nav-toggle");
const navLinks = $("#nav-links");

function setNav(open) {
  navLinks.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";   // stop page scrolling behind the drawer
}
toggle.addEventListener("click", () => setNav(!navLinks.classList.contains("open")));
navLinks.addEventListener("click", e => { if (e.target.closest("a")) setNav(false); });
document.addEventListener("keydown", e => { if (e.key === "Escape") setNav(false); });
window.addEventListener("resize", () => { if (innerWidth > 820) setNav(false); });

/* ========== 3. ACTIVE LINK ON SCROLL + BACK-TO-TOP ========== */
const sections = $$("main section[id]");
const links = $$(".nav-links a[href^='#']:not(.nav-cta)");
const toTop = $(".to-top");

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });   // a section is "current" when it crosses mid-screen
sections.forEach(s => observer.observe(s));
window.addEventListener("scroll", () => toTop.classList.toggle("show", scrollY > 600), { passive: true });

/* ========== 4. INTERACTIVE MENU ========== */
const grid = $("#menu-grid");
const tabs = $$(".tab");
const vegOnly = $("#veg-only");
let activeCat = "all";

function renderMenu() {
  const items = MENU.filter(d => (activeCat === "all" || d.cat === activeCat) && (!vegOnly.checked || d.veg));
  grid.innerHTML = items.length ? items.map(d => `
    <article class="dish">
      <img src="images/${d.img}.svg" alt="${d.name}" loading="lazy">
      <div class="dish-body">
        <div class="dish-head"><h3>${d.name}</h3><span class="price">₹${d.price}</span></div>
        <p>${d.desc}</p>
        <span class="tag ${d.veg ? "veg" : "nonveg"}">● ${d.veg ? "Veg" : "Non-veg"}</span>
      </div>
    </article>`).join("") : `<p class="empty">No dishes match this filter. Try another category.</p>`;
}

function setCategory(cat) {
  activeCat = cat;
  tabs.forEach(t => {
    const on = t.dataset.filter === cat;
    t.classList.toggle("is-active", on);
    t.setAttribute("aria-selected", String(on));
  });
  renderMenu();
}
tabs.forEach(t => t.addEventListener("click", () => setCategory(t.dataset.filter)));
vegOnly.addEventListener("change", renderMenu);
// Cuisine cards in the "Pick a kitchen" section pre-select a menu tab
$$(".cuisine").forEach(c => c.addEventListener("click", () => setCategory(c.dataset.filter)));
renderMenu();

/* ========== 5. GALLERY LIGHTBOX ========== */
const box = $("#lightbox");
const boxImg = $("img", box);
$$(".g-item").forEach(btn => btn.addEventListener("click", () => {
  boxImg.src = btn.dataset.full;
  boxImg.alt = btn.dataset.alt;
  box.showModal();
}));
$(".lb-close").addEventListener("click", () => box.close());
box.addEventListener("click", e => { if (e.target === box) box.close(); });   // click on backdrop

/* ========== 6. FORM VALIDATION ==========
   Each rule returns an error message, or "" when the value is valid. */
const rules = {
  name:    v => v.trim().length >= 2 ? "" : "Enter your full name.",
  phone:   v => /^(\+91[\s-]?)?[6-9]\d{9}$/.test(v.replace(/\s/g, "")) ? "" : "Enter a valid 10-digit mobile number.",
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Enter a valid email address.",
  date:    v => !v ? "Choose a date." : (v < todayISO() ? "Pick today or a future date." : ""),
  time:    v => !v ? "Choose a time." : (v < "11:00" || v > "22:30" ? "We take bookings from 11:00 AM to 10:30 PM." : ""),
  guests:  v => v ? "" : "Select the number of guests.",
  message: v => v.trim().length >= 10 ? "" : "Write at least 10 characters."
};

function todayISO() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function validateField(input) {
  const rule = rules[input.name];
  if (!rule) return true;                       // optional fields (e.g. note)
  const msg = rule(input.value);
  const wrap = input.closest(".field");
  wrap.classList.toggle("invalid", !!msg);
  input.setAttribute("aria-invalid", String(!!msg));
  $(".error", wrap).textContent = msg;
  return !msg;
}

function handleForm(form, successText) {
  const status = $(".form-status", form);
  const inputs = $$("input, select, textarea", form);

  inputs.forEach(i => {
    i.addEventListener("blur", () => validateField(i));
    i.addEventListener("input", () => { if (i.closest(".invalid")) validateField(i); });
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const results = inputs.map(validateField);   // validate every field (no early exit) so all errors show
    if (results.includes(false)) {
      status.className = "form-status full bad";
      status.textContent = "Please fix the highlighted fields.";
      inputs.find(i => i.closest(".invalid"))?.focus();
      return;
    }
    // Demo only: no server yet. Replace with fetch("/api/...", { method: "POST", body: new FormData(form) })
    console.log("Form data:", Object.fromEntries(new FormData(form)));
    status.className = "form-status full ok";
    status.textContent = successText;
    form.reset();
  });
}

$("#r-date").min = todayISO();                    // block past dates in the date picker
handleForm($("#reserve-form"), "Thank you! Your table request is received. We will confirm shortly.");
handleForm($("#contact-form"), "Thanks for your message. We will reply within one working day.");

/* ========== 7. FOOTER YEAR ========== */
$("#year").textContent = new Date().getFullYear();
