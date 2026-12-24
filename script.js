// ===== Contact settings: edit these for each client =====
const CONFIG = {
  channel: "email", // "email", "phone" or "whatsapp"
  phoneDisplay: "+1 (512) 555-0148",
  phoneNumber: "+15125550148",
  email: "hello@goldencrustbakery.example",
  whatsappNumber: "15125550148", // country code + number, digits only
  subject: "Order inquiry",
  message: "Hello Golden Crust Bakery, I'd like to ask about placing an order."
};
// ========================================================

(() => {
  const toggle = document.querySelector(".nav-toggle");
  const menu = document.querySelector("#nav-menu");

  // Builds the link for the selected ordering channel.
  function orderLink() {
    const message = encodeURIComponent(CONFIG.message);
    if (CONFIG.channel === "phone") return `tel:${CONFIG.phoneNumber}`;
    if (CONFIG.channel === "whatsapp") {
      return `https://wa.me/${CONFIG.whatsappNumber}?text=${message}`;
    }
    return `mailto:${CONFIG.email}?subject=${encodeURIComponent(CONFIG.subject)}&body=${message}`;
  }

  // Applies the settings to every order, phone and email link.
  function applyContactDetails() {
    document.querySelectorAll(".js-order").forEach((link) => {
      link.href = orderLink();
      if (CONFIG.channel === "whatsapp") {
        link.target = "_blank";
        link.rel = "noopener";
      }
    });
    document.querySelectorAll(".js-phone").forEach((link) => {
      link.href = `tel:${CONFIG.phoneNumber}`;
      link.textContent = CONFIG.phoneDisplay;
    });
    document.querySelectorAll(".js-email").forEach((link) => {
      link.href = `mailto:${CONFIG.email}`;
      link.textContent = CONFIG.email;
    });
  }

  // Opens or closes the mobile menu and keeps ARIA attributes in step.
  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Close when clicking or tabbing outside the header.
  ["click", "focusin"].forEach((type) => {
    document.addEventListener(type, (event) => {
      if (!event.target.closest(".header")) setMenu(false);
    });
  });

  window.matchMedia("(min-width: 900px)").addEventListener("change", () => setMenu(false));

  // Demo social links stay on the page until real profiles are added.
  document.querySelectorAll("[data-placeholder]").forEach((link) => {
    link.addEventListener("click", (event) => event.preventDefault());
  });

  document.querySelector("#year").textContent = new Date().getFullYear();
  applyContactDetails();
})();
