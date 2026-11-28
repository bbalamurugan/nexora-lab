const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle?.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
  });
});

const filterButtons = document.querySelectorAll(".filter-button");
const publicationItems = document.querySelectorAll(".publication-item");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.filter;

    publicationItems.forEach((item) => {
      item.classList.toggle("hidden", filter !== "all" && item.dataset.year !== filter);
    });
  });
});

const sections = document.querySelectorAll("main section[id]");
const desktopLinks = document.querySelectorAll(".nav-links a");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    desktopLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55%", threshold: 0 });

sections.forEach((section) => observer.observe(section));

const revealTargets = document.querySelectorAll([
  ".intro-video-layout",
  ".vc-message-layout",
  ".pi-message-layout",
  ".section-heading",
  ".research-card",
  ".infrastructure-items article",
  ".ongoing-card",
  ".profile-card",
  ".gallery-card",
  ".mou-logo-placeholder",
  ".publication-item",
  ".cta-layout"
].join(", "));

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  revealTargets.forEach((element, index) => {
    element.classList.add("reveal-on-scroll");
    element.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    revealObserver.observe(element);
  });
}

const contactForm = document.querySelector("#contact-form");
contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  const data = new FormData(form);
  const status = document.querySelector("#form-status");
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonContent = submitButton.innerHTML;
  const subject = data.get("subject");
  const body = [
    `Inquiry type: ${data.get("inquiry")}`,
    `Name: ${data.get("name")}`,
    `Email: ${data.get("email")}`,
    `Organization: ${data.get("organization") || "Not provided"}`,
    "",
    data.get("message")
  ].join("\n");
  const mailto = `mailto:balamurugan.balusamy@dxb.manipal.edu?subject=${encodeURIComponent(`[Nexora Lab] ${subject}`)}&body=${encodeURIComponent(body)}`;

  const showStatus = (message, className) => {
    if (!status) return;
    status.textContent = message;
    status.className = `form-status ${className}`;
  };

  const showFallback = (message) => {
    showStatus(`${message} You can still `, "error");
    if (!status) return;
    const fallbackLink = document.createElement("a");
    fallbackLink.href = mailto;
    fallbackLink.textContent = "open a prefilled email draft";
    status.append(fallbackLink, ".");
  };

  const recipient = "balamurugan.balusamy@dxb.manipal.edu";
  const payload = Object.fromEntries(data.entries());
  payload._subject = `[Nexora Lab] ${subject}`;
  payload._replyto = data.get("email");

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
  }

  showStatus("Sending your inquiry...", "");

  try {
    const response = await fetch(`https://formsubmit.co/ajax/${recipient}`, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      }
    });
    const result = await response.json();

    if (!response.ok || String(result.success).toLowerCase() !== "true") {
      throw new Error(result.message || "FormSubmit did not accept the inquiry.");
    }

    form.reset();
    showStatus(
      "Your inquiry was accepted by FormSubmit. If this is the first submission, delivery will be enabled after the recipient confirms FormSubmit's activation email.",
      "success"
    );
  } catch (error) {
    console.error("Contact form submission failed:", error);
    showFallback("We couldn't submit your inquiry through FormSubmit. Please try again or email us directly.");
  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonContent;
    }
  }
});
