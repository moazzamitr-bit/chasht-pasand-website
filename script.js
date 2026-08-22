/* چاشت‌پسند — تعاملات رابط کاربری */
(function () {
  "use strict";

  /* منوی موبایل */
  const menuButton = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".main-nav");
  if (menuButton && menu) {
    menuButton.addEventListener("click", () => {
      const open = menu.classList.toggle("open");
      menuButton.setAttribute("aria-expanded", String(open));
    });
    menu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menu.classList.remove("open");
        menuButton.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* هدر چسبان */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("is-stuck", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* انیمیشن ورود بخش‌ها */
  const revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12 }
    );
    revealables.forEach((el) => observer.observe(el));
  } else {
    revealables.forEach((el) => el.classList.add("visible"));
  }

  /* اسلایدرهای افقی */
  document.querySelectorAll(".carousel-nav").forEach((button) => {
    button.addEventListener("click", () => {
      const track = document.getElementById(button.dataset.carousel + "-track");
      if (!track) return;
      const card = track.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 20 : 280;
      /* در حالت راست‌به‌چپ، scrollLeft منفی است */
      track.scrollBy({ left: button.dataset.dir === "next" ? -step : step, behavior: "smooth" });
    });
  });

  /* حلقه‌های زنجیره ارزش */
  const chainNodes = document.querySelectorAll(".chain-node");
  chainNodes.forEach((node) => {
    node.addEventListener("click", () => {
      chainNodes.forEach((item) => item.classList.remove("is-active"));
      node.classList.add("is-active");
    });
  });

  /* فرم تماس */
  const contactForm = document.querySelector("#contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      form.querySelector(".form-success").classList.add("show");
      form.reset();
    });
  }
})();
