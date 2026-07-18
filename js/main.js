/* ============================================================
   Oubay Hamzaoui — portfolio
   continuous-surface scroll experience · GSAP
   ============================================================ */

(function () {
  "use strict";

  // ---- CDN fallback: show everything, bail ----
  if (typeof gsap === "undefined") {
    document.documentElement.classList.add("no-js");
    var pre = document.querySelector(".loader");
    if (pre) pre.remove();
    return;
  }

  gsap.registerPlugin(ScrollTrigger, SplitText);

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // ============================================================
  // Lenis smooth scroll
  // ============================================================
  var lenis = null;
  if (typeof Lenis !== "undefined" && !reduced) {
    lenis = new Lenis({ lerp: 0.1 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (id.length > 1 && document.querySelector(id)) {
          e.preventDefault();
          lenis.scrollTo(id);
        }
      });
    });
  }

  // ============================================================
  // Live clock (Tunisia)
  // ============================================================
  var clock = document.querySelector("[data-clock]");
  if (clock) {
    var tick = function () {
      clock.textContent = new Date().toLocaleTimeString("en-GB", {
        timeZone: "Africa/Tunis",
        hour12: false
      });
    };
    tick();
    setInterval(tick, 1000);
  }

  // ============================================================
  // Cursor (mix-blend dot)
  // ============================================================
  var cursor = document.querySelector(".cursor");
  if (finePointer && cursor) {
    var cx = gsap.quickTo(cursor, "x", { duration: 0.15, ease: "power2.out" });
    var cy = gsap.quickTo(cursor, "y", { duration: 0.15, ease: "power2.out" });
    window.addEventListener("mousemove", function (e) {
      cx(e.clientX); cy(e.clientY);
    });
    document.querySelectorAll("a, button, [data-hover]").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove("is-hover"); });
    });
  }

  // touch devices: "click" reads wrong
  var coverHint = document.querySelector(".cover__hint");
  if (coverHint && !finePointer) coverHint.textContent = "( tap for wave )";

  // ============================================================
  // Mouse glow follows pointer
  // ============================================================
  var glowEl = document.querySelector("[data-glow]");
  if (finePointer && glowEl && !reduced) {
    var gx = gsap.quickTo(glowEl, "x", { duration: 1.1, ease: "power3.out" });
    var gy = gsap.quickTo(glowEl, "y", { duration: 1.1, ease: "power3.out" });
    window.addEventListener("mousemove", function (e) {
      gx(e.clientX); gy(e.clientY);
    });
  }

  // ============================================================
  // Magnetic elements
  // ============================================================
  if (finePointer && !reduced) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var mx = gsap.quickTo(el, "x", { duration: 0.4, ease: "power3.out" });
      var my = gsap.quickTo(el, "y", { duration: 0.4, ease: "power3.out" });
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.25);
        my((e.clientY - r.top - r.height / 2) * 0.25);
      });
      el.addEventListener("mouseleave", function () { mx(0); my(0); });
    });
  }

  // ============================================================
  // Loader → cover intro
  // ============================================================
  var loader = document.querySelector(".loader");
  var loaderWords = gsap.utils.toArray("[data-loader-word]");
  var loaderCount = document.querySelector("[data-loader-count]");

  gsap.set("[data-fade]", { y: 18 });
  gsap.set(".cover [data-line]", { yPercent: 115 });

  function coverIntro() {
    var tl = gsap.timeline({ defaults: { ease: "power4.out" } });

    tl.to(".cover__line--intro [data-line]", { yPercent: 0, duration: 1 }, 0);

    // name — per-character cascade behind the line mask
    var nameEl = document.querySelector(".cover__line--name [data-line]");
    var nameSplit = null;
    try { nameSplit = new SplitText(nameEl, { type: "chars" }); } catch (e) {}
    if (nameSplit && nameSplit.chars.length) {
      gsap.set(nameEl, { yPercent: 0 });
      // no revert — restoring raw text re-applies kerning pairs (A-Y, U-Y)
      // and the letters visibly shift; keep the split spans
      tl.from(nameSplit.chars, {
        yPercent: 130,
        rotate: 8,
        duration: 0.85,
        stagger: 0.035
      }, 0.18);
    } else {
      tl.to(".cover__line--name [data-line]", { yPercent: 0, duration: 1.15 }, 0.18);
    }

    // role — word by word
    var roleEl = document.querySelector(".cover__line--role [data-line]");
    var roleSplit = null;
    try { roleSplit = new SplitText(roleEl, { type: "words" }); } catch (e) {}
    if (roleSplit && roleSplit.words.length) {
      gsap.set(roleEl, { yPercent: 0 });
      tl.from(roleSplit.words, {
        yPercent: 120,
        duration: 0.9,
        stagger: 0.07,
        onComplete: function () { roleSplit.revert(); }
      }, 0.55);
    } else {
      tl.to(".cover__line--role [data-line]", { yPercent: 0, duration: 1.15 }, 0.55);
    }

    // the hand actually waves once the intro line lands;
    // drop the line mask first so the emoji isn't clipped top/bottom
    tl.set(".cover__line--intro", { overflow: "visible" }, 0.9);
    tl.to(".cover__wave", {
      keyframes: [
        { rotate: 22, duration: 0.16 },
        { rotate: -12, duration: 0.16 },
        { rotate: 18, duration: 0.16 },
        { rotate: 0, duration: 0.24 }
      ],
      ease: "power1.inOut"
    }, 0.95);

    tl.to("[data-fade]", {
      opacity: 1, y: 0, duration: 0.9, stagger: 0.08
    }, 0.6);
  }

  if (loader && !reduced) {
    var count = { v: 0 };
    var tl = gsap.timeline({
      onComplete: function () {
        loader.remove();
        coverIntro();
      }
    });

    // words roll through
    gsap.set(loaderWords, { yPercent: 120 });
    loaderWords.forEach(function (w, i) {
      tl.to(w, { yPercent: 0, duration: 0.45, ease: "power3.out" }, i * 0.55);
      if (i < loaderWords.length - 1) {
        tl.to(w, { yPercent: -120, duration: 0.45, ease: "power3.in" }, i * 0.55 + 0.5);
      }
    });
    tl.to(count, {
      v: 100,
      duration: loaderWords.length * 0.55 + 0.3,
      ease: "power2.inOut",
      onUpdate: function () {
        if (loaderCount) loaderCount.textContent = Math.round(count.v);
      }
    }, 0);
    tl.to(loader, {
      yPercent: -100,
      duration: 0.9,
      ease: "power4.inOut",
      delay: 0.1
    });
  } else {
    if (loader) loader.remove();
    if (reduced) {
      gsap.set("[data-fade],[data-fade-up]", { opacity: 1, y: 0 });
      gsap.set(".cover [data-line]", { yPercent: 0 });
      gsap.set(".cover__line--intro", { overflow: "visible" });
    } else {
      coverIntro();
    }
  }

  if (reduced) return; // static below this point

  // ============================================================
  // Interactive dot field — cursor bends it, click sends a wave
  // ============================================================
  (function dotField() {
    var canvas = document.querySelector("[data-dots]");
    var cover = document.querySelector(".cover");
    if (!canvas || !cover) return;

    var ctx = canvas.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var dots = [];
    var waves = [];
    var mouse = { x: -9999, y: -9999 };
    var w = 0, h = 0;
    var running = false;
    var rafId = null;

    function build() {
      dots.length = 0;
      var gap = Math.max(36, Math.min(56, w / 26));
      for (var y = gap / 2; y < h; y += gap) {
        for (var x = gap / 2; x < w; x += gap) {
          dots.push({ hx: x, hy: y, x: x, y: y, vx: 0, vy: 0 });
        }
      }
    }

    function resize() {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }

    function pointerPos(e) {
      var r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    cover.addEventListener("mousemove", function (e) {
      var p = pointerPos(e);
      mouse.x = p.x; mouse.y = p.y;
    });
    cover.addEventListener("mouseleave", function () {
      mouse.x = -9999; mouse.y = -9999;
    });
    cover.addEventListener("click", function (e) {
      var p = pointerPos(e);
      waves.push({ x: p.x, y: p.y, r: 0 });
    });
    cover.addEventListener("touchstart", function (e) {
      if (e.touches.length) {
        var r = canvas.getBoundingClientRect();
        waves.push({
          x: e.touches[0].clientX - r.left,
          y: e.touches[0].clientY - r.top,
          r: 0
        });
      }
    }, { passive: true });

    var R = 150;      // cursor influence radius
    var MAXD = Math.hypot;

    function frame() {
      ctx.clearRect(0, 0, w, h);

      for (var i = waves.length - 1; i >= 0; i--) {
        waves[i].r += 9;
        if (waves[i].r > MAXD(w, h)) waves.splice(i, 1);
      }

      for (var j = 0; j < dots.length; j++) {
        var d = dots[j];

        // cursor repel
        var dx = d.x - mouse.x, dy = d.y - mouse.y;
        var dist2 = dx * dx + dy * dy;
        if (dist2 < R * R) {
          var dist = Math.sqrt(dist2) || 1;
          var f = 1 - dist / R;
          d.vx += (dx / dist) * f * 1.7;
          d.vy += (dy / dist) * f * 1.7;
        }

        // wave push
        for (var k = 0; k < waves.length; k++) {
          var wx = d.hx - waves[k].x, wy = d.hy - waves[k].y;
          var wd = Math.hypot(wx, wy);
          var band = Math.abs(wd - waves[k].r);
          if (band < 44 && wd > 0) {
            var wf = (1 - band / 44) * 2.4;
            d.vx += (wx / wd) * wf;
            d.vy += (wy / wd) * wf;
          }
        }

        // spring home + damping
        d.vx += (d.hx - d.x) * 0.06;
        d.vy += (d.hy - d.y) * 0.06;
        d.vx *= 0.86;
        d.vy *= 0.86;
        d.x += d.vx;
        d.y += d.vy;

        // draw — displaced dots glow blue
        var off = Math.hypot(d.x - d.hx, d.y - d.hy);
        var t = Math.min(1, off / 24);
        ctx.beginPath();
        ctx.arc(d.x, d.y, 1.4 + t * 2, 0, 6.2832);
        ctx.fillStyle = t < 0.05
          ? "rgba(10, 15, 30, 0.22)"
          : "rgba(43, 89, 255, " + (0.25 + 0.65 * t).toFixed(3) + ")";
        ctx.fill();
      }

      if (running) rafId = requestAnimationFrame(frame);
    }

    function start() {
      if (!running) { running = true; rafId = requestAnimationFrame(frame); }
    }
    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
    }

    resize();
    window.addEventListener("resize", resize);

    // only animate while hero visible
    var io = new IntersectionObserver(function (entries) {
      entries[0].isIntersecting ? start() : stop();
    }, { threshold: 0 });
    io.observe(cover);
  })();

  // ============================================================
  // Cover parallax out
  // ============================================================
  gsap.to("[data-cover-content]", {
    yPercent: -14,
    ease: "none",
    scrollTrigger: {
      trigger: ".cover",
      start: "top top",
      end: "bottom top",
      scrub: true
    }
  });

  // ============================================================
  // About quote — word-by-word fill on scrub
  // ============================================================
  var quote = document.querySelector("[data-quote]");
  if (quote) {
    var qSplit = new SplitText(quote, { type: "words", wordsClass: "qw" });
    var qHl = ["isamm", "what", "if", "craft", "alive", "real", "time", "ai"];
    qSplit.words.forEach(function (w) {
      var t = w.textContent.toLowerCase().replace(/[^a-z]/g, "");
      if (qHl.indexOf(t) !== -1) w.classList.add("qw--hl");
    });
    gsap.to(qSplit.words, {
      opacity: 1,
      stagger: 0.06,
      ease: "none",
      scrollTrigger: {
        trigger: quote,
        start: "top 78%",
        end: "bottom 45%",
        scrub: 0.4
      }
    });
  }

  // ============================================================
  // Portrait clip reveal
  // ============================================================
  var portrait = document.querySelector("[data-portrait]");
  if (portrait) {
    gsap.from(portrait, {
      clipPath: "inset(0 0 100% 0)",
      duration: 1.3,
      ease: "power4.inOut",
      scrollTrigger: { trigger: portrait, start: "top 80%" }
    });
  }

  // ============================================================
  // Fade-up reveals
  // ============================================================
  gsap.utils.toArray("[data-fade-up]").forEach(function (el) {
    gsap.fromTo(el,
      { opacity: 0, y: 34 },
      {
        opacity: 1, y: 0, duration: 1, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%" }
      }
    );
  });

  // ============================================================
  // Featured projects — awrs mechanic: sticky section, container
  // height = viewport + horizontal overflow, scrub 1
  // ============================================================
  var mm = gsap.matchMedia();

  // same mechanic on all widths — CSS decides card/track sizing per breakpoint;
  // the two conditions make GSAP re-init (and re-measure) when crossing 768px
  mm.add({
    isDesktop: "(min-width: 768px)",
    isMobile: "(max-width: 767px)"
  }, function () {
    var wrap = document.querySelector("[data-work-wrap]");
    var track = document.querySelector("[data-work-track]");
    if (!wrap || !track) return;

    var setHeight = function () {
      gsap.set(wrap, {
        height: window.innerHeight + (track.scrollWidth - window.innerWidth)
      });
    };
    setHeight();

    var tween = gsap.to(track, {
      x: function () { return -(track.scrollWidth - window.innerWidth); },
      ease: "none",
      scrollTrigger: {
        trigger: wrap,
        start: "top top",
        end: "bottom bottom",
        scrub: 1,
        invalidateOnRefresh: true,
        onRefresh: setHeight
      }
    });

    ScrollTrigger.addEventListener("refreshInit", setHeight);
    ScrollTrigger.refresh();

    return function () {
      ScrollTrigger.removeEventListener("refreshInit", setHeight);
      if (tween.scrollTrigger) tween.scrollTrigger.kill();
      tween.kill();
      gsap.set(wrap, { height: "auto" });
    };
  });

  // heading entrance (awrs: children y30 → 0, stagger .15, once)
  var workHead = document.querySelector("[data-work-head]");
  if (workHead) {
    gsap.fromTo(workHead.children,
      { y: 30, opacity: 0 },
      {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.15, ease: "power3.out",
        scrollTrigger: { trigger: workHead, start: "top 85%", once: true }
      }
    );
  }

  // ============================================================
  // Skills grid entrance (awrs: scale .8, back.out(1.7), stagger .04)
  // ============================================================
  var skillsGrid = document.querySelector("[data-skills-grid]");
  if (skillsGrid) {
    gsap.fromTo(".skill-item",
      { scale: 0.8, opacity: 0 },
      {
        scale: 1, opacity: 1, duration: 0.5, stagger: 0.04, ease: "back.out(1.7)",
        scrollTrigger: { trigger: skillsGrid, start: "top 80%", once: true }
      }
    );
  }

  // ============================================================
  // "open to explore" bubble — follows cursor inside cards
  // ============================================================
  if (finePointer) {
    document.querySelectorAll(".pcard").forEach(function (card) {
      var bubble = card.querySelector("[data-bubble]");
      if (!bubble) return;

      var bx = gsap.quickTo(bubble, "x", { duration: 0.3, ease: "power2.out" });
      var by = gsap.quickTo(bubble, "y", { duration: 0.3, ease: "power2.out" });

      function rel(e) {
        var r = card.getBoundingClientRect();
        return {
          x: e.clientX - r.left - r.width / 2,
          y: e.clientY - r.top - r.height / 2
        };
      }

      card.addEventListener("mouseenter", function (e) {
        var p = rel(e);
        gsap.set(bubble, { x: p.x, y: p.y, scale: 0, opacity: 1 });
        gsap.to(bubble, { scale: 1, duration: 0.35, ease: "back.out(1.7)" });
      });
      card.addEventListener("mousemove", function (e) {
        var p = rel(e);
        bx(p.x); by(p.y);
      });
      card.addEventListener("mouseleave", function () {
        gsap.to(bubble, { scale: 0, opacity: 0, duration: 0.2, ease: "power2.in" });
      });
    });
  }

  // ============================================================
  // Case studies — data + overlay
  // ============================================================
  var PROJECTS = {
    bigeek: {
      title: "BI GEEK",
      logo: "B",
      color: "#8b0f82",
      tagline: "Online training & learning platform — live at bi-geek.net",
      img: "assets/bi-geek/home.webp",
      live: "https://bi-geek.net",
      repo: "https://github.com/oubayhamzaoui5/bi-geek",
      desc: "End-of-studies project built with BI Geek, a professional training center in Tunisia. A complete learning platform replacing scattered forms, spreadsheets and drive folders with a public catalog, enrollment pipeline, role-based dashboards, live sessions, assignments, attendance and notifications. Built over four months and deployed on a VPS with Coolify.",
      features: [
        "Public site: catalog, course & bootcamp pages, enrollment workflow",
        "4 roles with dedicated dashboards — student, instructor, admin agent, super admin",
        "Groups & live session planning with Google Meet integration and attendance tracking",
        "Homework & quiz assignments with submissions and follow-up",
        "Web push notifications: enrollment alerts, daily session attendance checks",
        "Production deployment on VPS with Coolify, backups and recovery plan"
      ],
      stats: [
        { label: "status", value: "in production" },
        { label: "user roles", value: "4" },
        { label: "backend", value: "PocketBase" }
      ],
      tech: ["Next.js", "React", "TypeScript", "PocketBase", "Coolify", "VPS"]
    },
    magic: {
      title: "Magic Website",
      logo: "M",
      color: "#0a5d50",
      tagline: "Animated agency website — live at magicbrandingco.com",
      img: "assets/project-magic.png",
      live: "https://www.magicbrandingco.com/",
      repo: "https://github.com/oubayhamzaoui5/magic_agency",
      desc: "A handcrafted digital showcase for Magic 360, a Tunisian communication and marketing agency. The single-page experience turns nine service areas into one coherent story, adds animated brand moments, partner proof, SEO foundations, and direct WhatsApp conversion.",
      features: [
        "Animated responsive hero built around the Magic identity",
        "Nine service pillars organized into a clear agency narrative",
        "Dedicated outdoor display, events, and B2B storytelling",
        "Partner proof and direct WhatsApp conversion paths",
        "Semantic HTML, metadata, structured data, and sitemap"
      ],
      stats: [
        { label: "format", value: "single-page" },
        { label: "status", value: "live" },
        { label: "stack", value: "vanilla" }
      ],
      tech: ["HTML", "CSS", "JavaScript", "SEO"]
    },
    rushtype: {
      title: "RushType",
      logo: "R",
      color: "#00e65c",
      tagline: "Retro typing game built for speed",
      img: "assets/project-rushtype.svg",
      live: "https://oubayhamzaoui5.github.io/RushType/",
      repo: "https://github.com/oubayhamzaoui5/RushType",
      desc: "A desktop browser typing game with a neon-pixel identity. Players choose a difficulty, type START to enter a 30-second round, clear randomized words, build a score multiplier, and chase a locally saved best score.",
      features: [
        "Keyboard-only start and play loop",
        "Easy, medium, and hard word pools",
        "Accuracy feedback for every typed letter",
        "Combo multiplier for flawless words",
        "Difficulty-specific best scores saved locally"
      ],
      stats: [
        { label: "round", value: "30 sec" },
        { label: "modes", value: "3" },
        { label: "stack", value: "vanilla" }
      ],
      tech: ["HTML", "CSS", "JavaScript", "LocalStorage"]
    },
    kartaja: {
      title: "Kartaja Export",
      logo: "K",
      color: "#355e3b",
      tagline: "Multilingual B2B export platform",
      img: "assets/project-kartaja.png",
      live: "https://kartajaexport.com/en",
      repo: "https://github.com/oubayhamzaoui5/kartaja",
      desc: "A multilingual export platform connecting authentic Tunisian products with international buyers. Dedicated Golden Aura olive-oil and Oasis Gold date journeys combine brand storytelling with certifications, packaging specifications, logistics, catalogs, and quote conversion.",
      features: [
        "Five localized language routes",
        "Dedicated olive-oil and Deglet Nour product journeys",
        "Packaging, certification, and logistics specifications",
        "Catalog downloads and quote/contact conversion",
        "Localized metadata and structured product data"
      ],
      stats: [
        { label: "locales", value: "5" },
        { label: "products", value: "2" },
        { label: "stack", value: "Next.js" }
      ],
      tech: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion"]
    }
  };

  var study = document.querySelector("[data-study]");
  if (study) {
    var sEls = {
      hero: study.querySelector("[data-study-hero]"),
      logo: study.querySelector("[data-study-logo]"),
      title: study.querySelector("[data-study-title]"),
      tagline: study.querySelector("[data-study-tagline]"),
      img: study.querySelector("[data-study-img]"),
      desc: study.querySelector("[data-study-desc]"),
      features: study.querySelector("[data-study-features]"),
      stats: study.querySelector("[data-study-stats]"),
      tech: study.querySelector("[data-study-tech]"),
      live: study.querySelector("[data-study-live]"),
      repo: study.querySelector("[data-study-repo]"),
      panel: study.querySelector(".study__panel")
    };

    function openStudy(key) {
      var p = PROJECTS[key];
      if (!p) return;

      study.style.setProperty("--pc", p.color);
      sEls.logo.textContent = p.logo;
      sEls.title.textContent = p.title;
      sEls.tagline.textContent = p.tagline;
      sEls.img.classList.remove("img-missing");
      sEls.img.src = p.img;
      sEls.desc.textContent = p.desc;

      sEls.features.innerHTML = "";
      p.features.forEach(function (f) {
        var li = document.createElement("li");
        li.textContent = f;
        sEls.features.appendChild(li);
      });

      sEls.stats.innerHTML = "";
      p.stats.forEach(function (s) {
        var div = document.createElement("div");
        div.className = "study__stat";
        var b = document.createElement("b");
        b.textContent = s.value;
        var span = document.createElement("span");
        span.textContent = s.label;
        div.appendChild(b);
        div.appendChild(span);
        sEls.stats.appendChild(div);
      });

      sEls.tech.innerHTML = "";
      p.tech.forEach(function (t) {
        var span = document.createElement("span");
        span.textContent = t;
        sEls.tech.appendChild(span);
      });

      if (sEls.live) {
        sEls.live.href = p.live || "#";
        sEls.live.style.display = p.live ? "" : "none";
        if (p.live) { sEls.live.target = "_blank"; sEls.live.rel = "noopener"; }
      }
      if (sEls.repo) {
        sEls.repo.href = p.repo || "#";
        sEls.repo.style.display = p.repo ? "" : "none";
        if (p.repo) { sEls.repo.target = "_blank"; sEls.repo.rel = "noopener"; }
      }

      study.classList.add("is-open");
      study.setAttribute("aria-hidden", "false");
      sEls.panel.scrollTop = 0;
      if (lenis) lenis.stop();

      gsap.fromTo(".study__backdrop", { opacity: 0 }, { opacity: 1, duration: 0.35 });
      gsap.fromTo(sEls.panel,
        { opacity: 0, y: 44, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: "power3.out" }
      );
    }

    function closeStudy() {
      gsap.to(sEls.panel, {
        opacity: 0, y: 30, scale: 0.98, duration: 0.3, ease: "power2.in"
      });
      gsap.to(".study__backdrop", {
        opacity: 0, duration: 0.3,
        onComplete: function () {
          study.classList.remove("is-open");
          study.setAttribute("aria-hidden", "true");
          if (lenis) lenis.start();
        }
      });
    }

    document.querySelectorAll("[data-open]").forEach(function (card) {
      card.addEventListener("click", function () {
        openStudy(card.getAttribute("data-open"));
      });
    });
    study.querySelectorAll("[data-study-close]").forEach(function (el) {
      el.addEventListener("click", closeStudy);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && study.classList.contains("is-open")) closeStudy();
    });
  }

  // ============================================================
  // Contact headline lines
  // ============================================================
  gsap.utils.toArray(".contact [data-line]").forEach(function (line, i) {
    gsap.from(line, {
      yPercent: 115,
      duration: 1.1,
      delay: i * 0.1,
      ease: "power4.out",
      scrollTrigger: { trigger: line, start: "top 88%" }
    });
  });

})();
