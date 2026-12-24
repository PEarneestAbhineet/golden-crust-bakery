/* ===================================================================
   BUSINESS SETTINGS
   BEFORE COMMERCIAL DELIVERY, replace every SAMPLE value below with
   the client's verified details, then remove the demo notices in
   index.html. Also update the backup copies of these in index.html.
   =================================================================== */
const bakeryConfig = {
  contactMethod: "email",                    // "email", "phone" or "whatsapp"
  businessName: "Golden Crust Bakery",
  address: "123 Main Street, Austin, TX 78701, USA", // SAMPLE
  email: "hello@goldencrustbakery.example",  // SAMPLE
  phone: "+15125550148",                     // SAMPLE, used for tel: links
  phoneDisplay: "+1 (512) 555-0148",         // SAMPLE
  whatsapp: "",                              // country code + number, digits only
  defaultMessage: "Hello Golden Crust Bakery, I would like to enquire about placing an order.",

  /* FORMSPREE: create a form at formspree.io, then paste its endpoint
     here (it looks like https://formspree.io/f/your-form-id).
     Leave empty until you have a real one. */
  formspreeEndpoint: ""
};

(() => {
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => document.querySelectorAll(selector);
  const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const isNumber = (value) => /^\+?\d{7,15}$/.test(value);

  // Returns the link for the chosen method, or null if it is not configured.
  function contactLink(product) {
    const { contactMethod, email, phone, whatsapp, businessName, defaultMessage } = bakeryConfig;
    const message = product ? `${defaultMessage}\r\n\r\nProduct: ${product.name} (${product.price})` : defaultMessage;
    const subject = product ? `Order enquiry: ${product.name}` : `Order enquiry for ${businessName}`;

    if (contactMethod === "email" && isEmail(email)) {
      return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    }
    if (contactMethod === "phone" && isNumber(phone)) return `tel:${phone}`;
    if (contactMethod === "whatsapp" && isNumber(whatsapp)) {
      return `https://wa.me/${whatsapp.replace("+", "")}?text=${encodeURIComponent(message)}`;
    }
    return null;
  }

  // Points a link at the channel. Unconfigured links lead to the contact section.
  function setLink(link, product) {
    const url = contactLink(product);
    link.href = url || "#contact";
    if (url && bakeryConfig.contactMethod === "whatsapp") {
      link.target = "_blank";
      link.rel = "noopener";
    }
  }

  function applyContactDetails() {
    $$(".js-order").forEach((link) => setLink(link));
    $$(".js-enquire").forEach((link) => {
      const card = link.closest(".card");
      const name = card.querySelector("h3").textContent;
      setLink(link, { name, price: card.querySelector(".price").textContent });
      link.setAttribute("aria-label", `${link.textContent}: ${name}`);
    });

    const notes = {
      email: "Email links open your email app. Nothing is sent until you press Send.",
      phone: "Order buttons open your phone dialler on devices that can make calls.",
      whatsapp: "Order buttons open WhatsApp. Nothing is sent until you press Send."
    };
    $(".order-note").textContent = contactLink()
      ? notes[bakeryConfig.contactMethod]
      : "Online ordering is not set up yet. Please check back soon.";

    $(".js-address").textContent = bakeryConfig.address;
    const map = $(".map");
    const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(bakeryConfig.address).replace(/%20/g, "+").replace(/%2C/g, ",")}&output=embed`;
    if (map.getAttribute("src") !== mapUrl) map.src = mapUrl;

    $(".js-phone").href = `tel:${bakeryConfig.phone}`;
    $(".js-phone").textContent = bakeryConfig.phoneDisplay;
    $(".js-email").href = `mailto:${bakeryConfig.email}`;
    $(".js-email").textContent = bakeryConfig.email;
  }

  // ----- Enquiry form -----
  function setupForm() {
    const form = $(".enquiry");
    const button = form.querySelector("button");
    const status = $(".form-status");
    const fields = [...form.querySelectorAll("[required]")];
    const connected = () => bakeryConfig.formspreeEndpoint.startsWith("https://");
    const notConnected = "This enquiry form is not connected yet, so it cannot send messages.";
    let sending = false;

    function showStatus(text, type = "") {
      status.textContent = text;
      status.dataset.type = type;
    }

    // Checks one field and shows its message. Returns true when valid.
    function validate(field) {
      const value = field.value.trim();
      let error = "";
      if (!value) error = `Please enter your ${{ name: "name", email: "email address", message: "enquiry" }[field.name]}.`;
      else if (field.name === "email" && !isEmail(value)) error = "Please enter an email like name@example.com.";
      $(`#${field.id}-error`).textContent = error;
      field.setAttribute("aria-invalid", String(Boolean(error)));
      return !error;
    }

    fields.forEach((field) => field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validate(field);
    }));

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (sending) return;
      const invalid = fields.filter((field) => !validate(field));
      if (invalid.length) {
        showStatus("Please correct the highlighted fields.", "error");
        invalid[0].focus();
        return;
      }
      if (!connected()) return showStatus(notConnected, "error");

      sending = true;
      button.setAttribute("aria-disabled", "true");
      button.textContent = "Sending…";
      showStatus("");
      try {
        // To use another form service, change this request.
        const response = await fetch(bakeryConfig.formspreeEndpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
          signal: AbortSignal.timeout(15000)
        });
        if (!response.ok) throw new Error(`Form service returned ${response.status}`);
        form.reset();
        fields.forEach((field) => field.removeAttribute("aria-invalid"));
        showStatus("Thank you. Your enquiry has been submitted.", "success");
      } catch (error) {
        console.error(error);
        showStatus("We couldn’t confirm your enquiry was sent. Your text is still here, so please try again or contact us directly.", "error");
      } finally {
        sending = false;
        button.removeAttribute("aria-disabled");
        button.textContent = "Submit Enquiry";
      }
    });

    button.disabled = false;
    if (!connected()) showStatus(notConnected);
  }

  // ----- Navigation and footer -----
  function setupPage() {
    const toggle = $(".nav-toggle");
    const menu = $("#nav-menu");
    const setMenu = (open) => {
      menu.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    ["click", "focusin"].forEach((type) => document.addEventListener(type, (event) => {
      if (!event.target.closest(".header")) setMenu(false);
    }));
    window.matchMedia("(min-width: 900px)").addEventListener("change", () => setMenu(false));
    $$("[data-placeholder]").forEach((link) => link.addEventListener("click", (event) => event.preventDefault()));
    $("#year").textContent = new Date().getFullYear();
  }

  setupPage();
  applyContactDetails();
  setupForm();
})();
