(() => {
  "use strict";

  const data = window.SALON_DATA;
  if (!data) return;

  const serviceById = new Map(data.services.map((item) => [item.id, item]));
  const segmentCategories = data.categories.filter((c) => c.id !== "all");

  // Date helpers
  const MONTHS_NOM = [
    "январь", "февраль", "март", "апрель", "май", "июнь",
    "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"
  ];
  const MONTHS_GEN = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря"
  ];
  const MONTHS_SHORT = ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
  const WEEKDAYS_SHORT = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];

  function toIsoDate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addDays(base, delta) {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate() + delta);
  }

  const todayDate = new Date();
  const todayMidnight = new Date(todayDate.getFullYear(), todayDate.getMonth(), todayDate.getDate());
  const todayIso = toIsoDate(todayMidnight);
  const tomorrowIso = toIsoDate(addDays(todayMidnight, 1));
  const afterTomorrowDate = addDays(todayMidnight, 2);
  const afterTomorrowIso = toIsoDate(afterTomorrowDate);

  function formatReadableDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    if (iso === todayIso) return `Сегодня (${d} ${MONTHS_GEN[m - 1]})`;
    if (iso === tomorrowIso) return `Завтра (${d} ${MONTHS_GEN[m - 1]})`;
    return `${d} ${MONTHS_GEN[m - 1]} (${WEEKDAYS_SHORT[dt.getDay()]})`;
  }

  function formatShortDate(iso) {
    const [, m, d] = iso.split("-").map(Number);
    return `${d} ${MONTHS_SHORT[m - 1]}`;
  }

  const state = {
    activeCategory: segmentCategories[0]?.id || "Волосы",
    searchQuery: "",
    selected: new Map(),
    quickDirection: "",
    selectedIsoDate: todayIso,
    bookingDay: formatReadableDate(todayIso),
    bookingTime: "Любое (09:00–19:00)",
    calendarOpen: false,
    calYear: todayMidnight.getFullYear(),
    calMonth: todayMidnight.getMonth(),
    carouselIndex: 0,
    calcBarVisible: true
  };

  const els = {
    heroMeta: document.getElementById("hero-meta"),
    contactsHoursText: document.getElementById("contacts-hours-text"),

    searchInput: document.getElementById("service-search"),
    searchClear: document.getElementById("search-clear"),
    categorySegments: document.getElementById("category-segments"),
    servicesList: document.getElementById("services-list"),
    priceFootnote: document.getElementById("price-footnote"),

    calcBar: document.getElementById("calc-bar"),
    calcBarLeft: document.getElementById("calc-bar-left"),
    calcTotalLabel: document.getElementById("calc-total-label"),
    calcTotalValue: document.getElementById("calc-total-value"),
    calcClearBtn: document.getElementById("calc-clear-btn"),
    calcBookBtn: document.getElementById("calc-book-btn"),

    carouselViewport: document.getElementById("carousel-viewport"),
    galleryGrid: document.getElementById("gallery-grid"),
    carouselPrev: document.getElementById("carousel-prev"),
    carouselNext: document.getElementById("carousel-next"),
    carouselDots: document.getElementById("carousel-dots"),

    copyAddressBtn: document.getElementById("copy-address-btn"),

    floatingDock: document.getElementById("floating-dock"),
    dockCount: document.getElementById("dock-count"),
    dockTotal: document.getElementById("dock-total"),
    dockClear: document.getElementById("dock-clear"),
    dockBookBtn: document.getElementById("dock-book-btn"),

    bookingSheet: document.getElementById("booking-sheet"),
    sheetClose: document.getElementById("sheet-close"),
    sheetServicesBlock: document.getElementById("sheet-services-block"),
    sheetDayGroup: document.getElementById("sheet-day-group"),
    miniCalendar: document.getElementById("mini-calendar"),
    calPrevMonth: document.getElementById("cal-prev-month"),
    calNextMonth: document.getElementById("cal-next-month"),
    calMonthTitle: document.getElementById("cal-month-title"),
    calDays: document.getElementById("cal-days"),
    sheetTimeGroup: document.getElementById("sheet-time-group"),
    confirmYclientsBtn: document.getElementById("confirm-yclients-btn"),
    confirmWhatsappBtn: document.getElementById("confirm-whatsapp-btn"),
    confirmTelegramBtn: document.getElementById("confirm-telegram-btn"),
    copyBookingBtn: document.getElementById("copy-booking-btn"),

    lightbox: document.getElementById("lightbox"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    toast: document.getElementById("toast")
  };

  let toastTimer = null;

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatRub(amount) {
    return `${amount.toLocaleString("ru-RU")} ₽`;
  }

  function pluralizeServices(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} услуга`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} услуги`;
    return `${n} услуг`;
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2400);
  }

  async function copyText(text, toastMsg) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const helper = document.createElement("textarea");
        helper.value = text;
        helper.style.position = "fixed";
        helper.style.opacity = "0";
        document.body.appendChild(helper);
        helper.select();
        document.execCommand("copy");
        document.body.removeChild(helper);
      }
      if (toastMsg) showToast(toastMsg);
    } catch {
      // Ignore clipboard failures
    }
  }

  function calculateEstimate(entries) {
    let minSum = 0;
    let maxSum = 0;
    let pricedCount = 0;
    let hasOpenFrom = false;
    let hasOnRequest = false;
    let totalCount = 0;

    for (const [id, qty] of entries) {
      const srv = serviceById.get(id);
      if (!srv || qty <= 0) continue;
      totalCount += 1;

      if (srv.onRequest || srv.min === null) {
        hasOnRequest = true;
        continue;
      }

      pricedCount += 1;
      minSum += srv.min * qty;

      if (srv.max === null || srv.isFrom) {
        hasOpenFrom = true;
        maxSum += srv.min * qty;
      } else {
        maxSum += srv.max * qty;
      }
    }

    let formatted = "0 ₽";
    if (totalCount === 0) {
      formatted = "0 ₽";
    } else if (pricedCount === 0 && hasOnRequest) {
      formatted = "По запросу";
    } else if (hasOpenFrom) {
      formatted = `от ${formatRub(minSum)}`;
    } else if (minSum !== maxSum) {
      formatted = `${minSum.toLocaleString("ru-RU")}–${formatRub(maxSum)}`;
    } else {
      formatted = formatRub(minSum);
    }

    if (pricedCount > 0 && hasOnRequest) {
      formatted += " + лазер";
    }

    return { totalCount, formatted, hasOpenFrom, hasOnRequest };
  }

  function updateHoursText() {
    try {
      const hour = Number(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Europe/Moscow",
          hour: "numeric",
          hour12: false
        }).format(new Date())
      );
      const isOpen = hour >= data.brand.openHour && hour < data.brand.closeHour;
      if (els.heroMeta) {
        els.heroMeta.textContent = `${data.brand.city} · ${data.brand.shortAddress} · ${
          isOpen ? "открыто до 19:00" : "09:00–19:00"
        }`;
      }
      if (els.contactsHoursText) {
        els.contactsHoursText.textContent = isOpen
          ? "Ежедневно, 09:00–19:00 · открыто сейчас"
          : "Ежедневно, 09:00–19:00";
      }
    } catch {
      // Ignore fallback
    }
  }

  function renderSegments() {
    if (!els.categorySegments) return;
    const selectedByCategory = new Map();
    for (const [id] of state.selected.entries()) {
      const srv = serviceById.get(id);
      if (srv) {
        selectedByCategory.set(srv.category, (selectedByCategory.get(srv.category) || 0) + 1);
      }
    }

    const isSearching = state.searchQuery.trim().length > 0;

    els.categorySegments.innerHTML = segmentCategories
      .map((cat) => {
        const isActive = !isSearching && state.activeCategory === cat.id;
        const count = selectedByCategory.get(cat.id) || 0;
        const label = count > 0 ? `${cat.short} · ${count}` : cat.short;
        return `
          <button
            type="button"
            role="tab"
            aria-selected="${isActive}"
            class="seg-btn${isActive ? " is-active" : ""}"
            data-seg-cat="${escapeHtml(cat.id)}"
          >${escapeHtml(label)}</button>
        `;
      })
      .join("");
  }

  function renderServicesList(animateTiles = false) {
    if (!els.servicesList) return;
    const query = state.searchQuery.trim().toLowerCase();

    const items = query
      ? data.services.filter(
          (s) => s.name.toLowerCase().includes(query) || s.category.toLowerCase().includes(query)
        )
      : data.services.filter((s) => s.category === state.activeCategory);

    if (items.length === 0) {
      els.servicesList.innerHTML = `
        <div class="list-empty">
          Ничего не найдено по запросу «${escapeHtml(state.searchQuery)}»
        </div>
      `;
      return;
    }

    const renderRow = (srv, idx) => {
      const qty = state.selected.get(srv.id) || 0;
      const isSelected = qty > 0;
      const rightControl =
        srv.supportsQty && isSelected
          ? `<span class="qty-inline">
               <button type="button" data-qty-delta="-1" data-service-id="${srv.id}" aria-label="Уменьшить">−</button>
               <span>${qty}</span>
               <button type="button" data-qty-delta="1" data-service-id="${srv.id}" aria-label="Увеличить">+</button>
             </span>`
          : `<span class="srv-check" aria-hidden="true">${isSelected ? "✓" : "+"}</span>`;

      const animStyle = animateTiles
        ? ` style="animation-delay:${Math.min(idx * 16, 160)}ms"`
        : ` style="animation:none"`;

      return `
        <button
          type="button"
          class="srv-row${isSelected ? " is-selected" : ""}"
          data-service-row="${srv.id}"
          aria-pressed="${isSelected}"
          ${animStyle}
        >
          <span class="srv-name">${escapeHtml(srv.name)}</span>
          <span class="srv-right">
            <span class="srv-price${srv.onRequest ? " is-muted" : ""}">${escapeHtml(srv.priceLabel)}</span>
            ${rightControl}
          </span>
        </button>
      `;
    };

    const makeFillers = (count) => {
      const rem = count % 3;
      const needed = rem === 0 ? 0 : 3 - rem;
      return `<div class="bento-filler" aria-hidden="true"></div>`.repeat(needed);
    };

    if (!query) {
      els.servicesList.innerHTML = items.map((s, idx) => renderRow(s, idx)).join("") + makeFillers(items.length);
      return;
    }

    const grouped = new Map();
    items.forEach((s) => {
      if (!grouped.has(s.category)) grouped.set(s.category, []);
      grouped.get(s.category).push(s);
    });

    let globalIdx = 0;
    els.servicesList.innerHTML = Array.from(grouped.entries())
      .map(([cat, catItems]) => {
        const rows = catItems.map((s) => renderRow(s, globalIdx++)).join("");
        return `<div class="list-group-label">${escapeHtml(cat)}</div>${rows}${makeFillers(catItems.length)}`;
      })
      .join("");
  }

  function renderCalcBarAndDock() {
    const entries = Array.from(state.selected.entries());
    const estimate = calculateEstimate(entries);
    const hasItems = estimate.totalCount > 0;

    if (els.calcTotalValue) {
      els.calcTotalValue.textContent = estimate.formatted;
    }

    if (els.calcTotalLabel) {
      els.calcTotalLabel.textContent = hasItems
        ? `Итого (${pluralizeServices(estimate.totalCount)})`
        : "Ориентировочно";
    }

    if (els.calcClearBtn) {
      els.calcClearBtn.hidden = !hasItems;
    }

    if (els.calcBookBtn) {
      els.calcBookBtn.textContent = hasItems ? "Записаться на выбранные →" : "Записаться";
    }

    if (els.calcBarLeft) {
      if (!hasItems) {
        els.calcBarLeft.innerHTML = `<span class="calc-empty-hint">Нажмите на нужные услуги выше, чтобы рассчитать стоимость визита</span>`;
      } else {
        els.calcBarLeft.innerHTML = `
          <div class="calc-selected-pills">
            ${entries
              .map(([id, qty]) => {
                const srv = serviceById.get(id);
                if (!srv) return "";
                const priceText =
                  qty > 1 && srv.min !== null && srv.max === srv.min
                    ? formatRub(srv.min * qty)
                    : srv.priceLabel;
                return `
                  <span class="calc-sel-chip">
                    <span>${escapeHtml(srv.name)}${qty > 1 ? ` × ${qty}` : ""}</span>
                    <strong>${escapeHtml(priceText)}</strong>
                    <button type="button" data-remove-chip="${srv.id}" aria-label="Удалить">×</button>
                  </span>
                `;
              })
              .join("")}
          </div>
        `;
      }
    }

    if (els.floatingDock) {
      els.floatingDock.hidden = !(hasItems && !state.calcBarVisible);
    }
    if (hasItems && els.dockCount && els.dockTotal) {
      els.dockCount.textContent = pluralizeServices(estimate.totalCount);
      els.dockTotal.textContent = estimate.formatted;
    }

    if (els.priceFootnote) {
      if (hasItems && estimate.hasOpenFrom) {
        els.priceFootnote.textContent = "Точная сумма по позициям с «от» зависит от длины и сложности.";
      } else if (hasItems && estimate.hasOnRequest) {
        els.priceFootnote.textContent = "Стоимость лазерной эпиляции зависит от зоны и уточняется при записи.";
      } else {
        els.priceFootnote.textContent = "Цены с отметкой «от» зависят от длины, густоты и сложности работы.";
      }
    }
  }

  /* ================= Edge-to-Edge Auto-Scrolling Plexiglass Carousel ================= */
  let virtualX = 0;
  let carouselHover = false;
  let carouselPauseUntil = 0;
  let lastFrameTime = 0;

  function getCarouselHalfWidth() {
    if (!els.galleryGrid) return 0;
    const slides = els.galleryGrid.querySelectorAll(".carousel-slide");
    const cloneStart = slides[data.gallery.length];
    return cloneStart ? cloneStart.offsetLeft : 0;
  }

  function renderCarousel() {
    if (!els.galleryGrid) return;
    const doubled = [...data.gallery, ...data.gallery];
    els.galleryGrid.innerHTML = doubled
      .map((item, idx) => {
        const origIdx = idx % data.gallery.length;
        return `
        <figure class="carousel-slide" data-slide-index="${idx}">
          <button type="button" class="carousel-photo-btn" data-lightbox-index="${origIdx}" aria-label="Увеличить: ${escapeHtml(item.caption)}">
            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" loading="lazy" />
            <span class="carousel-caption">${escapeHtml(item.caption)}</span>
          </button>
        </figure>
      `;
      })
      .join("");

    if (els.carouselDots) {
      els.carouselDots.innerHTML = data.gallery
        .map(
          (_, index) =>
            `<button type="button" class="carousel-dot${index === 0 ? " is-active" : ""}" data-dot-index="${index}" aria-label="Слайд ${index + 1}"></button>`
        )
        .join("");
    }
  }

  function updateCarouselDots(activeIdx) {
    const normalized = ((activeIdx % data.gallery.length) + data.gallery.length) % data.gallery.length;
    state.carouselIndex = normalized;
    if (!els.carouselDots) return;
    els.carouselDots.querySelectorAll(".carousel-dot").forEach((dot, idx) => {
      dot.classList.toggle("is-active", idx === normalized);
    });
  }

  function syncDotFromPosition(posX) {
    if (!els.galleryGrid) return;
    const half = getCarouselHalfWidth();
    const wrappedX = half > 0 ? ((posX % half) + half) % half : posX;
    const slides = els.galleryGrid.querySelectorAll(".carousel-slide");
    let closestIdx = 0;
    let minDiff = Infinity;
    for (let i = 0; i < data.gallery.length; i++) {
      const slide = slides[i];
      if (!slide) continue;
      const diff = Math.abs(slide.offsetLeft - (wrappedX + 40));
      if (diff < minDiff) {
        minDiff = diff;
        closestIdx = i;
      }
    }
    if (closestIdx !== state.carouselIndex) {
      updateCarouselDots(closestIdx);
    }
  }

  function scrollCarouselTo(index) {
    if (!els.carouselViewport || !els.galleryGrid) return;
    const slides = els.galleryGrid.querySelectorAll(".carousel-slide");
    const count = data.gallery.length;
    const half = getCarouselHalfWidth();
    let targetIdx = index;

    if (targetIdx < 0 && half > 0) {
      els.carouselViewport.scrollLeft = half + els.carouselViewport.scrollLeft;
      targetIdx = count + targetIdx;
    } else if (targetIdx >= count) {
      targetIdx = slides[count] ? count : targetIdx % count;
    }

    const targetSlide = slides[targetIdx];
    if (!targetSlide) return;

    carouselPauseUntil = Date.now() + 950;
    els.carouselViewport.scrollTo({
      left: targetSlide.offsetLeft,
      behavior: "smooth"
    });
    virtualX = targetSlide.offsetLeft;
    updateCarouselDots(targetIdx % count);
  }

  function startCarouselAutoScroll() {
    if (typeof window.requestAnimationFrame !== "function" || !els.carouselViewport) return;
    const prefersReduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const SPEED_PX_PER_SEC = 48;

    const tick = (now) => {
      if (!lastFrameTime) lastFrameTime = now;
      const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;

      const modalOpen =
        (els.bookingSheet && !els.bookingSheet.hidden) ||
        (els.lightbox && !els.lightbox.hidden);
      const isPaused =
        carouselHover ||
        modalOpen ||
        document.hidden ||
        Date.now() < carouselPauseUntil;

      const half = getCarouselHalfWidth();
      if (!isPaused && half > 0) {
        // Keep virtualX aligned if user scrolled manually
        if (Math.abs(els.carouselViewport.scrollLeft - virtualX) > 3) {
          virtualX = els.carouselViewport.scrollLeft;
        }
        virtualX += SPEED_PX_PER_SEC * dt;
        if (virtualX >= half) {
          virtualX -= half;
        }
        els.carouselViewport.scrollLeft = virtualX;
        syncDotFromPosition(virtualX);
      } else if (Date.now() >= carouselPauseUntil) {
        virtualX = els.carouselViewport.scrollLeft;
      }

      window.requestAnimationFrame(tick);
    };

    window.requestAnimationFrame(tick);
  }

  /* ================= Date Pills & Inline Apple Calendar ================= */
  function renderDayPills() {
    if (!els.sheetDayGroup) return;
    const isQuick = [todayIso, tomorrowIso, afterTomorrowIso].includes(state.selectedIsoDate);
    const customSelected = !isQuick;

    els.sheetDayGroup.innerHTML = `
      <button type="button" class="day-pill${state.selectedIsoDate === todayIso ? " is-selected" : ""}" data-pick-iso="${todayIso}">
        <strong>Сегодня</strong>
        <span>${formatShortDate(todayIso)}</span>
      </button>
      <button type="button" class="day-pill${state.selectedIsoDate === tomorrowIso ? " is-selected" : ""}" data-pick-iso="${tomorrowIso}">
        <strong>Завтра</strong>
        <span>${formatShortDate(tomorrowIso)}</span>
      </button>
      <button type="button" class="day-pill${state.selectedIsoDate === afterTomorrowIso ? " is-selected" : ""}" data-pick-iso="${afterTomorrowIso}">
        <strong>${WEEKDAYS_SHORT[afterTomorrowDate.getDay()].toUpperCase()}</strong>
        <span>${formatShortDate(afterTomorrowIso)}</span>
      </button>
      <button type="button" class="day-pill${customSelected || state.calendarOpen ? " is-selected" : ""}" id="toggle-calendar-btn">
        <strong>${customSelected ? formatShortDate(state.selectedIsoDate) : "Календарь"}</strong>
        <span>${state.calendarOpen ? "скрыть" : "любая дата"}</span>
      </button>
    `;
  }

  function renderMiniCalendar() {
    if (!els.miniCalendar || !els.calDays || !els.calMonthTitle) return;
    els.miniCalendar.hidden = !state.calendarOpen;
    if (!state.calendarOpen) return;

    els.calMonthTitle.textContent = `${MONTHS_NOM[state.calMonth]} ${state.calYear}`;

    const firstDay = new Date(state.calYear, state.calMonth, 1);
    const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
    const startOffset = (firstDay.getDay() + 6) % 7;

    let cellsHtml = "";
    for (let i = 0; i < startOffset; i++) {
      cellsHtml += `<span></span>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const cellDate = new Date(state.calYear, state.calMonth, day);
      const iso = toIsoDate(cellDate);
      const isPast = cellDate < todayMidnight;
      const isToday = iso === todayIso;
      const isSelected = iso === state.selectedIsoDate;

      const classes = ["cal-day-btn"];
      if (isToday) classes.push("is-today");
      if (isSelected) classes.push("is-selected");

      cellsHtml += `
        <button
          type="button"
          class="${classes.join(" ")}"
          data-cal-iso="${iso}"
          ${isPast ? "disabled" : ""}
        >${day}</button>
      `;
    }

    els.calDays.innerHTML = cellsHtml;

    if (els.calPrevMonth) {
      const atCurrentMonth =
        state.calYear === todayMidnight.getFullYear() && state.calMonth === todayMidnight.getMonth();
      els.calPrevMonth.disabled = atCurrentMonth;
    }
  }

  function buildBookingMessage() {
    const entries = Array.from(state.selected.entries());
    const estimate = calculateEstimate(entries);
    const lines = ["Здравствуйте! Хочу записаться в салон Софии Шевцовой (S BEAUTY)."];

    if (entries.length > 0) {
      lines.push("");
      entries.forEach(([id, qty]) => {
        const srv = serviceById.get(id);
        if (!srv) return;
        lines.push(`• ${srv.name}${qty > 1 ? ` × ${qty}` : ""} — ${srv.priceLabel}`);
      });
      lines.push(`Ориентировочно: ${estimate.formatted}`);
    } else if (state.quickDirection) {
      lines.push(`Направление: ${state.quickDirection}`);
    }

    lines.push(`Дата: ${state.bookingDay}`);
    lines.push(`Время: ${state.bookingTime}`);
    return lines.join("\n");
  }

  function renderBookingSheet() {
    if (!els.sheetServicesBlock) return;
    const entries = Array.from(state.selected.entries());
    const estimate = calculateEstimate(entries);

    if (entries.length > 0) {
      els.sheetServicesBlock.innerHTML = `
        <div class="sheet-label">Выбранные услуги</div>
        <div class="sheet-selected-list">
          ${entries
            .map(([id, qty]) => {
              const srv = serviceById.get(id);
              if (!srv) return "";
              const label = qty > 1 ? `${srv.name} × ${qty}` : srv.name;
              const priceText =
                qty > 1 && srv.min !== null && srv.max === srv.min
                  ? formatRub(srv.min * qty)
                  : srv.priceLabel;
              return `
                <div class="sheet-selected-item">
                  <span>${escapeHtml(label)}</span>
                  <span class="sheet-selected-right">
                    <strong>${escapeHtml(priceText)}</strong>
                    <button type="button" class="sheet-remove-btn" data-sheet-remove="${srv.id}" aria-label="Удалить">×</button>
                  </span>
                </div>
              `;
            })
            .join("")}
        </div>
        <div class="sheet-total-line">
          <span>Ориентировочно</span>
          <strong>${escapeHtml(estimate.formatted)}</strong>
        </div>
      `;
    } else {
      const quickOptions = segmentCategories.map((c) => c.name).concat(["Уточню при записи"]);
      els.sheetServicesBlock.innerHTML = `
        <div class="sheet-label">Направление (по желанию)</div>
        <div class="sheet-quick-cats">
          ${quickOptions
            .map(
              (opt) => `
            <button
              type="button"
              class="sheet-cat-btn${state.quickDirection === opt ? " is-selected" : ""}"
              data-quick-dir="${escapeHtml(opt)}"
            >${escapeHtml(opt)}</button>
          `
            )
            .join("")}
        </div>
      `;
    }

    renderDayPills();
    renderMiniCalendar();

    if (els.confirmWhatsappBtn) {
      els.confirmWhatsappBtn.href = `${data.brand.whatsappUrl}?text=${encodeURIComponent(buildBookingMessage())}`;
    }
  }

  function openSheet() {
    if (!els.bookingSheet) return;
    renderBookingSheet();
    els.bookingSheet.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeSheet() {
    if (!els.bookingSheet) return;
    els.bookingSheet.hidden = true;
    document.body.style.overflow = "";
  }

  function openLightbox(index) {
    const item = data.gallery[index];
    if (!item || !els.lightbox) return;
    els.lightboxImg.src = item.src;
    els.lightboxImg.alt = item.alt;
    if (els.lightboxCaption) els.lightboxCaption.textContent = item.caption;
    els.lightbox.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!els.lightbox) return;
    els.lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  function renderAll(animateTiles = false) {
    renderSegments();
    renderServicesList(animateTiles);
    renderCalcBarAndDock();
    if (els.bookingSheet && !els.bookingSheet.hidden) {
      renderBookingSheet();
    }
  }

  function toggleService(id) {
    if (state.selected.has(id)) {
      state.selected.delete(id);
    } else {
      state.selected.set(id, 1);
    }
    renderAll(false);
  }

  function adjustQty(id, delta) {
    const current = state.selected.get(id) || 0;
    const next = Math.min(10, current + delta);
    if (next <= 0) {
      state.selected.delete(id);
    } else {
      state.selected.set(id, next);
    }
    renderAll(false);
  }

  function initScrollObservers() {
    const revealEls = document.querySelectorAll(".reveal");
    if (typeof IntersectionObserver !== "function") {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    if (document.documentElement?.classList) {
      document.documentElement.classList.add("anim-ready");
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));

    if (els.calcBar) {
      const dockObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            state.calcBarVisible = entry.isIntersecting;
            renderCalcBarAndDock();
          });
        },
        { threshold: 0.1 }
      );
      dockObserver.observe(els.calcBar);
    }
  }

  function bindEvents() {
    if (els.categorySegments) {
      els.categorySegments.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-seg-cat]");
        if (!btn) return;
        state.activeCategory = btn.dataset.segCat;
        if (state.searchQuery) {
          state.searchQuery = "";
          if (els.searchInput) els.searchInput.value = "";
          if (els.searchClear) els.searchClear.hidden = true;
        }
        renderAll(true);
      });
    }

    if (els.searchInput) {
      els.searchInput.addEventListener("input", () => {
        state.searchQuery = els.searchInput.value;
        if (els.searchClear) els.searchClear.hidden = !state.searchQuery;
        renderSegments();
        renderServicesList(true);
      });
    }

    if (els.searchClear) {
      els.searchClear.addEventListener("click", () => {
        state.searchQuery = "";
        if (els.searchInput) {
          els.searchInput.value = "";
          els.searchInput.focus();
        }
        els.searchClear.hidden = true;
        renderSegments();
        renderServicesList(true);
      });
    }

    if (els.servicesList) {
      els.servicesList.addEventListener("click", (e) => {
        const qtyBtn = e.target.closest("[data-qty-delta]");
        if (qtyBtn) {
          e.stopPropagation();
          adjustQty(qtyBtn.dataset.serviceId, Number(qtyBtn.dataset.qtyDelta));
          return;
        }
        const row = e.target.closest("[data-service-row]");
        if (row) {
          toggleService(row.dataset.serviceRow);
        }
      });
    }

    if (els.calcBarLeft) {
      els.calcBarLeft.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-remove-chip]");
        if (!btn) return;
        state.selected.delete(btn.dataset.removeChip);
        renderAll(false);
      });
    }

    if (els.calcClearBtn) {
      els.calcClearBtn.addEventListener("click", () => {
        state.selected.clear();
        renderAll(false);
      });
    }

    if (els.calcBookBtn) {
      els.calcBookBtn.addEventListener("click", openSheet);
    }

    // Carousel controls & hover/touch pause
    const carouselStage = els.carouselViewport?.closest(".carousel-stage");
    if (carouselStage) {
      carouselStage.addEventListener("mouseenter", () => {
        carouselHover = true;
      });
      carouselStage.addEventListener("mouseleave", () => {
        carouselHover = false;
      });
    }
    if (els.carouselPrev) {
      els.carouselPrev.addEventListener("click", () => scrollCarouselTo(state.carouselIndex - 1));
    }
    if (els.carouselNext) {
      els.carouselNext.addEventListener("click", () => scrollCarouselTo(state.carouselIndex + 1));
    }
    if (els.carouselDots) {
      els.carouselDots.addEventListener("click", (e) => {
        const dot = e.target.closest("[data-dot-index]");
        if (dot) scrollCarouselTo(Number(dot.dataset.dotIndex));
      });
    }
    if (els.carouselViewport) {
      els.carouselViewport.addEventListener("pointerdown", () => {
        carouselPauseUntil = Date.now() + 2200;
      });
      els.carouselViewport.addEventListener(
        "scroll",
        () => {
          syncDotFromPosition(els.carouselViewport.scrollLeft);
        },
        { passive: true }
      );
    }

    // Floating dock & sheet triggers
    if (els.dockClear) {
      els.dockClear.addEventListener("click", () => {
        state.selected.clear();
        renderAll(false);
      });
    }
    if (els.dockBookBtn) {
      els.dockBookBtn.addEventListener("click", openSheet);
    }
    document.querySelectorAll("[data-open-booking]").forEach((btn) => {
      btn.addEventListener("click", openSheet);
    });

    if (els.sheetClose) {
      els.sheetClose.addEventListener("click", closeSheet);
    }
    if (els.bookingSheet) {
      els.bookingSheet.addEventListener("click", (e) => {
        if (e.target === els.bookingSheet) closeSheet();
      });
    }

    if (els.sheetServicesBlock) {
      els.sheetServicesBlock.addEventListener("click", (e) => {
        const removeBtn = e.target.closest("[data-sheet-remove]");
        if (removeBtn) {
          state.selected.delete(removeBtn.dataset.sheetRemove);
          renderAll(false);
          return;
        }
        const dirBtn = e.target.closest("[data-quick-dir]");
        if (dirBtn) {
          const val = dirBtn.dataset.quickDir;
          state.quickDirection = state.quickDirection === val ? "" : val;
          renderBookingSheet();
        }
      });
    }

    if (els.sheetDayGroup) {
      els.sheetDayGroup.addEventListener("click", (e) => {
        const toggleBtn = e.target.closest("#toggle-calendar-btn");
        if (toggleBtn) {
          state.calendarOpen = !state.calendarOpen;
          renderDayPills();
          renderMiniCalendar();
          return;
        }
        const isoBtn = e.target.closest("[data-pick-iso]");
        if (!isoBtn) return;
        state.selectedIsoDate = isoBtn.dataset.pickIso;
        state.bookingDay = formatReadableDate(state.selectedIsoDate);
        state.calendarOpen = false;
        renderBookingSheet();
      });
    }

    if (els.calPrevMonth) {
      els.calPrevMonth.addEventListener("click", () => {
        state.calMonth -= 1;
        if (state.calMonth < 0) {
          state.calMonth = 11;
          state.calYear -= 1;
        }
        renderMiniCalendar();
      });
    }
    if (els.calNextMonth) {
      els.calNextMonth.addEventListener("click", () => {
        state.calMonth += 1;
        if (state.calMonth > 11) {
          state.calMonth = 0;
          state.calYear += 1;
        }
        renderMiniCalendar();
      });
    }
    if (els.calDays) {
      els.calDays.addEventListener("click", (e) => {
        const dayBtn = e.target.closest("[data-cal-iso]");
        if (!dayBtn || dayBtn.disabled) return;
        state.selectedIsoDate = dayBtn.dataset.calIso;
        state.bookingDay = formatReadableDate(state.selectedIsoDate);
        state.calendarOpen = false;
        renderBookingSheet();
      });
    }

    if (els.sheetTimeGroup) {
      els.sheetTimeGroup.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-time]");
        if (!btn) return;
        els.sheetTimeGroup.querySelectorAll("[data-time]").forEach((el) => el.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        state.bookingTime = btn.dataset.time;
        renderBookingSheet();
      });
    }

    if (els.confirmYclientsBtn) {
      els.confirmYclientsBtn.addEventListener("click", () => {
        if (state.selected.size > 0 || state.quickDirection) {
          copyText(buildBookingMessage(), "Заявка скопирована для комментария в YCLIENTS");
        }
      });
    }
    if (els.confirmTelegramBtn) {
      els.confirmTelegramBtn.addEventListener("click", () => {
        copyText(buildBookingMessage(), "Текст заявки скопирован для Telegram");
      });
    }
    if (els.copyBookingBtn) {
      els.copyBookingBtn.addEventListener("click", () => {
        copyText(buildBookingMessage(), "Заявка скопирована");
      });
    }
    if (els.copyAddressBtn) {
      els.copyAddressBtn.addEventListener("click", () => {
        copyText(data.brand.address, "Адрес скопирован");
      });
    }

    if (els.galleryGrid) {
      els.galleryGrid.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-lightbox-index]");
        if (btn) openLightbox(Number(btn.dataset.lightboxIndex));
      });
    }
    if (els.lightboxClose) {
      els.lightboxClose.addEventListener("click", closeLightbox);
    }
    if (els.lightbox) {
      els.lightbox.addEventListener("click", (e) => {
        if (e.target === els.lightbox) closeLightbox();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (els.lightbox && !els.lightbox.hidden) closeLightbox();
      else if (els.bookingSheet && !els.bookingSheet.hidden) closeSheet();
    });
  }

  function init() {
    updateHoursText();
    renderCarousel();
    renderAll(true);
    initScrollObservers();
    bindEvents();
    startCarouselAutoScroll();
  }

  init();
})();
