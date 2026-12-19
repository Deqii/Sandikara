const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export function normalizeRoute(pathname) {
  let path = typeof pathname === "string" ? pathname.trim() : "";
  path = path.split(/[?#]/)[0].replace(/\\/g, "/");
  if (!path) return "/";
  path = path.replace(/\/index\.html?$/i, "/");
  path = path.replace(/\.html?$/i, "");
  if (path === "/pages" || path === "/pages/") path = "/";
  else if (path.startsWith("/pages/")) path = path.slice("/pages".length);
  path = path.replace(/\/+$/, "");
  if (!path) return "/";
  return path.startsWith("/") ? path : `/${path}`;
}

export function isActiveRoute(href, pathname) {
  return normalizeRoute(href) === normalizeRoute(pathname);
}

export function initNav() {
  const gsap = window.gsap;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const box = $(".nb");
  const toggle = $(".mn");
  if (box && toggle) {
    toggle.addEventListener("click", () => {
      const open = box.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    });

    $$(".nb nav a").forEach((link) =>
      link.addEventListener("click", () => {
        box.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Buka menu");
      })
    );
  }

  const links = $$(".nb nav a");
  const pill = $(".nb .pill");
  const nav = $(".nb nav");
  if (!pill || !nav || links.length === 0) return;

  let active = null;

  const move = (link) => {
    if (!link || !gsap || getComputedStyle(nav).display === "none") return;
    gsap.to(pill, {
      x: link.offsetLeft,
      width: link.offsetWidth,
      opacity: 1,
      duration: reduceMotion ? 0 : 0.5,
      ease: "expo.out",
    });
  };

  const hide = () => {
    if (gsap) gsap.to(pill, { opacity: 0, duration: reduceMotion ? 0 : 0.2 });
  };

  const setActive = (link) => {
    active = link || null;
    links.forEach((item) => item.classList.toggle("on", item === active));
    active ? move(active) : hide();
  };

  links.forEach((link) => link.addEventListener("mouseenter", () => move(link)));
  nav.addEventListener("mouseleave", () => (active ? move(active) : hide()));

  const pathname = window.location.pathname;
  const current = links.find((link) =>
    isActiveRoute(link.getAttribute("href"), pathname)
  );
  setActive(current || null);
}
