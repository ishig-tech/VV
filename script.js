(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile navigation */
  const navToggle = document.querySelector(".nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      const open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.hidden = open;
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  /* Scroll reveal */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length && !prefersReducedMotion) {
    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });

    /* Ensure above-the-fold sections animate on first paint */
    requestAnimationFrame(function () {
      revealEls.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < window.innerHeight * 0.92) {
          el.classList.add("is-visible");
          io.unobserve(el);
        }
      });
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  function animateCount(el, target, duration) {
    const start = performance.now();
    const from = 0;

    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(from + (target - from) * eased));
      if (t < 1) {
        requestAnimationFrame(frame);
      }
    }

    requestAnimationFrame(frame);
  }

  /* Impact counters + app mockup animations */
  const impactSection = document.querySelector(".section--impact");
  const appSection = document.querySelector(".section--app");

  function runImpactCounters() {
    document.querySelectorAll(".impact-card .count").forEach(function (el) {
      const target = parseInt(el.getAttribute("data-target"), 10);
      if (Number.isFinite(target)) {
        if (prefersReducedMotion) {
          el.textContent = String(target);
        } else {
          animateCount(el, target, 1400);
        }
      }
    });
  }

  function runAppDemo() {
    const numEl = document.querySelector(".app-score-num");
    const fill = document.querySelector(".app-score-fill");
    const line = document.querySelector(".chart-line");

    if (numEl) {
      const target = parseInt(numEl.getAttribute("data-target"), 10) || 87;
      if (prefersReducedMotion) {
        numEl.textContent = String(target);
      } else {
        animateCount(numEl, target, 1200);
      }
    }

    if (fill) {
      requestAnimationFrame(function () {
        fill.classList.add("is-animated");
      });
    }

    if (line && !prefersReducedMotion) {
      requestAnimationFrame(function () {
        line.classList.add("is-drawn");
      });
    } else if (line) {
      line.classList.add("is-drawn");
    }
  }

  let impactDone = false;
  let appDone = false;

  function checkSections() {
    if (!impactDone && impactSection) {
      const rect = impactSection.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.82) {
        impactDone = true;
        runImpactCounters();
      }
    }

    if (!appDone && appSection) {
      const rect = appSection.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.75) {
        appDone = true;
        runAppDemo();
      }
    }

    if (impactDone && appDone) {
      window.removeEventListener("scroll", onScroll);
    }
  }

  function onScroll() {
    checkSections();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  checkSections();
})();
