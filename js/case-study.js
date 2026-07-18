(function () {
  "use strict";

  var progress = document.querySelector("[data-case-progress]");
  var updateProgress = function () {
    if (!progress) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var value = max > 0 ? window.scrollY / max : 0;
    progress.style.transform = "scaleX(" + Math.min(1, Math.max(0, value)) + ")";
  };

  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -5%" });
    reveals.forEach(function (el) { observer.observe(el); });
  }

  var dialog = document.querySelector("[data-lightbox-dialog]");
  if (dialog) {
    var dialogImage = dialog.querySelector("[data-lightbox-image]");
    var dialogCaption = dialog.querySelector("[data-lightbox-caption]");
    var close = function () { dialog.close(); };

    document.querySelectorAll("[data-lightbox]").forEach(function (button) {
      button.addEventListener("click", function () {
        var source = button.querySelector("img");
        if (!source) return;
        dialogImage.src = source.currentSrc || source.src;
        dialogImage.alt = source.alt;
        dialogCaption.textContent = source.alt;
        dialog.showModal();
      });
    });

    dialog.querySelector("[data-lightbox-close]").addEventListener("click", close);
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) close();
    });
  }

  var toTop = document.querySelector("[data-to-top]");
  if (toTop) {
    toTop.addEventListener("click", function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    });
  }
})();
