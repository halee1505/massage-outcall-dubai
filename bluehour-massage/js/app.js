"use strict";

const settings = {
  waNumber: "971500000004",
  telNumber: "+971500000004",
  telDisplay: "+971 50 000 0004",
  opener: "Good evening Blue Hour,"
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

/* Mobile nav */
const nav = document.getElementById("siteNav");
document.getElementById("navToggle").addEventListener("click", () => nav.classList.toggle("open"));
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));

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
  const when = /^\d/.test(time) ? `at ${time}` : time.toLowerCase() === "asap" ? "as soon as possible" : "later tonight";
  const msg = `${settings.opener} I'd like to request ${treatment.toLowerCase()} ${when}${area ? ` in ${area}` : ""}.`;
  window.open(buildChatUrl(msg), "_blank", "noopener");
});

/* Hotel / resident tabs */
const tabs = document.querySelectorAll("[data-tab]");
tabs.forEach((tab) =>
  tab.addEventListener("click", () => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", String(active));
      document.getElementById(`panel-${t.dataset.tab}`).classList.toggle("is-active", active);
    });
  })
);

/* FAQ accordion */
document.querySelectorAll(".answer").forEach((item) => {
  const body = item.querySelector(".answer__a");
  item.querySelector(".answer__q").addEventListener("click", () => {
    const open = item.classList.toggle("open");
    body.style.maxHeight = open ? `${body.scrollHeight}px` : "0";
  });
});
