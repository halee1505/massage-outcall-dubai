"use strict";

const settings = {
  waNumber: "971559110574",
  telNumber: "+971559110574",
  telDisplay: "+971 55 911 0574",
  opener: "Hello Outcall Massage Dubai Luxury,"
};

const buildChatUrl = (message) =>
  `https://wa.me/${settings.waNumber}?text=${encodeURIComponent(message)}`;

const defaultMessage = `${settings.opener} I'd like to reserve a massage.`;

/* WhatsApp links */
document.querySelectorAll("[data-chat]").forEach((link) => {
  const topic = link.dataset.chat;
  const message = topic
    ? `${settings.opener} I'd like to reserve ${/^(a|an|the) /i.test(topic) ? topic : "a " + topic}.`
    : defaultMessage;
  link.href = buildChatUrl(message);
  link.target = "_blank";
  link.rel = "noopener";
});

/* Phone + year */
document.querySelectorAll("[data-tel]").forEach((el) => {
  el.href = `tel:${settings.telNumber}`;
  el.textContent = settings.telDisplay;
});
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* Header: hairline after scrolling, drop-down menu on small screens */
const header = document.getElementById("top");
const nav = document.getElementById("siteNav");
const toggle = document.getElementById("navToggle");
const setNav = (open) => {
  header.classList.toggle("nav-open", open);
  toggle.setAttribute("aria-expanded", String(open));
};
toggle.addEventListener("click", () => setNav(!header.classList.contains("nav-open")));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setNav(false)));
const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

/* Time-slot request card */
const slotButtons = [...document.querySelectorAll("#slots button")];
slotButtons.forEach((btn) =>
  btn.addEventListener("click", () => {
    slotButtons.forEach((b) => b.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
  })
);
document.getElementById("slotSend").addEventListener("click", () => {
  const time = (slotButtons.find((b) => b.getAttribute("aria-pressed") === "true") || slotButtons[0]).textContent;
  const treatment = document.getElementById("slotTreatment").value;
  const area = document.getElementById("slotArea").value.trim();
  const when = /^\d/.test(time) ? `at ${time}` : time.toLowerCase() === "asap" ? "as soon as possible" : "at another time (to be agreed)";
  const msg = `${settings.opener} I'd like to request ${treatment.toLowerCase()} ${when}${area ? ` in ${area}` : ""}.`;
  window.open(buildChatUrl(msg), "_blank", "noopener");
});
