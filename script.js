(function () {
  "use strict";

  var floatnav = document.getElementById("floatnav");
  var mobileCvBtn = document.querySelector(".mobile-cv-btn");

  /* ---------- Scroll reveal animations ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ---------- Flip cards: tap to flip on touch devices (hover doesn't apply) ---------- */
  var flipCards = document.querySelectorAll(".research-card, .teaching-card");
  if (flipCards.length && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    flipCards.forEach(function (card) {
      card.addEventListener("click", function (e) {
        if (e.target.closest("a, button")) return;
        var wasFlipped = card.classList.contains("is-flipped");
        flipCards.forEach(function (c) {
          c.classList.remove("is-flipped");
        });
        card.classList.toggle("is-flipped", !wasFlipped);
      });
    });
  }

  /* ---------- Active link highlighting ---------- */
  var sections = document.querySelectorAll("main > section[id], footer[id]");
  var navLinks = document.querySelectorAll("[data-section]");

  function setActive(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("data-section") === id);
    });
  }

  if (sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------- Smooth scroll for nav links ---------- */
  navLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      var targetId = link.getAttribute("href");
      if (!targetId || targetId.charAt(0) !== "#") return;
      var target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  /* ---------- Floating nav: reveal once scrolling starts ---------- */
  var floatnavRevealPx = 24;
  var updateFloatnavVisibility = function () {
    var pastReveal = window.scrollY > floatnavRevealPx;
    if (floatnav) floatnav.classList.toggle("is-visible", pastReveal);
    if (mobileCvBtn) mobileCvBtn.classList.toggle("is-visible", pastReveal);
  };

  /* ---------- Person photo: travels from the hero into the floating nav ---------- */
  var heroAvatarSlot = document.getElementById("heroAvatarSlot");
  var floatAvatarSlot = document.getElementById("floatAvatarSlot");
  var personPhoto = document.getElementById("personPhoto");

  if (personPhoto) {
    var handlePhotoError = function () {
      if (heroAvatarSlot) heroAvatarSlot.classList.add("is-fallback");
      if (floatAvatarSlot) floatAvatarSlot.classList.add("is-fallback");
    };
    personPhoto.addEventListener("error", handlePhotoError);
    // the image may have already failed (e.g. 404) before this script ran
    // and attached the listener above, so check the already-settled state too
    if (personPhoto.complete && personPhoto.naturalWidth === 0) {
      handlePhotoError();
    }
  }

  if (heroAvatarSlot && floatAvatarSlot && personPhoto) {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion) {
      floatAvatarSlot.classList.add("is-fallback");
      window.addEventListener("scroll", updateFloatnavVisibility, { passive: true });
      updateFloatnavVisibility();
    } else {
      var heroDocTop = 0;
      var heroDocLeft = 0;
      var heroSize = 0;
      var targetLeft = 0;
      var targetTop = 0;
      var targetSize = 0;
      var rangePx = 240;
      var isFloating = false;

      var measurePhoto = function () {
        var heroRect = heroAvatarSlot.getBoundingClientRect();
        heroDocTop = heroRect.top + window.scrollY;
        heroDocLeft = heroRect.left + window.scrollX;
        heroSize = heroRect.width;

        var targetRect = floatAvatarSlot.getBoundingClientRect();
        targetLeft = targetRect.left;
        targetTop = targetRect.top;
        targetSize = targetRect.width;
      };

      var enablePhotoFloat = function () {
        if (isFloating) return;
        // .hero__inner has its own z-index, which traps this element's
        // z-index inside it — so once floating, re-home it on <body> so it
        // can actually paint above the floating nav instead of behind it.
        document.body.appendChild(personPhoto);
        personPhoto.classList.add("is-floating");
        isFloating = true;
      };
      var disablePhotoFloat = function () {
        if (!isFloating) return;
        personPhoto.classList.remove("is-floating");
        personPhoto.style.transform = "";
        personPhoto.style.width = "";
        personPhoto.style.height = "";
        heroAvatarSlot.appendChild(personPhoto);
        isFloating = false;
      };

      var updatePhoto = function () {
        var scrollY = window.scrollY;
        var progress = Math.min(Math.max(scrollY / rangePx, 0), 1);
        if (progress <= 0) {
          disablePhotoFloat();
          return;
        }
        enablePhotoFloat();
        var heroViewportTop = heroDocTop - scrollY;
        var curLeft = heroDocLeft + (targetLeft - heroDocLeft) * progress;
        var curTop = heroViewportTop + (targetTop - heroViewportTop) * progress;
        var curSize = heroSize + (targetSize - heroSize) * progress;
        personPhoto.style.transform = "translate(" + curLeft + "px, " + curTop + "px)";
        personPhoto.style.width = curSize + "px";
        personPhoto.style.height = curSize + "px";
      };

      var photoTicking = false;
      var onPhotoScroll = function () {
        if (!photoTicking) {
          window.requestAnimationFrame(function () {
            updatePhoto();
            updateFloatnavVisibility();
            photoTicking = false;
          });
          photoTicking = true;
        }
      };

      measurePhoto();
      updatePhoto();
      updateFloatnavVisibility();
      window.addEventListener("scroll", onPhotoScroll, { passive: true });
      window.addEventListener("resize", function () {
        measurePhoto();
        updatePhoto();
      });
    }
  } else {
    window.addEventListener("scroll", updateFloatnavVisibility, { passive: true });
    updateFloatnavVisibility();
  }

  /* ---------- World map: hover/focus tooltip on highlighted countries ---------- */
  var mapTooltip = document.getElementById("mapTooltip");
  var mapCountries = document.querySelectorAll(".map-country--active");

  if (mapTooltip && mapCountries.length) {
    var positionTooltip = function (x, y) {
      var offset = 16;
      var rect = mapTooltip.getBoundingClientRect();
      var left = x + offset;
      var top = y + offset;
      if (left + rect.width > window.innerWidth - 8) {
        left = x - rect.width - offset;
      }
      if (top + rect.height > window.innerHeight - 8) {
        top = y - rect.height - offset;
      }
      mapTooltip.style.transform = "translate(" + left + "px, " + top + "px)";
    };

    var showTooltip = function (text, x, y) {
      mapTooltip.textContent = text;
      mapTooltip.classList.add("is-visible");
      positionTooltip(x, y);
    };

    var hideTooltip = function () {
      mapTooltip.classList.remove("is-visible");
    };

    mapCountries.forEach(function (el) {
      var remark = el.getAttribute("data-remark") || "";

      el.addEventListener("mouseenter", function (e) {
        showTooltip(remark, e.clientX, e.clientY);
      });
      el.addEventListener("mousemove", function (e) {
        positionTooltip(e.clientX, e.clientY);
      });
      el.addEventListener("mouseleave", hideTooltip);

      el.addEventListener("focus", function () {
        var rect = el.getBoundingClientRect();
        showTooltip(remark, rect.left + rect.width / 2, rect.top);
      });
      el.addEventListener("blur", hideTooltip);

      el.addEventListener(
        "touchstart",
        function (e) {
          var touch = e.touches[0];
          if (touch) showTooltip(remark, touch.clientX, touch.clientY);
        },
        { passive: true }
      );
    });
  }

  /* ---------- World map: country stepper (arrows + swipe) ---------- */
  var mapStepper = document.getElementById("mapStepper");
  var mapPrevBtn = document.getElementById("mapPrev");
  var mapNextBtn = document.getElementById("mapNext");
  var mapStepperCountry = document.getElementById("mapStepperCountry");
  var mapStepperRemark = document.getElementById("mapStepperRemark");
  var mapWrap = document.querySelector(".map-wrap");
  var mapSvg = document.querySelector(".world-map");

  if (mapStepper && mapPrevBtn && mapNextBtn && mapStepperCountry && mapStepperRemark && mapSvg && mapCountries.length) {
    // Clockwise loop starting at Australia: up through East/Southeast Asia,
    // across to Europe, then back down to Australia. Each viewBox is hand
    // -tuned (fixed 1.6 aspect ratio, so the frame never jumps in height)
    // to zoom the map in on that country specifically.
    var countryOrder = [
      { code: "au", name: "Australia", viewBox: "569 530 299 187" },
      { code: "id", name: "Indonesia", viewBox: "600 478 191 119" },
      { code: "vn", name: "Vietnam", viewBox: "581 435 160 100" },
      { code: "cn", name: "China", viewBox: "476 320 318 199" },
      { code: "kr", name: "South Korea", viewBox: "618 367 160 100" },
      { code: "mn", name: "Mongolia", viewBox: "552 339 160 100" },
      { code: "cy", name: "Cyprus", viewBox: "403 390 160 100" },
      { code: "dk", name: "Denmark", viewBox: "348 325 160 100" },
      { code: "pt", name: "Portugal", viewBox: "284 384 160 100" }
    ];
    var currentIndex = 0;
    var reduceMotionMap = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var viewBoxRaf = null;

    var parseViewBox = function (str) {
      var parts = str.split(/\s+/).map(Number);
      return { minX: parts[0], minY: parts[1], w: parts[2], h: parts[3] };
    };

    var applyViewBox = function (vb) {
      mapSvg.setAttribute("viewBox", vb.minX + " " + vb.minY + " " + vb.w + " " + vb.h);
    };

    var animateViewBox = function (toStr) {
      var to = parseViewBox(toStr);
      if (reduceMotionMap) {
        applyViewBox(to);
        return;
      }
      var from = parseViewBox(mapSvg.getAttribute("viewBox"));
      if (viewBoxRaf) window.cancelAnimationFrame(viewBoxRaf);
      var duration = 500;
      var start = null;

      var step = function (timestamp) {
        if (start === null) start = timestamp;
        var t = Math.min((timestamp - start) / duration, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        applyViewBox({
          minX: from.minX + (to.minX - from.minX) * eased,
          minY: from.minY + (to.minY - from.minY) * eased,
          w: from.w + (to.w - from.w) * eased,
          h: from.h + (to.h - from.h) * eased
        });
        if (t < 1) viewBoxRaf = window.requestAnimationFrame(step);
      };
      viewBoxRaf = window.requestAnimationFrame(step);
    };

    var showCountry = function (index) {
      currentIndex = (index + countryOrder.length) % countryOrder.length;
      var entry = countryOrder[currentIndex];
      var el = document.getElementById(entry.code);

      mapCountries.forEach(function (c) {
        c.classList.remove("map-country--current");
      });
      if (el) el.classList.add("map-country--current");

      mapStepperCountry.textContent = entry.name;
      mapStepperRemark.textContent = (el && el.getAttribute("data-remark")) || "";
      animateViewBox(entry.viewBox);
    };

    mapPrevBtn.addEventListener("click", function () {
      showCountry(currentIndex - 1);
    });
    mapNextBtn.addEventListener("click", function () {
      showCountry(currentIndex + 1);
    });

    mapCountries.forEach(function (el) {
      el.addEventListener("click", function () {
        for (var i = 0; i < countryOrder.length; i++) {
          if (countryOrder[i].code === el.id) {
            showCountry(i);
            break;
          }
        }
      });
    });

    if (mapWrap) {
      var touchStartX = 0;
      mapWrap.addEventListener(
        "touchstart",
        function (e) {
          touchStartX = e.touches[0].clientX;
        },
        { passive: true }
      );
      mapWrap.addEventListener(
        "touchend",
        function (e) {
          var touchEndX = e.changedTouches[0].clientX;
          var delta = touchEndX - touchStartX;
          if (Math.abs(delta) > 40) {
            if (delta < 0) showCountry(currentIndex + 1);
            else showCountry(currentIndex - 1);
          }
        },
        { passive: true }
      );
    }

    showCountry(0);
  }

  /* ---------- Publications carousel ---------- */
  var pubPrevBtn = document.getElementById("pubPrev");
  var pubNextBtn = document.getElementById("pubNext");
  var pubTitleEl = document.getElementById("pubCarouselTitle");
  var pubVenueEl = document.getElementById("pubCarouselVenue");
  var pubCountEl = document.getElementById("pubCarouselCount");

  if (pubPrevBtn && pubNextBtn && pubTitleEl && pubVenueEl && pubCountEl) {
    var pubItems = [
      {
        title: "Leong, C., Hua, W., Xiao, X., Yu, J., and Zhou, Y. (2025). Value co-creation in a digital ecosystem: Exploring autonomous co-creation in a digital influencer ecosystem.",
        venue: "Information & Management (journal)"
      },
      {
        title: "Hua, W., Leong, C., and Ge, C. (2024). Digital Innovation Trajectory: Navigating Uncertainty for Established Organizations.",
        venue: "Proceedings of the International Conference on Information Systems (ICIS) 2024, Bangkok, Thailand"
      },
      {
        title: "Hua, W., Leong, C., and Kuan, K. (2024). Designing Digital Inclusion: The Role of Local Champions.",
        venue: "Proceedings of the Australasian Conference on Information Systems (ACIS) 2024, Canberra, Australia"
      },
      {
        title: "Hua, W., Leong, C., and Tan, B. (2024). Intrapreneurship: Reviewing What We Know About Innovation and Entrepreneurs in Organizations.",
        venue: "Proceedings of the European Conference on Information Systems (ECIS) 2024, Paphos, Cyprus"
      },
      {
        title: "Hua, W., Leong, C., and Tan, B. (2023). Rapid Intrapreneurship with a Human Touch.",
        venue: "Proceedings of the Pacific Asia Conference on Information Systems (PACIS) 2023, Nanchang, China"
      },
      {
        title: "Hua, W., Leong, C., and Yu, J. (2017). Exploring User-Created Digital Content Ecosystem: A Study of China's Digital Celebrity Industry.",
        venue: "Proceedings of the International Conference on Information Systems (ICIS) 2017, Seoul, South Korea"
      }
    ];
    var pubIndex = 0;

    var showPub = function (index) {
      pubIndex = (index + pubItems.length) % pubItems.length;
      var item = pubItems[pubIndex];
      pubTitleEl.textContent = item.title;
      pubVenueEl.textContent = item.venue;
      pubCountEl.textContent = (pubIndex + 1) + " / " + pubItems.length;
    };

    pubPrevBtn.addEventListener("click", function () {
      showPub(pubIndex - 1);
    });
    pubNextBtn.addEventListener("click", function () {
      showPub(pubIndex + 1);
    });

    showPub(0);
  }
})();
