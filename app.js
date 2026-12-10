(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer year ---------- */
  var year = new Date().getFullYear();
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(year);
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");

  revealEls.forEach(function (el) {
    var delay = el.getAttribute("data-delay");
    if (delay) {
      el.style.setProperty("--reveal-delay", delay + "ms");
    }
  });

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Header state ---------- */
  var header = document.getElementById("site-header");
  var scrollQueued = false;

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
    scrollQueued = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (scrollQueued) return;
      scrollQueued = true;
      window.requestAnimationFrame(updateHeader);
    },
    { passive: true }
  );
  updateHeader();

  /* ---------- Active nav link ---------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = Array.prototype.slice.call(document.querySelectorAll("main section[id]"));

  function setActive(id) {
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );

    sections.forEach(function (section) {
      navObserver.observe(section);
    });
  }

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.getElementById("menuToggle");
  var siteNav = document.getElementById("site-nav");
  var menuScrim = document.getElementById("menuScrim");

  function setMenuChrome(open) {
    if (header) header.classList.toggle("is-nav-open", open);
    if (menuScrim) menuScrim.classList.toggle("is-open", open);
  }

  function closeMenu() {
    if (!menuToggle || !siteNav) return;
    siteNav.classList.remove("is-open");
    menuToggle.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    setMenuChrome(false);
  }

  function openMenu() {
    if (!menuToggle || !siteNav) return;
    siteNav.classList.add("is-open");
    menuToggle.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");
    setMenuChrome(true);
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", function () {
      if (siteNav.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    siteNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    if (menuScrim) {
      menuScrim.addEventListener("click", closeMenu);
    }

    document.addEventListener("click", function (event) {
      if (!siteNav.classList.contains("is-open")) return;
      if (siteNav.contains(event.target) || menuToggle.contains(event.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) closeMenu();
    });
  }

  /* ---------- Copy email ---------- */
  var email = "dz.dev.horror@gmail.com";
  var copyButton = document.getElementById("copyEmail");
  var copyLabel = copyButton ? copyButton.querySelector(".copy-label") : null;
  var toast = document.getElementById("toast");
  var toastTimer;
  var copyTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("show");
    }, 2000);
  }

  function legacyCopy() {
    var input = document.createElement("textarea");
    input.value = email;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    input.remove();
    return copied;
  }

  function flashCopied() {
    if (!copyButton || !copyLabel) return;
    copyButton.classList.add("is-copied");
    copyLabel.textContent = "Copied";
    window.clearTimeout(copyTimer);
    copyTimer = window.setTimeout(function () {
      copyButton.classList.remove("is-copied");
      copyLabel.textContent = "Copy email";
    }, 1800);
  }

  function copyEmail() {
    function onCopied() {
      flashCopied();
      showToast("Email copied to clipboard");
    }

    function onFailed() {
      showToast(legacyCopy() ? "Email copied to clipboard" : "Copy failed. Select the email instead");
    }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(onCopied, onFailed);
    } else if (legacyCopy()) {
      onCopied();
    } else {
      onFailed();
    }
  }

  if (copyButton) {
    copyButton.addEventListener("click", copyEmail);
  }

  document.addEventListener("keydown", function (event) {
    if (event.key !== "c" && event.key !== "C") return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;

    var target = event.target;
    var typing =
      target &&
      (target.isContentEditable ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

    if (!typing) copyEmail();
  });

})();
