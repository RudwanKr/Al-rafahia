document.addEventListener("DOMContentLoaded", function () {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // ==============================
  // HEADER, PROGRESS & NAVIGATION
  // ==============================

  const header = document.getElementById("header");
  const navMenu = document.getElementById("navMenu");
  const navBackdrop = document.getElementById("navBackdrop");
  const mobileMenuToggle = document.getElementById("mobileMenuToggle");
  const mobileMenuClose = document.getElementById("mobileMenuClose");
  const navLinks = document.querySelectorAll(".nav-link");
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const sections = document.querySelectorAll("section[id]");

  function setMenuOpen(isOpen) {
    if (!navMenu || !mobileMenuToggle) return;
    navMenu.classList.toggle("active", isOpen);
    if (navBackdrop) navBackdrop.classList.toggle("active", isOpen);
    document.body.style.overflow = isOpen ? "hidden" : "";
    mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
    const icon = mobileMenuToggle.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-bars", !isOpen);
      icon.classList.toggle("fa-times", isOpen);
    }
  }

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener("click", function () {
      const isOpen = !navMenu.classList.contains("active");
      setMenuOpen(isOpen);
    });
  }

  if (mobileMenuClose) {
    mobileMenuClose.addEventListener("click", () => setMenuOpen(false));
  }

  if (navBackdrop) {
    navBackdrop.addEventListener("click", () => setMenuOpen(false));
  }

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960 && navMenu && navMenu.classList.contains("active")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && navMenu && navMenu.classList.contains("active")) {
      setMenuOpen(false);
    }
  });

  // Smooth Scroll for Anchor Links (including logo & drawer logo)
  document.querySelectorAll('.nav-link, .logo, .drawer-logo').forEach((link) => {
    link.addEventListener("click", function (e) {
      const href = this.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      e.preventDefault();
      const target = document.querySelector(href);
      if (!target) return;
      setMenuOpen(false);
      const offset = header ? header.offsetHeight + 10 : 80;
      window.scrollTo({
        top: target.offsetTop - offset,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  });

  // Combined Scroll Handler (throttled via rAF)
  let scrollTicking = false;
  function onScroll() {
    const scrollY = window.pageYOffset || document.documentElement.scrollTop;

    if (header) {
      header.classList.toggle("scrolled", scrollY > 60);
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", scrollY > 500);
    }

    if (scrollProgress) {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    }

    let current = "";
    const offset = (header ? header.offsetHeight : 80) + 120;
    sections.forEach((section) => {
      if (scrollY >= section.offsetTop - offset) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        link.classList.toggle("active", href === `#${current}`);
      }
    });

    scrollTicking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(onScroll);
        scrollTicking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  // ==============================
  // SCROLL REVEAL ANIMATIONS
  // ==============================

  const revealEls = document.querySelectorAll(".reveal-up, .reveal-scale");
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = Number(entry.target.dataset.delay || 0);
            if (delay > 0) {
              entry.target.style.transitionDelay = `${delay}ms`;
            }
            entry.target.classList.add("visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // ==============================
  // ANIMATED STAT COUNTERS
  // ==============================

  const statNums = document.querySelectorAll(".stat-num[data-count]");
  function animateCounter(el) {
    const target = Number(el.dataset.count || 0);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";

    if (prefersReducedMotion) {
      el.textContent = `${prefix}${target}${suffix}`;
      return;
    }

    const duration = 1100;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    }
    requestAnimationFrame(step);
  }

  if (statNums.length) {
    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const counterObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.4 }
      );
      statNums.forEach((el) => counterObserver.observe(el));
    } else {
      statNums.forEach(animateCounter);
    }
  }

  // ==============================
  // PARALLAX FLOATING TOY BLOCKS
  // ==============================

  const parallaxItems = document.querySelectorAll(".shape-parallax[data-speed]");
  if (!prefersReducedMotion && parallaxItems.length && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener(
      "mousemove",
      function (e) {
        const mx = e.clientX / window.innerWidth - 0.5;
        const my = e.clientY / window.innerHeight - 0.5;
        parallaxItems.forEach((item) => {
          const speed = Number(item.dataset.speed || 15);
          item.style.transform = `translate3d(${mx * speed}px, ${my * speed}px, 0)`;
        });
      },
      { passive: true }
    );
  }

  // ==============================
  // SUBTLE 3D TILT ON CARDS
  // ==============================

  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("mousemove", function (e) {
        const rect = this.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        this.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", function () {
        this.style.transform = "";
      });
    });
  }

  // ==============================
  // HERO FLOATING CATEGORIES SHUFFLE
  // ==============================

  const heroCategoryCards = document.querySelectorAll("[data-hero-card]");
  if (heroCategoryCards.length >= 2) {
    const heroMode = document.body.dataset.heroMode || "toys";
    const heroCategories =
      heroMode === "sports"
        ? [
            {
              title: "اللياقة والجيم",
              subtitle: "أجهزة كارديو وأوزان احترافية",
              icon: "fas fa-dumbbell",
              bg: "bg-red",
            },
            {
              title: "الرياضات الجماعية",
              subtitle: "كرة قدم، سلة وطائرة",
              icon: "fas fa-futbol",
              bg: "bg-dark",
            },
            {
              title: "الرياضات القتالية",
              subtitle: "ملاكمة، تايكوندو وMMA",
              icon: "fas fa-fist-raised",
              bg: "bg-red",
            },
            {
              title: "غرفة الألعاب",
              subtitle: "بلياردو، سنوكر وتنس طاولة",
              icon: "fas fa-table-tennis",
              bg: "bg-dark",
            },
            {
              title: "التخييم والصيد",
              subtitle: "خيام ومستلزمات الرحلات",
              icon: "fas fa-campground",
              bg: "bg-red",
            },
            {
              title: "الكؤوس والميداليات",
              subtitle: "جوائز البطولات والأندية",
              icon: "fas fa-trophy",
              bg: "bg-dark",
            },
          ]
        : [
            {
              title: "طائرات وتحكم",
              subtitle: "أحدث موديلات الدرون",
              icon: "fas fa-helicopter",
              bg: "bg-blue",
            },
            {
              title: "ألعاب العائلة",
              subtitle: "متعة لكل الأعمار",
              icon: "fas fa-chess",
              bg: "bg-yellow",
            },
            {
              title: "مسابح الصيف",
              subtitle: "مسابح Intex ولوازم الشاطئ",
              icon: "fas fa-water",
              bg: "bg-blue",
            },
            {
              title: "ألعاب تفاعلية",
              subtitle: "ذكاء وحركة للأطفال",
              icon: "fas fa-music",
              bg: "bg-green",
            },
            {
              title: "دراجات أطفال",
              subtitle: "مقاسات وتصاميم متنوعة",
              icon: "fas fa-bicycle",
              bg: "bg-red",
            },
          ];

    let activeIndices = [0, 1];

    function pickNextPair() {
      const pool = heroCategories
        .map((_, idx) => idx)
        .filter((idx) => !activeIndices.includes(idx));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      if (pool.length >= 2) {
        return [pool[0], pool[1]];
      }
      const fallback = Math.floor(Math.random() * heroCategories.length);
      return [pool[0], fallback === pool[0] ? (pool[0] + 1) % heroCategories.length : fallback];
    }

    function applyCategoryToCard(card, cat) {
      const iconWrap = card.querySelector(".float-icon");
      const iconEl = card.querySelector(".float-icon i");
      const titleEl = card.querySelector(".float-text strong");
      const subEl = card.querySelector(".float-text span");

      if (iconWrap) {
        iconWrap.className = `float-icon ${cat.bg}`;
      }
      if (iconEl) {
        iconEl.className = cat.icon;
      }
      if (titleEl) titleEl.textContent = cat.title;
      if (subEl) subEl.textContent = cat.subtitle;
    }

    function shuffleHeroCards() {
      if (document.hidden) return;
      const nextPair = pickNextPair();
      activeIndices = nextPair;

      heroCategoryCards.forEach((card, slot) => {
        const cat = heroCategories[nextPair[slot]];
        const delay = slot * 160;

        setTimeout(() => {
          if (prefersReducedMotion) {
            applyCategoryToCard(card, cat);
            return;
          }
          card.classList.add("is-swapping");
          setTimeout(() => {
            applyCategoryToCard(card, cat);
            card.classList.remove("is-swapping");
          }, 260);
        }, delay);
      });
    }

    setInterval(shuffleHeroCards, 5000);

    // Click floating card to jump to products/categories showcase
    heroCategoryCards.forEach((card) => {
      card.addEventListener("click", () => {
        const targetSec =
          document.getElementById("products") ||
          document.getElementById("categories");
        if (!targetSec) return;
        const offset = header ? header.offsetHeight + 10 : 80;
        window.scrollTo({
          top: targetSec.offsetTop - offset,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      });
    });
  }

  // ==============================
  // LIVE BRANCH OPEN/CLOSED STATUS
  // ==============================

  function updateBranchStatus() {
    const badges = document.querySelectorAll("[data-branch-status]");
    if (!badges.length) return;

    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Africa/Tripoli",
        weekday: "short",
        hour: "2-digit",
        hour12: false,
      }).formatToParts(now);

      const weekday = parts.find((p) => p.type === "weekday")?.value || "";
      const hour = Number(parts.find((p) => p.type === "hour")?.value || 0);

      // Sat-Thu: 9:00 - 23:00 | Fri: 14:00 - 23:00
      const isFriday = weekday === "Fri";
      const openHour = isFriday ? 14 : 9;
      const isOpen = hour >= openHour && hour < 23;

      badges.forEach((badge) => {
        badge.classList.toggle("is-open", isOpen);
        badge.classList.toggle("is-closed", !isOpen);
        const textEl = badge.querySelector(".status-text");
        if (textEl) {
          textEl.textContent = isOpen ? "مفتوح الآن" : "مغلق حالياً";
        }
      });
    } catch (_) {
      badges.forEach((badge) => {
        const textEl = badge.querySelector(".status-text");
        if (textEl) textEl.textContent = "مفتوح يومياً";
      });
    }
  }
  updateBranchStatus();

  // ==============================
  // BUTTON RIPPLE EFFECT
  // ==============================

  if (!prefersReducedMotion) {
    document.querySelectorAll(".btn").forEach((button) => {
      button.addEventListener("click", function (e) {
        const ripple = document.createElement("span");
        const rect = this.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.cssText = `
          position: absolute; width: ${size}px; height: ${size}px;
          border-radius: 50%; background: rgba(255,255,255,0.4);
          top: ${e.clientY - rect.top - size / 2}px;
          left: ${e.clientX - rect.left - size / 2}px;
          pointer-events: none; animation: ripple 0.55s ease-out;
        `;
        this.appendChild(ripple);
        setTimeout(() => ripple.remove(), 550);
      });
    });

    const rippleStyle = document.createElement("style");
    rippleStyle.textContent = `@keyframes ripple { from { transform: scale(0); opacity: 0.7; } to { transform: scale(2.2); opacity: 0; } }`;
    document.head.appendChild(rippleStyle);
  }

  // ==============================
  // PRODUCT CARD CLICK
  // ==============================

  document.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", function () {
      const url = this.dataset.url;
      if (url) {
        window.open(url, "_blank", "noopener");
      }
    });
  });

  // ==============================
  // REVIEWS SYSTEM (Google Sheet Backend)
  // ==============================

  const testimonialsSection = document.getElementById("Testimonials");
  const SCRIPT_URL = testimonialsSection
    ? (testimonialsSection.dataset.reviewsUrl || "").trim()
    : "";
  const REVIEWS_PER_PAGE = 6;
  const ratingLabels = ["", "ضعيف", "مقبول", "جيد", "جيد جداً", "ممتاز"];
  const avatarColors = [
    "#E11F14",
    "#00B3E9",
    "#D9A700",
    "#51C348",
    "#9C27B0",
    "#FF5722",
  ];

  let allReviews = [];
  let currentPage = 1;

  const ratingText = document.getElementById("ratingText");
  const commentForm = document.getElementById("commentForm");

  function starsHTML(rating, size) {
    let html = "";
    for (let i = 1; i <= 5; i++) {
      html += `<i class="fas fa-star${i <= rating ? "" : " star-empty"}"${size ? ` style="font-size:${size}"` : ""}></i>`;
    }
    return html;
  }

  function formatDate(dateStr) {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  function initials(name) {
    return (name || "م").trim().charAt(0);
  }

  function computeAvg() {
    if (!allReviews.length) return 0;
    return (
      allReviews.reduce((s, r) => s + Number(r.rating), 0) / allReviews.length
    );
  }

  function scrollToReviews() {
    const el = document.getElementById("reviewsDisplay");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function renderSummary() {
    const avg = computeAvg();
    const el = (id) => document.getElementById(id);
    const avgScoreEl = el("avgScore");
    const avgStarsEl = el("avgStars");
    const totalCountEl = el("totalCount");
    const barsEl = el("reviewsBars");

    if (avgScoreEl) avgScoreEl.textContent = avg.toFixed(1);
    if (avgStarsEl) avgStarsEl.innerHTML = starsHTML(Math.round(avg));
    if (totalCountEl) totalCountEl.textContent = `${allReviews.length} تقييم`;

    if (!barsEl) return;
    barsEl.innerHTML = "";
    const colorMap = {
      5: "#51C348",
      4: "#FCC819",
      3: "#00B3E9",
      2: "#E11F14",
      1: "#9e1a14",
    };

    for (let star = 5; star >= 1; star--) {
      const count = allReviews.filter((r) => Number(r.rating) === star).length;
      const pct = allReviews.length
        ? Math.round((count / allReviews.length) * 100)
        : 0;
      barsEl.innerHTML += `
        <div class="reviews-bar-row">
          <span class="reviews-bar-label">${star} <i class="fas fa-star" style="color:${colorMap[star]};font-size:0.8rem;"></i></span>
          <div class="reviews-bar-track">
            <div class="reviews-bar-fill" style="width:${pct}%;background:${colorMap[star]};"></div>
          </div>
          <span class="reviews-bar-pct">${count}</span>
        </div>`;
    }
  }

  function reviewCardHTML(review, idx) {
    const safeName = escapeHTML(review.name || "مجهول");
    const safeComment = escapeHTML(review.comment || "");
    const colorIdx = (safeName.charCodeAt(0) + idx) % avatarColors.length;
    return `
      <div class="review-card" style="animation-delay:${(idx % REVIEWS_PER_PAGE) * 0.07}s">
        <div class="review-card-header">
          <div class="review-avatar" style="background:${avatarColors[colorIdx]};">${escapeHTML(initials(review.name))}</div>
          <div class="review-card-meta">
            <div class="review-card-name">${safeName}</div>
            <div class="review-card-stars">${starsHTML(Number(review.rating))}</div>
          </div>
          <div class="review-card-date">${escapeHTML(formatDate(review.date))}</div>
        </div>
        <p class="review-card-text">${safeComment}</p>
      </div>`;
  }

  function renderReviews() {
    const grid = document.getElementById("reviewsGrid");
    if (!grid) return;

    if (!allReviews.length) {
      grid.innerHTML =
        '<p style="text-align:center;grid-column:1/-1;padding:2rem;color:rgba(255,255,255,0.7);">لا توجد تقييمات متاحة حالياً. كن أول من يشاركنا رأيه!</p>';
      return;
    }

    const start = (currentPage - 1) * REVIEWS_PER_PAGE;
    grid.innerHTML = allReviews
      .slice(start, start + REVIEWS_PER_PAGE)
      .map((r, i) => reviewCardHTML(r, i))
      .join("");

    const totalPages = Math.ceil(allReviews.length / REVIEWS_PER_PAGE);
    const pag = document.getElementById("reviewsPagination");
    if (!pag) return;
    pag.innerHTML = "";
    if (totalPages <= 1) return;

    const pageBtn = (label, cls, disabled, cb) => {
      const btn = document.createElement("button");
      btn.className = "pag-btn" + cls;
      btn.innerHTML = label;
      btn.disabled = disabled;
      btn.addEventListener("click", cb);
      pag.appendChild(btn);
      return btn;
    };

    pageBtn(
      '<i class="fas fa-chevron-right"></i>',
      currentPage === 1 ? " pag-disabled" : "",
      currentPage === 1,
      () => {
        if (currentPage > 1) {
          currentPage--;
          renderReviews();
          scrollToReviews();
        }
      }
    );

    for (let p = 1; p <= totalPages; p++) {
      if (
        totalPages > 7 &&
        p > 2 &&
        p < totalPages - 1 &&
        Math.abs(p - currentPage) > 1
      ) {
        if (p === 3 || p === totalPages - 2) {
          const dots = document.createElement("span");
          dots.className = "pag-dots";
          dots.textContent = "…";
          pag.appendChild(dots);
        }
        continue;
      }
      pageBtn(
        p,
        p === currentPage ? " pag-active" : "",
        false,
        ((pg) => () => {
          currentPage = pg;
          renderReviews();
          scrollToReviews();
        })(p)
      );
    }

    pageBtn(
      '<i class="fas fa-chevron-left"></i>',
      currentPage === totalPages ? " pag-disabled" : "",
      currentPage === totalPages,
      () => {
        if (currentPage < totalPages) {
          currentPage++;
          renderReviews();
          scrollToReviews();
        }
      }
    );
  }

  async function loadRemoteReviews() {
    if (!SCRIPT_URL) {
      renderSummary();
      renderReviews();
      return;
    }
    try {
      const res = await fetch(SCRIPT_URL);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length) allReviews = data;
      }
    } catch (err) {
      console.error("Failed to load reviews from Google Sheet.", err);
    } finally {
      renderSummary();
      renderReviews();
    }
  }

  document.querySelectorAll('input[name="rating"]').forEach((input) => {
    input.addEventListener("change", function () {
      if (ratingText) {
        ratingText.textContent = `${ratingLabels[this.value]} (${this.value}/5)`;
      }
    });
  });

  if (commentForm) {
    commentForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const name =
        document.getElementById("commentName").value.trim() || "مجهول";
      const comment = document.getElementById("commentText").value.trim();
      const sel = document.querySelector('input[name="rating"]:checked');

      if (!sel) {
        showMessage("الرجاء اختيار تقييمك", "error");
        return;
      }
      if (!comment) {
        showMessage("الرجاء كتابة تعليقك", "error");
        return;
      }

      if (!SCRIPT_URL) {
        showMessage("خدمة التقييمات غير مفعلة لهذا المتجر بعد.", "error");
        return;
      }

      const submitBtn = commentForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      try {
        await fetch(SCRIPT_URL, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            name,
            comment,
            rating: parseInt(sel.value, 10),
            date: new Date().toISOString().slice(0, 10),
          }),
        });
        location.reload();
      } catch (err) {
        console.error("Submission failed", err);
        showMessage("حدث خطأ أثناء إرسال التقييم. حاول مرة أخرى.", "error");
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  if (document.getElementById("reviewsGrid")) {
    loadRemoteReviews();
  }

  // ---- Toast Notification ----
  function showMessage(message, type) {
    const msg = document.createElement("div");
    msg.style.cssText = `
      position: fixed; top: 100px; right: 20px; padding: 1rem 1.5rem;
      border-radius: 0.75rem; color: white; font-weight: 700; z-index: 10000;
      background: ${type === "success" ? "linear-gradient(135deg,#10B981,#14B8A6)" : "linear-gradient(135deg,#E11F14,#B5160E)"};
      box-shadow: 0 12px 28px rgba(0,0,0,0.22);
      animation: slideInRight 0.3s ease; max-width: 300px;
    `;
    msg.textContent = message;
    document.body.appendChild(msg);
    setTimeout(() => {
      msg.style.animation = "slideOutRight 0.3s ease";
      setTimeout(() => msg.remove(), 300);
    }, 3000);
  }

  const toastStyle = document.createElement("style");
  toastStyle.textContent = `
    @keyframes slideInRight { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes slideOutRight { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }
  `;
  document.head.appendChild(toastStyle);
});
