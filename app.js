// Aqill Nine Lives House — SPA Router & Full Views
// Views: Home, Shop, Cat Hotel (Boarding + Daycare), Vet Clinic, My Cats (Account)

(function () {
  const DATA = window.NLH_DATA;
  const STORE = window.NLH_STORE;
  const UI = window.NLH_UI;

  // Ephemeral UI state across re-renders
  const uiState = {
    shop: { category: 'all', lifeStage: 'All', search: '', sort: 'featured', inStockOnly: false },
    hotel: {
      suiteId: 'suite-penthouse',
      checkIn: '2027-01-20',
      checkOut: '2027-01-23',
      selectedCatIds: [],
      addOns: [],
      calYear: 2027,
      calMonth: 0, // January (0-indexed)
      pickingOut: false,
      paymentOption: 'Pay at Check-In',
      notes: '',
      emergencyContact: '+60 12-888 7766',
      temperament: 'Gentle & Social',
    },
    vet: {
      serviceIds: ['vet-check'],
      vetId: 'dr-aisyah',
      catId: null,
      date: '2027-01-08',
      timeSlot: '10:30 AM',
      visitType: 'In-Clinic Visit',
      urgency: 'Routine',
      symptoms: '',
      ageGroup: 'adult',
    },
    account: {
      tab: 'cats',
    },
  };

  function getRoute() {
    const raw = (location.hash || '#home').replace(/^#/, '');
    const [page, sub] = raw.split('/');
    if (['home', 'shop', 'hotel', 'vet', 'account'].includes(page)) {
      return { page, sub };
    }
    return { page: 'home', sub: null };
  }

  function syncHeader() {
    const count = STORE.getCartCount();
    const wlCount = STORE.get().wishlist.length;
    const cat = STORE.getActiveCat();
    document.getElementById('cart-badge').textContent = count;
    const wlBadge = document.getElementById('wishlist-badge');
    wlBadge.textContent = wlCount;
    wlBadge.hidden = wlCount === 0;
    document.getElementById('header-cat-emoji').textContent = cat ? cat.emoji : '🐱';
    document.getElementById('header-cat-name').textContent = cat ? cat.name : 'Add Cat';

    const { page } = getRoute();
    document.querySelectorAll('[data-nav-link]').forEach((a) => {
      a.classList.toggle('active', a.dataset.navLink === page);
    });
  }

  function getDueVaccineAlert(cat) {
    if (!cat) return null;
    const overdue = cat.vaccines.find((v) => v.status === 'Overdue');
    if (overdue) return { type: 'danger', text: `${overdue.name} is overdue since ${UI.fmtDate(overdue.due)}.` };
    const soon = cat.vaccines.find((v) => v.status === 'Due Soon');
    if (soon) return { type: 'gold', text: `${soon.name} is due soon (${UI.fmtDate(soon.due)}).` };
    return { type: 'sage', text: `All vaccines & parasite care are up to date — ready for hotel check-in!` };
  }

  // =========================================================================
  // 1. HOME VIEW
  // =========================================================================
  function renderHome() {
    const activeCat = STORE.getActiveCat();
    const alert = getDueVaccineAlert(activeCat);
    const featured = DATA.products.slice(0, 4);
    const openSuites = DATA.suites.reduce((s, x) => s + x.openTonight, 0);

    return `
      <section class="hero">
        <div class="container">
          <div class="hero-grid">
            <div class="hero-copy">
              <span class="eyebrow">🐾 Cat-Only Boutique · Hotel · Clinic</span>
              <h1>Everything your cat adores under <em>one calm roof</em>.</h1>
              <p class="hero-lead">
                Aqill Nine Lives House brings together curated feline nutrition, luxury glass-front boarding suites with live Kitty Cam, and gentle certified feline veterinarians.
              </p>
              <div class="hero-actions">
                <a href="#shop" class="btn btn-primary">Shop Essentials</a>
                <a href="#hotel" class="btn btn-dark">Book Cat Hotel</a>
                <a href="#vet" class="btn btn-sage">Book Vet Visit</a>
              </div>
              <div class="hero-stats">
                <div class="hero-stat"><strong>4.9 ★</strong><span>1,240+ cat parents</span></div>
                <div class="hero-stat"><strong>${openSuites} Open</strong><span>Suites tonight</span></div>
                <div class="hero-stat"><strong>24/7</strong><span>On-site triage care</span></div>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-img-frame">
                <img src="assets/hero.svg" alt="Sunlit interior of Aqill Nine Lives House" />
              </div>
              <div class="live-status-card">
                <span class="pulse-dot"></span>
                <div>
                  <strong class="small">${openSuites} Suites Open · Next Vet Slot 2:00 PM</strong>
                  <div class="tiny muted">Zero dogs, pheromone-calmed air & daily videos</div>
                </div>
              </div>
            </div>
          </div>

          <div class="promise-strip">
            <div class="promise-item">
              <div class="promise-icon">🏡</div>
              <div><strong>Cat-Only Sanctuary</strong><span>Quiet, zero-barking stress-free zone</span></div>
            </div>
            <div class="promise-item">
              <div class="promise-icon">📹</div>
              <div><strong>Live Kitty Cam</strong><span>24/7 check-ins & daily report cards</span></div>
            </div>
            <div class="promise-item">
              <div class="promise-icon">🩺</div>
              <div><strong>Certified Feline Vets</strong><span>Preventive care, vaccines & dental</span></div>
            </div>
            <div class="promise-item">
              <div class="promise-icon">🚚</div>
              <div><strong>Same-Day Delivery</strong><span>Free over RM 150 + Auto-Ship 10% off</span></div>
            </div>
          </div>
        </div>
      </section>

      ${activeCat ? `
      <section class="section-tight">
        <div class="container">
          <div class="cat-banner">
            <div class="cat-banner-left">
              <div class="cat-avatar-lg">${activeCat.emoji}</div>
              <div>
                <h3>Welcome back, ${UI.esc(activeCat.name)} & Aqill!</h3>
                <p>${UI.esc(activeCat.breed)} · ${activeCat.ageYears} yrs · ${activeCat.weightKg} kg — ${UI.esc(alert.text)}</p>
              </div>
            </div>
            <div class="cat-banner-actions">
              <span class="badge badge-gold">✨ ${STORE.get().loyaltyPoints} Purr Points</span>
              <button type="button" class="btn btn-outline btn-sm" style="background:rgba(255,255,255,0.14);color:#fff;border-color:rgba(255,255,255,0.35);" id="home-switch-cat">Switch Cat</button>
              <a href="#account" class="btn btn-primary btn-sm">Pet Passport</a>
            </div>
          </div>
        </div>
      </section>
      ` : ''}

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Three Pillars of Care</span>
              <h2>Shop, Stay & Stay Healthy</h2>
              <p>Seamlessly connected with your cat's digital passport, dietary notes, and vaccination status.</p>
            </div>
          </div>
          <div class="pillars-grid">
            <div class="pillar-card">
              <div class="pillar-media"><img src="assets/shop-food.svg" alt="Boutique Cat Shop" /></div>
              <div class="pillar-body">
                <span class="badge badge-primary">18+ Curated Essentials</span>
                <h3>Boutique Cat Shop</h3>
                <p>Grain-free nutrition, flushable tofu litter, oak cat trees, feather wands, and Auto-Ship subscriptions with 10% savings.</p>
                <div class="pillar-footer">
                  <span class="small fw-700">From RM 24</span>
                  <a href="#shop" class="btn btn-outline btn-sm">Explore Shop →</a>
                </div>
              </div>
            </div>
            <div class="pillar-card">
              <div class="pillar-media"><img src="assets/suite-penthouse.svg" alt="Nine Lives Cat Hotel" /></div>
              <div class="pillar-body">
                <span class="badge badge-gold">Boarding & Daycare</span>
                <h3>Nine Lives Cat Hotel</h3>
                <p>Cozy birch dens, sunlit garden lofts, and royal glass penthouses with live Kitty Cam, gourmet meals, and spa bath add-ons.</p>
                <div class="pillar-footer">
                  <span class="small fw-700">From RM 35/day</span>
                  <a href="#hotel" class="btn btn-outline btn-sm">Check Suites →</a>
                </div>
              </div>
            </div>
            <div class="pillar-card">
              <div class="pillar-media"><img src="assets/vet-clinic.svg" alt="Feline Vet Clinic" /></div>
              <div class="pillar-body">
                <span class="badge badge-sage">Feline-Only Clinic</span>
                <h3>Gentle Vet Clinic</h3>
                <p>Checkups, vaccinations, dental scaling, spay/neuter, senior blood panels, microchipping, and urgent care triage.</p>
                <div class="pillar-footer">
                  <span class="small fw-700">Consult RM 60</span>
                  <a href="#vet" class="btn btn-outline btn-sm">Book Vet →</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" style="background:var(--bg-soft);border-block:1px solid var(--border);">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow">Trending This Week</span>
              <h2>Most-Loved Cat Essentials</h2>
            </div>
            <a href="#shop" class="btn btn-outline btn-sm">View All ${DATA.products.length} Items →</a>
          </div>
          <div class="products-grid">
            ${featured.map(UI.renderProductCard).join('')}
          </div>
        </div>
      </section>

      <section class="section">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow eyebrow-gold">Signature Hospitality</span>
              <h2>Peek Inside Our Hotel Suites</h2>
              <p>Every stay includes daily housekeeping, calming pheromones, fresh water fountains, and WhatsApp report cards.</p>
            </div>
            <button type="button" class="btn btn-soft btn-sm" data-open-kittycam="1">📹 Preview Live Kitty Cam</button>
          </div>
          <div class="suites-grid">
            ${DATA.suites.slice(0, 2).map((s) => `
              <div class="suite-card">
                <div class="suite-img">
                  <img src="${UI.esc(s.image)}" alt="${UI.esc(s.name)}" />
                  <span class="badge badge-dark product-badge-pos">${UI.esc(s.badge)}</span>
                </div>
                <div class="suite-content">
                  <h3>${UI.esc(s.name)}</h3>
                  <p class="small muted">${UI.esc(s.tagline)}</p>
                  <ul class="suite-list">${s.amenities.slice(0, 3).map((a) => `<li>${UI.esc(a)}</li>`).join('')}</ul>
                  <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:0.5rem;">
                    <div><strong class="price">${UI.rm(s.pricePerNight)}</strong><span class="tiny muted">/night</span></div>
                    <button type="button" class="btn btn-primary btn-sm" data-pick-hotel-suite="${s.id}">Reserve Suite</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="section-tight">
        <div class="container">
          <div class="section-header">
            <div>
              <span class="eyebrow eyebrow-sage">Purr Testimonials</span>
              <h2>Loved by Cats & Their Humans</h2>
            </div>
          </div>
          <div class="reviews-grid">
            ${DATA.reviews.map((r) => `
              <article class="review-card">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <span class="stars">${'★'.repeat(r.rating)}</span>
                  <span class="badge">${UI.esc(r.service)}</span>
                </div>
                <p class="small" style="flex:1;">"${UI.esc(r.text)}"</p>
                <div class="tiny muted"><strong style="color:var(--text);">${UI.esc(r.name)}</strong> · ${UI.esc(r.cat)} · ${UI.esc(r.date)}</div>
              </article>
            `).join('')}
          </div>
        </div>
      </section>
    `;
  }

  // =========================================================================
  // 2. SHOP VIEW
  // =========================================================================
  function renderShop() {
    const f = uiState.shop;
    let items = DATA.products.slice();
    if (f.category !== 'all') items = items.filter((p) => p.category === f.category);
    if (f.lifeStage !== 'All') items = items.filter((p) => p.lifeStage === f.lifeStage || p.lifeStage === 'All Stages');
    if (f.inStockOnly) items = items.filter((p) => p.stock > 0);
    if (f.search.trim()) {
      const q = f.search.toLowerCase();
      items = items.filter((p) => p.name.toLowerCase().includes(q) || p.shortDesc.toLowerCase().includes(q) || p.category.includes(q));
    }
    if (f.sort === 'low') items.sort((a, b) => a.price - b.price);
    if (f.sort === 'high') items.sort((a, b) => b.price - a.price);
    if (f.sort === 'rating') items.sort((a, b) => b.rating - a.rating);

    return `
      <div class="container section-tight">
        <div class="page-hero">
          <div>
            <span class="eyebrow">Boutique Cat Shop</span>
            <h1>Curated Essentials for Happy Cats</h1>
            <p>Nutritionist-reviewed food, low-dust tofu litter, minimalist furniture, enrichment toys, and vet-approved care. Enable Auto-Ship on essentials to save 10%.</p>
          </div>
          <div class="card-soft" style="min-width:250px;">
            <div class="small fw-700">🎁 Member Codes</div>
            <div class="tiny muted" style="margin-top:0.25rem;"><code>NINELIVES10</code> 10% off any order</div>
            <div class="tiny muted"><code>WELCOME20</code> RM 20 off RM 100+</div>
            <div class="tiny text-sage fw-600" style="margin-top:0.35rem;">Free local delivery above RM 150</div>
          </div>
        </div>

        <div class="filter-toolbar">
          <div class="chips-scroll">
            ${DATA.categories.map((c) => `
              <button type="button" class="chip ${f.category === c.id ? 'active' : ''}" data-shop-cat="${c.id}">${UI.esc(c.label)}</button>
            `).join('')}
          </div>
          <div class="filter-controls">
            <input type="search" class="input" id="shop-search" placeholder="Search products..." value="${UI.esc(f.search)}" style="width:200px;" />
            <select class="select" id="shop-stage" aria-label="Life stage">
              <option value="All" ${f.lifeStage === 'All' ? 'selected' : ''}>All Life Stages</option>
              <option value="Kitten" ${f.lifeStage === 'Kitten' ? 'selected' : ''}>Kitten</option>
              <option value="Adult" ${f.lifeStage === 'Adult' ? 'selected' : ''}>Adult</option>
              <option value="Senior" ${f.lifeStage === 'Senior' ? 'selected' : ''}>Senior</option>
            </select>
            <select class="select" id="shop-sort" aria-label="Sort products">
              <option value="featured" ${f.sort === 'featured' ? 'selected' : ''}>Sort: Featured</option>
              <option value="low" ${f.sort === 'low' ? 'selected' : ''}>Price: Low → High</option>
              <option value="high" ${f.sort === 'high' ? 'selected' : ''}>Price: High → Low</option>
              <option value="rating" ${f.sort === 'rating' ? 'selected' : ''}>Top Rated</option>
            </select>
          </div>
        </div>

        <div class="small muted" style="margin-bottom:1rem;">Showing <strong>${items.length}</strong> curated item${items.length === 1 ? '' : 's'}</div>

        ${items.length ? `
          <div class="products-grid">
            ${items.map(UI.renderProductCard).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-state-icon">🐾</div>
            <h3>No products match those filters</h3>
            <p class="small muted" style="margin:0.4rem 0 1rem;">Try clearing your search or choosing "All Essentials".</p>
            <button type="button" class="btn btn-primary btn-sm" id="shop-clear-filters">Reset Filters</button>
          </div>
        `}
      </div>
    `;
  }

  // =========================================================================
  // 3. CAT HOTEL (BOARDING & DAYCARE) VIEW
  // =========================================================================
  function calcHotelQuote() {
    const h = uiState.hotel;
    const suite = DATA.suites.find((s) => s.id === h.suiteId) || DATA.suites[0];
    const cats = STORE.get().cats.filter((c) => h.selectedCatIds.includes(c.id));
    const catCount = Math.max(1, cats.length);
    const nights = suite.isDaycare ? 1 : Math.max(1, UI.diffDays(h.checkIn, h.checkOut));

    // Multi-cat: 1st cat full rate, additional cats in same suite RM 25/night (with 15% discount feel)
    const extraCatFee = catCount > 1 ? (catCount - 1) * Math.round(suite.pricePerNight * 0.4) * nights : 0;
    const baseStay = suite.pricePerNight * nights;
    const longStayDiscount = !suite.isDaycare && nights >= 7 ? Math.round((baseStay + extraCatFee) * 0.1) : 0;

    const addOnItems = DATA.hotelAddOns.filter((a) => h.addOns.includes(a.id));
    const addOnTotal = addOnItems.reduce((sum, a) => sum + (a.perDay ? a.price * nights : a.price) * (a.id === 'addon-groom' ? catCount : 1), 0);

    const total = Math.max(0, baseStay + extraCatFee - longStayDiscount + addOnTotal);
    return { suite, cats, catCount, nights, baseStay, extraCatFee, longStayDiscount, addOnItems, addOnTotal, total };
  }

  function renderCalendar() {
    const h = uiState.hotel;
    const booked = STORE.get().bookedHotelDates || [];
    const monthDate = new Date(h.calYear, h.calMonth, 1);
    const monthLabel = monthDate.toLocaleDateString('en-MY', { month: 'long', year: 'numeric' });
    const firstWeekday = monthDate.getDay();
    const daysInMonth = new Date(h.calYear, h.calMonth + 1, 0).getDate();
    const todayIso = '2026-12-31';

    let cells = '';
    for (let i = 0; i < firstWeekday; i++) cells += `<div class="cal-day empty"></div>`;
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${h.calYear}-${String(h.calMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const isBooked = booked.includes(iso);
      const isPast = iso < todayIso;
      const isSel = iso === h.checkIn || iso === h.checkOut;
      const inRange = h.checkIn && h.checkOut && iso > h.checkIn && iso < h.checkOut;
      cells += `<button type="button" class="cal-day ${isBooked ? 'booked' : ''} ${isPast ? 'past' : ''} ${inRange ? 'in-range' : ''} ${isSel ? 'selected' : ''}" data-cal-date="${iso}" ${isBooked || isPast ? 'disabled' : ''}>${day}</button>`;
    }

    return `
      <div class="cal-box">
        <div class="cal-header">
          <button type="button" class="btn btn-outline btn-xs" id="cal-prev">←</button>
          <strong class="small">${monthLabel}</strong>
          <button type="button" class="btn btn-outline btn-xs" id="cal-next">→</button>
        </div>
        <div class="cal-weekdays"><span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span></div>
        <div class="cal-days">${cells}</div>
        <div class="cal-legend">
          <span><span class="legend-dot" style="background:var(--primary);"></span>Selected</span>
          <span><span class="legend-dot" style="background:var(--primary-soft);"></span>Stay Nights</span>
          <span><span class="legend-dot" style="background:#EFE6DD;"></span>Fully Booked</span>
          <span style="margin-left:auto;font-weight:600;color:var(--primary);">${h.pickingOut ? 'Select check-out date' : 'Select check-in date'}</span>
        </div>
      </div>
    `;
  }

  function renderHotel() {
    const state = STORE.get();
    if (!uiState.hotel.selectedCatIds.length && state.cats.length) {
      uiState.hotel.selectedCatIds = [state.activeCatId || state.cats[0].id];
    }
    const q = calcHotelQuote();
    const h = uiState.hotel;
    const anyVaxIssue = q.cats.some((c) => c.vaccines.some((v) => v.name === 'FVRCP Core' && v.status === 'Overdue'));

    return `
      <div class="container section-tight">
        <div class="page-hero">
          <div>
            <span class="eyebrow eyebrow-gold">Nine Lives Cat Hotel · Boarding & Daycare</span>
            <h1>A Five-Star Sanctuary While You're Away</h1>
            <p>Private glass-front wooden suites, calming pheromone diffusers, zero forced mixing, daily WhatsApp report cards, and on-site feline vet peace of mind.</p>
          </div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <button type="button" class="btn btn-dark btn-sm" data-open-kittycam="1">📹 Live Kitty Cam Demo</button>
            <span class="badge badge-sage" style="padding:0.45rem 0.9rem;">7+ Nights = 10% Off</span>
          </div>
        </div>

        <h2 style="margin:1.8rem 0 1rem;">1. Choose a Suite Tier</h2>
        <div class="suites-grid">
          ${DATA.suites.map((s) => `
            <article class="suite-card ${s.id === h.suiteId ? 'selected' : ''}" data-select-suite="${s.id}" style="cursor:pointer;">
              <div class="suite-img">
                <img src="${UI.esc(s.image)}" alt="${UI.esc(s.name)}" />
                <span class="badge badge-dark product-badge-pos">${UI.esc(s.badge)}</span>
              </div>
              <div class="suite-content">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
                  <div>
                    <h3>${UI.esc(s.name)}</h3>
                    <div class="tiny muted">${UI.esc(s.size)} · Up to ${s.maxCats} cat${s.maxCats > 1 ? 's' : ''}</div>
                  </div>
                  <span class="badge ${s.openTonight <= 1 ? 'badge-danger' : 'badge-sage'}">${s.openTonight} open</span>
                </div>
                <p class="tiny muted">${UI.esc(s.description)}</p>
                <ul class="suite-list">${s.amenities.map((a) => `<li>${UI.esc(a)}</li>`).join('')}</ul>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:0.4rem;">
                  <div><strong class="price">${UI.rm(s.pricePerNight)}</strong><span class="tiny muted">${s.isDaycare ? '/day' : '/night'}</span></div>
                  <span class="btn ${s.id === h.suiteId ? 'btn-primary' : 'btn-outline'} btn-xs">${s.id === h.suiteId ? '✓ Selected' : 'Select Suite'}</span>
                </div>
              </div>
            </article>
          `).join('')}
        </div>

        <h2 style="margin:2.2rem 0 1rem;">2. Customize Dates, Guests & Spa Add-Ons</h2>
        <div class="booking-layout">
          <div style="display:grid;gap:1.25rem;">
            <div class="card">
              <h3 style="margin-bottom:0.85rem;">Pick Your Dates</h3>
              <div class="form-grid" style="margin-bottom:1rem;">
                <div class="field">
                  <label>${q.suite.isDaycare ? 'Daycare Date' : 'Check-In Date (11 AM – 6:30 PM)'}</label>
                  <input type="date" class="input" id="hotel-checkin" value="${h.checkIn}" min="2026-12-31" />
                </div>
                ${q.suite.isDaycare ? `
                  <div class="field">
                    <label>Hours</label>
                    <input class="input" value="8:00 AM – 7:00 PM (Same Day)" disabled />
                  </div>
                ` : `
                  <div class="field">
                    <label>Check-Out Date (by 12:00 PM)</label>
                    <input type="date" class="input" id="hotel-checkout" value="${h.checkOut}" min="${h.checkIn}" />
                  </div>
                `}
              </div>
              ${renderCalendar()}
            </div>

            <div class="card">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;gap:0.5rem;">
                <h3>Who's Checking In? (Max ${q.suite.maxCats})</h3>
                <button type="button" class="btn btn-soft btn-xs" id="hotel-add-cat">+ New Cat</button>
              </div>
              <div style="display:grid;gap:0.6rem;">
                ${state.cats.map((c) => {
                  const checked = h.selectedCatIds.includes(c.id);
                  const fvrcp = c.vaccines.find((v) => v.name === 'FVRCP Core');
                  return `
                    <label class="addon-card ${checked ? 'active' : ''}" style="align-items:center;">
                      <input type="checkbox" data-hotel-cat="${c.id}" ${checked ? 'checked' : ''} />
                      <span style="font-size:1.5rem;width:40px;height:40px;border-radius:50%;background:${c.color};display:grid;place-items:center;">${c.emoji}</span>
                      <div style="flex:1;">
                        <strong>${UI.esc(c.name)}</strong> <span class="tiny muted">· ${UI.esc(c.breed)} · ${c.weightKg} kg</span>
                        <div class="tiny muted">${UI.esc(c.temperament)} · Allergy: ${UI.esc(c.allergies)}</div>
                      </div>
                      <span class="badge ${fvrcp && fvrcp.status === 'Up to Date' ? 'badge-sage' : 'badge-danger'}">FVRCP: ${fvrcp ? fvrcp.status : 'Check'}</span>
                    </label>
                  `;
                }).join('')}
              </div>
              ${anyVaxIssue ? `<div class="tiny text-danger" style="margin-top:0.6rem;">⚠️ One selected cat has an overdue FVRCP vaccine — please add a quick vet booster before check-in.</div>` : ''}
            </div>

            <div class="card">
              <h3 style="margin-bottom:0.85rem;">Optional Spa, Gourmet & Care Add-Ons</h3>
              <div class="addons-grid">
                ${DATA.hotelAddOns.map((a) => {
                  const active = h.addOns.includes(a.id);
                  return `
                    <label class="addon-card ${active ? 'active' : ''}">
                      <input type="checkbox" data-hotel-addon="${a.id}" ${active ? 'checked' : ''} />
                      <div>
                        <strong class="small">${UI.esc(a.name)}</strong>
                        <div class="tiny text-primary fw-700">+${UI.rm(a.price)}${a.perDay ? '/day' : ' flat'}</div>
                        <div class="tiny muted">${UI.esc(a.desc)}</div>
                      </div>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>

            <div class="card">
              <h3 style="margin-bottom:0.85rem;">Care Instructions & Emergency Contact</h3>
              <div class="form-grid">
                <div class="field">
                  <label>Emergency Contact (Phone)</label>
                  <input class="input" id="hotel-emergency" value="${UI.esc(h.emergencyContact)}" />
                </div>
                <div class="field">
                  <label>Temperament Tag</label>
                  <select class="select" id="hotel-temperament">
                    <option ${h.temperament === 'Gentle & Social' ? 'selected' : ''}>Gentle & Social</option>
                    <option ${h.temperament === 'Shy / Needs Quiet' ? 'selected' : ''}>Shy / Needs Quiet</option>
                    <option ${h.temperament === 'Playful & Energetic' ? 'selected' : ''}>Playful & Energetic</option>
                    <option ${h.temperament === 'Senior Extra Care' ? 'selected' : ''}>Senior Extra Care</option>
                  </select>
                </div>
                <div class="field full">
                  <label>Feeding Schedule, Meds & Favorite Comforts</label>
                  <textarea class="textarea" id="hotel-notes" placeholder="e.g. Half pouch wet food at 8am & 7pm, prefers quiet corner, loves chin scratches.">${UI.esc(h.notes)}</textarea>
                </div>
              </div>
            </div>
          </div>

          <aside class="card summary-sticky">
            <span class="badge badge-gold" style="margin-bottom:0.5rem;">Booking Summary</span>
            <h3>${UI.esc(q.suite.name)}</h3>
            <p class="tiny muted" style="margin-bottom:0.85rem;">
              ${q.suite.isDaycare ? UI.fmtDate(h.checkIn) : `${UI.fmtDate(h.checkIn)} → ${UI.fmtDate(h.checkOut)} (${q.nights} night${q.nights > 1 ? 's' : ''})`}
              · ${q.catCount} cat${q.catCount > 1 ? 's' : ''}
            </p>
            <div class="summary-row small"><span>${UI.esc(q.suite.name)} × ${q.nights}</span><strong>${UI.rm(q.baseStay)}</strong></div>
            ${q.extraCatFee > 0 ? `<div class="summary-row small"><span>Additional guest(s)</span><strong>+${UI.rm(q.extraCatFee)}</strong></div>` : ''}
            ${q.longStayDiscount > 0 ? `<div class="summary-row small text-sage"><span>Long-Stay 10% Off</span><strong>−${UI.rm(q.longStayDiscount)}</strong></div>` : ''}
            ${q.addOnItems.map((a) => `
              <div class="summary-row small"><span>${UI.esc(a.name)}</span><strong>+${UI.rm((a.perDay ? a.price * q.nights : a.price) * (a.id === 'addon-groom' ? q.catCount : 1))}</strong></div>
            `).join('')}
            <div class="summary-row summary-total"><span>Total Estimate</span><span>${UI.rm(q.total)}</span></div>
            <div class="field" style="margin:0.9rem 0;">
              <label class="tiny">Payment Preference</label>
              <select class="select" id="hotel-payment">
                <option value="Pay at Check-In" ${h.paymentOption === 'Pay at Check-In' ? 'selected' : ''}>Pay at Check-In (Free Cancellation 48h)</option>
                <option value="30% Deposit Now (Demo)" ${h.paymentOption === '30% Deposit Now (Demo)' ? 'selected' : ''}>30% Deposit Now (Demo)</option>
                <option value="Pay Full Amount (Demo)" ${h.paymentOption === 'Pay Full Amount (Demo)' ? 'selected' : ''}>Pay Full Amount (Demo)</option>
              </select>
            </div>
            <button type="button" class="btn btn-primary btn-block" id="hotel-confirm-btn">Confirm Boarding Reservation</button>
            <div class="tiny muted" style="text-align:center;margin-top:0.6rem;">Earn <strong>+${Math.max(20, Math.floor(q.total * 0.5))} Purr Points</strong> on confirmation</div>
          </aside>
        </div>

        <section class="section-tight" style="margin-top:1.5rem;">
          <h2 style="margin-bottom:1rem;">Boarding Checklist & House Rules</h2>
          <div class="accordion">
            ${DATA.hotelFaqs.map((faq, idx) => `
              <div class="acc-item">
                <button type="button" class="acc-trigger" data-acc-btn="${idx}">
                  <span>${UI.esc(faq.q)}</span><span>+</span>
                </button>
                <div class="acc-body" hidden>${UI.esc(faq.a)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // 4. FELINE VET CLINIC VIEW
  // =========================================================================
  function renderVet() {
    const state = STORE.get();
    const v = uiState.vet;
    if (!v.catId && state.cats.length) v.catId = state.activeCatId || state.cats[0].id;
    const selectedServices = DATA.vetServices.filter((s) => v.serviceIds.includes(s.id));
    const total = selectedServices.reduce((sum, s) => sum + s.price, 0);
    const selectedVet = DATA.vets.find((d) => d.id === v.vetId) || DATA.vets[0];
    const bookedSlots = ['11:30 AM', '04:00 PM'];

    const vaxPlans = {
      kitten: [
        '8 weeks: FVRCP Dose 1 + Deworming',
        '12 weeks: FVRCP Dose 2 + FeLV Test',
        '16 weeks: FVRCP Booster + Rabies + Microchip',
        '5–6 months: Spay / Neuter Consultation',
      ],
      adult: [
        'Annual: Full Physical Exam & Weight Check',
        'Every 12 mos: FVRCP & Rabies Core Boosters',
        'Monthly: Flea, Tick & Heartworm Shield',
        'Every 3 mos: Broad-Spectrum Deworming',
      ],
      senior: [
        'Every 6 mos: Senior Wellness Physical Exam',
        'Annual: Full Kidney, Liver & Thyroid Blood Panel',
        'Annual: Blood Pressure & Dental Scoring',
        'Nutrition: Urinary Calm & Joint Support Plan',
      ],
    };

    return `
      <div class="container section-tight">
        <div class="page-hero" style="background:linear-gradient(125deg,#E7F2ED 0%,#FAF6F0 100%);border-color:#C7DCD3;">
          <div>
            <span class="eyebrow eyebrow-sage">Feline-Only Veterinary Clinic</span>
            <h1>Calm, Fear-Free Medical Care</h1>
            <p>Warm linen exam tables, quiet feline waiting pods, slow-blink handling, and transparent pricing — so vet day feels safe instead of scary.</p>
          </div>
          <div class="card" style="padding:1rem 1.2rem;border-color:#F2C3BE;background:#FDECEB;">
            <div class="tiny fw-700 text-danger">🚨 24/7 EMERGENCY HOTLINE</div>
            <div style="font-size:1.25rem;font-weight:800;color:var(--danger);margin:0.15rem 0;">+60 12-999 0911</div>
            <div class="tiny muted">Immediate triage for breathing or urinary crises</div>
          </div>
        </div>

        <h2 style="margin:1.8rem 0 1rem;">1. Select Services (Pick One or More)</h2>
        <div class="vet-services-grid">
          ${DATA.vetServices.map((s) => {
            const active = v.serviceIds.includes(s.id);
            return `
              <button type="button" class="vet-service-card ${active ? 'active' : ''}" data-vet-svc="${s.id}" style="text-align:left;">
                <div style="display:flex;justify-content:space-between;width:100%;align-items:center;">
                  <span class="badge ${s.category === 'Urgent' ? 'badge-danger' : 'badge-sage'}">${UI.esc(s.category)}</span>
                  <span class="tiny muted">${UI.esc(s.duration)}</span>
                </div>
                <strong style="font-size:0.96rem;">${UI.esc(s.name)}</strong>
                <p class="tiny muted" style="flex:1;">${UI.esc(s.desc)}</p>
                <div style="display:flex;justify-content:space-between;width:100%;align-items:center;margin-top:0.2rem;">
                  <strong class="text-sage">${UI.rm(s.price)}</strong>
                  <span class="tiny fw-700">${active ? '✓ Selected' : '+ Select'}</span>
                </div>
              </button>
            `;
          }).join('')}
        </div>

        <h2 style="margin:2.1rem 0 1rem;">2. Meet Our Feline Veterinarians</h2>
        <div class="doctors-grid">
          ${DATA.vets.map((d) => `
            <div class="doctor-card ${d.id === v.vetId ? 'active' : ''}">
              <div class="doctor-head">
                <div class="doctor-avatar" style="background:${d.color};">${d.initials}</div>
                <div>
                  <h4>${UI.esc(d.name)}</h4>
                  <div class="tiny muted">${UI.esc(d.role)}</div>
                  <div class="tiny fw-700">★ ${d.rating.toFixed(1)} (${d.reviews}) · ${UI.esc(d.languages)}</div>
                </div>
              </div>
              <div class="tiny fw-600 text-sage">${UI.esc(d.credentials)} · ${UI.esc(d.experience)}</div>
              <p class="tiny muted" style="flex:1;">${UI.esc(d.bio)}</p>
              <button type="button" class="btn ${d.id === v.vetId ? 'btn-sage' : 'btn-outline'} btn-sm btn-block" data-vet-doc="${d.id}">
                ${d.id === v.vetId ? '✓ Selected Veterinarian' : `Book with ${d.name.split(' ')[1]}`}
              </button>
            </div>
          `).join('')}
        </div>

        <h2 style="margin:2.1rem 0 1rem;">3. Schedule Your Appointment</h2>
        <div class="booking-layout">
          <div class="card" style="display:grid;gap:1.1rem;">
            <div class="form-grid">
              <div class="field">
                <label>Patient Cat</label>
                <select class="select" id="vet-cat">
                  ${state.cats.map((c) => `<option value="${c.id}" ${c.id === v.catId ? 'selected' : ''}>${c.emoji} ${UI.esc(c.name)} (${UI.esc(c.breed)})</option>`).join('')}
                </select>
              </div>
              <div class="field">
                <label>Visit Type</label>
                <select class="select" id="vet-type">
                  <option ${v.visitType === 'In-Clinic Visit' ? 'selected' : ''}>In-Clinic Visit</option>
                  <option ${v.visitType === 'Tele-Vet Video Consult' ? 'selected' : ''}>Tele-Vet Video Consult</option>
                  <option ${v.visitType === 'Home Call Vet (+RM 45)' ? 'selected' : ''}>Home Call Vet (+RM 45)</option>
                </select>
              </div>
              <div class="field">
                <label>Preferred Date</label>
                <input type="date" class="input" id="vet-date" value="${v.date}" min="2026-12-31" />
              </div>
              <div class="field">
                <label>Urgency Level</label>
                <select class="select" id="vet-urgency">
                  <option ${v.urgency === 'Routine' ? 'selected' : ''}>Routine</option>
                  <option ${v.urgency === 'Mild Concern' ? 'selected' : ''}>Mild Concern</option>
                  <option ${v.urgency === 'Urgent Today' ? 'selected' : ''}>Urgent Today</option>
                </select>
              </div>
            </div>

            ${v.urgency === 'Urgent Today' ? `
              <div class="triage-urgent" style="padding:0.85rem 1rem;border-radius:12px;">
                <strong class="small text-danger">⚠️ Priority Triage Enabled:</strong>
                <span class="tiny"> For open-mouth breathing, urinary blockage, or toxin ingestion, call <strong>+60 12-999 0911</strong> immediately while heading in.</span>
              </div>
            ` : ''}

            <div>
              <div class="small fw-700" style="margin-bottom:0.5rem;">Available Time Slots (${UI.fmtDate(v.date)})</div>
              <div class="slots-grid">
                ${DATA.vetTimeSlots.map((slot) => {
                  const dis = bookedSlots.includes(slot);
                  return `<button type="button" class="slot-btn ${slot === v.timeSlot ? 'active' : ''}" data-vet-slot="${slot}" ${dis ? 'disabled' : ''}>${slot}</button>`;
                }).join('')}
              </div>
            </div>

            <div class="field">
              <label>Symptoms, Questions or Pre-Visit Notes</label>
              <textarea class="textarea" id="vet-symptoms" placeholder="Share eating changes, sneezing, vaccine booster requests, or anxiety tips so Dr. ${selectedVet.name.split(' ')[1]} prepares a calm room.">${UI.esc(v.symptoms)}</textarea>
            </div>
          </div>

          <aside class="card summary-sticky">
            <span class="badge badge-sage" style="margin-bottom:0.5rem;">Vet Booking Summary</span>
            <h3>${UI.esc(selectedVet.name)}</h3>
            <p class="tiny muted" style="margin-bottom:0.85rem;">${UI.esc(v.visitType)} · ${UI.fmtDate(v.date)} at ${UI.esc(v.timeSlot)}</p>
            ${selectedServices.length ? selectedServices.map((s) => `
              <div class="summary-row small"><span>${UI.esc(s.name)}</span><strong>${UI.rm(s.price)}</strong></div>
            `).join('') : `<p class="tiny muted">Select at least one service above.</p>`}
            ${v.visitType.includes('Home Call') ? `<div class="summary-row small"><span>Home Call Transport</span><strong>+RM 45</strong></div>` : ''}
            <div class="summary-row summary-total">
              <span>Consultation Est.</span>
              <span>${UI.rm(total + (v.visitType.includes('Home Call') ? 45 : 0))}</span>
            </div>
            <button type="button" class="btn btn-sage btn-block" style="margin-top:0.9rem;" id="vet-confirm-btn" ${!selectedServices.length ? 'disabled' : ''}>Confirm Vet Appointment</button>
            <div class="tiny muted" style="text-align:center;margin-top:0.55rem;">Pay at clinic after visit · Free reschedule anytime</div>
          </aside>
        </div>

        <section class="section-tight" style="margin-top:1.8rem;">
          <h2 style="margin-bottom:0.85rem;">Quick Symptom Triage Guide</h2>
          <div class="triage-grid">
            <div class="triage-col triage-urgent">
              <strong class="text-danger">🚨 Come In Immediately</strong>
              <ul>${DATA.triageGuide.emergency.map((x) => `<li>${UI.esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="triage-col triage-soon">
              <strong style="color:#8F6412;">⏱ Book Same-Day Vet</strong>
              <ul>${DATA.triageGuide.sameDay.map((x) => `<li>${UI.esc(x)}</li>`).join('')}</ul>
            </div>
            <div class="triage-col triage-ok">
              <strong class="text-sage">✓ Safe to Monitor 24h</strong>
              <ul>${DATA.triageGuide.monitor.map((x) => `<li>${UI.esc(x)}</li>`).join('')}</ul>
            </div>
          </div>
        </section>

        <section class="section-tight">
          <div class="card">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.8rem;margin-bottom:1rem;">
              <div>
                <h3>Vaccination & Wellness Schedule Calculator</h3>
                <p class="small muted">Pick your cat's life stage for our recommended preventive roadmap.</p>
              </div>
              <div class="chips-scroll">
                <button type="button" class="chip chip-sage ${v.ageGroup === 'kitten' ? 'active' : ''}" data-vax-age="kitten">Kitten (0–1 yr)</button>
                <button type="button" class="chip chip-sage ${v.ageGroup === 'adult' ? 'active' : ''}" data-vax-age="adult">Adult (1–6 yrs)</button>
                <button type="button" class="chip chip-sage ${v.ageGroup === 'senior' ? 'active' : ''}" data-vax-age="senior">Senior (7+ yrs)</button>
              </div>
            </div>
            <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.65rem;">
              ${vaxPlans[v.ageGroup].map((item) => `<div class="vax-row"><span>✓ ${UI.esc(item)}</span></div>`).join('')}
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // =========================================================================
  // 5. MY CATS / ACCOUNT HUB VIEW
  // =========================================================================
  function renderAccount(sub) {
    if (sub && ['cats', 'bookings', 'orders', 'rewards'].includes(sub)) {
      uiState.account.tab = sub;
    }
    const state = STORE.get();
    const tab = uiState.account.tab;
    const tier = state.loyaltyPoints >= 1000 ? 'Royal Lion' : state.loyaltyPoints >= 600 ? 'Siamese' : state.loyaltyPoints >= 250 ? 'Tabby' : 'Kitten';
    const nextGoal = tier === 'Kitten' ? 250 : tier === 'Tabby' ? 600 : tier === 'Siamese' ? 1000 : 1500;
    const tierPct = Math.min(100, Math.round((state.loyaltyPoints / nextGoal) * 100));

    let body = '';
    if (tab === 'cats') {
      body = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:0.6rem;">
          <h3>My Cat Passports (${state.cats.length})</h3>
          <button type="button" class="btn btn-primary btn-sm" id="acc-add-cat">+ Add New Cat</button>
        </div>
        <div class="cats-grid">
          ${state.cats.map((c) => `
            <article class="cat-card ${c.id === state.activeCatId ? 'active' : ''}">
              <div style="display:flex;align-items:center;gap:0.9rem;">
                <span style="font-size:2rem;width:58px;height:58px;border-radius:50%;background:${c.color};display:grid;place-items:center;">${c.emoji}</span>
                <div style="flex:1;">
                  <div style="display:flex;align-items:center;gap:0.5rem;">
                    <h3>${UI.esc(c.name)}</h3>
                    ${c.id === state.activeCatId ? '<span class="badge badge-primary">Active</span>' : ''}
                  </div>
                  <div class="small muted">${UI.esc(c.breed)} · ${c.gender} · ${c.ageYears} yrs · ${c.weightKg} kg</div>
                  <div class="tiny muted">Microchip: ${UI.esc(c.microchip)} · Allergies: ${UI.esc(c.allergies)}</div>
                </div>
              </div>
              <div style="display:grid;gap:0.4rem;">
                <div class="tiny fw-700 muted">VACCINATION & PREVENTIVE RECORDS</div>
                ${c.vaccines.map((vx, i) => `
                  <div class="vax-row">
                    <span><strong>${UI.esc(vx.name)}</strong> <span class="tiny muted">· Due ${UI.fmtDate(vx.due)}</span></span>
                    <div style="display:flex;align-items:center;gap:0.4rem;">
                      <span class="badge ${vx.status === 'Up to Date' ? 'badge-sage' : vx.status === 'Overdue' ? 'badge-danger' : 'badge-gold'}">${UI.esc(vx.status)}</span>
                      ${vx.status !== 'Up to Date' ? `<button type="button" class="btn btn-soft btn-xs" data-book-vax="${c.id}">Book</button>` : ''}
                    </div>
                  </div>
                `).join('')}
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                ${c.id !== state.activeCatId ? `<button type="button" class="btn btn-outline btn-xs" data-set-active-cat="${c.id}">Set Active</button>` : ''}
                <button type="button" class="btn btn-soft btn-xs" data-book-hotel-for="${c.id}">Book Hotel Stay</button>
                ${state.cats.length > 1 ? `<button type="button" class="btn btn-danger-soft btn-xs" data-del-cat="${c.id}" style="margin-left:auto;">Remove</button>` : ''}
              </div>
            </article>
          `).join('')}
        </div>
      `;
    } else if (tab === 'bookings') {
      body = `
        <h3 style="margin-bottom:0.85rem;">Cat Hotel Reservations (${state.hotelBookings.length})</h3>
        <div class="record-list" style="margin-bottom:1.8rem;">
          ${state.hotelBookings.length ? state.hotelBookings.map((b) => `
            <div class="record-card">
              <div>
                <div style="display:flex;gap:0.5rem;align-items:center;margin-bottom:0.25rem;">
                  <span class="badge ${b.status === 'Cancelled' ? 'badge-danger' : 'badge-sage'}">${UI.esc(b.status)}</span>
                  <strong class="small">${UI.esc(b.id)}</strong>
                </div>
                <h4>${UI.esc(b.suiteName)} — ${UI.esc(b.catNames.join(', '))}</h4>
                <div class="small muted">${UI.fmtDate(b.checkIn)} → ${UI.fmtDate(b.checkOut)} (${b.nights} nights) · ${UI.rm(b.total)}</div>
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" data-view-hotel-pass="${b.id}">View Pass</button>
                ${b.status !== 'Cancelled' ? `<button type="button" class="btn btn-danger-soft btn-sm" data-cancel-hotel="${b.id}">Cancel</button>` : ''}
              </div>
            </div>
          `).join('') : `<div class="empty-state"><p class="small muted">No hotel stays booked yet.</p></div>`}
        </div>

        <h3 style="margin-bottom:0.85rem;">Veterinary Appointments (${state.vetAppointments.length})</h3>
        <div class="record-list">
          ${state.vetAppointments.length ? state.vetAppointments.map((a) => `
            <div class="record-card">
              <div>
                <div style="display:flex;gap:0.5rem;align-items:center;margin-bottom:0.25rem;">
                  <span class="badge ${a.status === 'Cancelled' ? 'badge-danger' : 'badge-sage'}">${UI.esc(a.status)}</span>
                  <strong class="small">${UI.esc(a.id)}</strong>
                </div>
                <h4>${UI.esc(a.serviceNames.join(', '))} — ${UI.esc(a.catName)}</h4>
                <div class="small muted">${UI.esc(a.vetName)} · ${UI.fmtDate(a.date)} at ${UI.esc(a.timeSlot)} · ${UI.rm(a.total)}</div>
              </div>
              <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" data-view-vet-pass="${a.id}">View Pass</button>
                ${a.status !== 'Cancelled' ? `<button type="button" class="btn btn-danger-soft btn-sm" data-cancel-vet="${a.id}">Cancel</button>` : ''}
              </div>
            </div>
          `).join('') : `<div class="empty-state"><p class="small muted">No vet appointments scheduled yet.</p></div>`}
        </div>
      `;
    } else if (tab === 'orders') {
      body = `
        <h3 style="margin-bottom:0.85rem;">Auto-Ship Subscriptions (${state.subscriptions.length})</h3>
        <div class="record-list" style="margin-bottom:1.8rem;">
          ${state.subscriptions.length ? state.subscriptions.map((s) => `
            <div class="record-card">
              <div>
                <span class="badge ${s.status === 'Active' ? 'badge-sage' : 'badge-gold'}">${UI.esc(s.status)}</span>
                <h4 style="margin-top:0.25rem;">${UI.esc(s.name)} (×${s.qty})</h4>
                <div class="small muted">${UI.esc(s.variant)} · ${UI.rm(s.price)} each (10% Auto-Ship) · Next ship: ${UI.fmtDate(s.nextShip)}</div>
              </div>
              <div style="display:flex;gap:0.5rem;">
                <button type="button" class="btn btn-outline btn-xs" data-sub-skip="${s.id}">Skip Next</button>
                <button type="button" class="btn btn-soft btn-xs" data-sub-toggle="${s.id}">${s.status === 'Active' ? 'Pause' : 'Resume'}</button>
              </div>
            </div>
          `).join('') : `<div class="empty-state"><p class="small muted">No active Auto-Ship plans yet. Toggle Auto-Ship in your cart to save 10%!</p></div>`}
        </div>

        <h3 style="margin-bottom:0.85rem;">Shop Order History (${state.orders.length})</h3>
        <div class="record-list">
          ${state.orders.map((o) => `
            <div class="record-card" style="align-items:flex-start;">
              <div style="flex:1;">
                <div style="display:flex;gap:0.5rem;align-items:center;margin-bottom:0.25rem;">
                  <span class="badge ${o.status === 'Delivered' ? 'badge-sage' : 'badge-primary'}">${UI.esc(o.status)}</span>
                  <strong class="small">${UI.esc(o.id)}</strong>
                  <span class="tiny muted">${UI.fmtDate(o.date)} · ${UI.esc(o.paymentMethod)}</span>
                </div>
                <div class="small">${o.items.map((i) => `${i.qty}× ${UI.esc(i.name)}`).join(' · ')}</div>
                <div class="order-steps">
                  <span class="order-step done">✓ Placed</span>
                  <span class="order-step ${['Packing', 'Ready Soon', 'Delivered'].includes(o.status) ? 'done' : ''}">Packing</span>
                  <span class="order-step ${o.status === 'Delivered' ? 'done' : ''}">Out for Delivery</span>
                  <span class="order-step ${o.status === 'Delivered' ? 'done' : ''}">Delivered</span>
                </div>
              </div>
              <div style="text-align:right;display:grid;gap:0.45rem;">
                <strong class="price">${rm(o.total)}</strong>
                <button type="button" class="btn btn-soft btn-xs" data-reorder="${o.id}">Reorder All</button>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      body = `
        <div class="loyalty-hero">
          <div>
            <span class="badge" style="background:rgba(255,255,255,0.2);color:#fff;">✨ ${tier} Tier Member</span>
            <h2 style="font-size:2.4rem;margin-top:0.45rem;">${state.loyaltyPoints} Purr Points</h2>
            <p class="small" style="opacity:0.9;">Worth <strong>${UI.rm(Math.floor(state.loyaltyPoints / 20))}</strong> in instant checkout savings (20 pts = RM 1).</p>
          </div>
          <div style="min-width:260px;">
            <div class="tiny" style="margin-bottom:0.35rem;">Progress to next tier (${state.loyaltyPoints} / ${nextGoal} pts)</div>
            <div class="progress-bar" style="background:rgba(255,255,255,0.25);"><div class="progress-fill" style="background:#FFE6B3;width:${tierPct}%;"></div></div>
          </div>
        </div>

        <h3 style="margin-bottom:0.85rem;">Redeem Vouchers</h3>
        <div class="vouchers-grid" style="margin-bottom:1.8rem;">
          ${DATA.vouchersCatalog.map((vc) => `
            <div class="card" style="display:flex;flex-direction:column;gap:0.55rem;">
              <span class="badge badge-gold">${vc.cost} pts</span>
              <h4>${UI.esc(vc.title)}</h4>
              <p class="tiny muted" style="flex:1;">${UI.esc(vc.desc)}</p>
              <button type="button" class="btn btn-primary btn-sm btn-block" data-claim-voucher="${vc.id}" ${state.loyaltyPoints < vc.cost ? 'disabled' : ''}>
                ${state.loyaltyPoints < vc.cost ? `Need ${vc.cost - state.loyaltyPoints} more pts` : 'Claim & Apply'}
              </button>
            </div>
          `).join('')}
        </div>

        <h3 style="margin-bottom:0.75rem;">Points Ledger</h3>
        <div class="card" style="display:grid;gap:0.45rem;">
          ${state.pointsHistory.slice(0, 8).map((pt) => `
            <div class="vax-row">
              <span><strong>${UI.esc(pt.label)}</strong> <span class="tiny muted">· ${UI.fmtDate(pt.date)}</span></span>
              <strong class="${pt.delta >= 0 ? 'text-sage' : 'text-primary'}">${pt.delta >= 0 ? '+' : ''}${pt.delta} pts</strong>
            </div>
          `).join('')}
        </div>
      `;
    }

    return `
      <div class="container section-tight">
        <div class="page-hero">
          <div>
            <span class="eyebrow">My Cats & Sanctuary Account</span>
            <h1>Hello, Aqill Hakim</h1>
            <p>Manage pet passports, vaccine due dates, upcoming cat hotel stays, vet visits, Auto-Ship subscriptions, and Purr Points rewards.</p>
          </div>
          <span class="badge badge-gold" style="padding:0.5rem 1rem;font-size:0.85rem;">✨ ${state.loyaltyPoints} Purr Points</span>
        </div>

        <div class="tabs">
          <button type="button" class="tab-btn ${tab === 'cats' ? 'active' : ''}" data-acc-tab="cats">🐾 My Cats</button>
          <button type="button" class="tab-btn ${tab === 'bookings' ? 'active' : ''}" data-acc-tab="bookings">🏨 Bookings & Vet</button>
          <button type="button" class="tab-btn ${tab === 'orders' ? 'active' : ''}" data-acc-tab="orders">📦 Orders & Auto-Ship</button>
          <button type="button" class="tab-btn ${tab === 'rewards' ? 'active' : ''}" data-acc-tab="rewards">✨ Rewards</button>
        </div>

        ${body}
      </div>
    `;
  }

  function rm(n) { return UI.rm(n); }

  // =========================================================================
  // RENDER + EVENT BINDING
  // =========================================================================
  function renderView() {
    const { page, sub } = getRoute();
    const main = document.getElementById('app-main');
    if (page === 'shop') main.innerHTML = renderShop();
    else if (page === 'hotel') main.innerHTML = renderHotel();
    else if (page === 'vet') main.innerHTML = renderVet();
    else if (page === 'account') main.innerHTML = renderAccount(sub);
    else main.innerHTML = renderHome();

    syncHeader();
    bindViewEvents(page);
  }

  function bindViewEvents(page) {
    // Shared product card actions
    document.querySelectorAll('[data-open-product]').forEach((el) =>
      el.addEventListener('click', () => UI.openProductModal(el.dataset.openProduct))
    );
    document.querySelectorAll('[data-quick-add]').forEach((btn) =>
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const p = DATA.products.find((x) => x.id === btn.dataset.quickAdd);
        STORE.addToCart(p.id, 0, 1, false);
        UI.toast(`Added ${p.name} to basket`);
      })
    );
    document.querySelectorAll('[data-toggle-wish]').forEach((btn) =>
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const added = STORE.toggleWishlist(btn.dataset.toggleWish);
        UI.toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
        renderView();
      })
    );
    document.querySelectorAll('[data-open-kittycam]').forEach((btn) =>
      btn.addEventListener('click', () => UI.openKittyCamModal())
    );
    document.querySelectorAll('[data-pick-hotel-suite]').forEach((btn) =>
      btn.addEventListener('click', () => {
        uiState.hotel.suiteId = btn.dataset.pickHotelSuite;
        location.hash = '#hotel';
      })
    );

    if (page === 'home') {
      const sw = document.getElementById('home-switch-cat');
      if (sw) sw.addEventListener('click', () => UI.openCatSwitcher());
    }

    if (page === 'shop') {
      document.querySelectorAll('[data-shop-cat]').forEach((btn) =>
        btn.addEventListener('click', () => { uiState.shop.category = btn.dataset.shopCat; renderView(); })
      );
      const sr = document.getElementById('shop-search');
      if (sr) sr.addEventListener('input', () => {
        uiState.shop.search = sr.value;
        const pos = sr.selectionStart;
        renderView();
        const next = document.getElementById('shop-search');
        if (next) { next.focus(); next.setSelectionRange(pos, pos); }
      });
      const st = document.getElementById('shop-stage');
      if (st) st.addEventListener('change', () => { uiState.shop.lifeStage = st.value; renderView(); });
      const so = document.getElementById('shop-sort');
      if (so) so.addEventListener('change', () => { uiState.shop.sort = so.value; renderView(); });
      const clr = document.getElementById('shop-clear-filters');
      if (clr) clr.addEventListener('click', () => {
        uiState.shop = { category: 'all', lifeStage: 'All', search: '', sort: 'featured', inStockOnly: false };
        renderView();
      });
    }

    if (page === 'hotel') {
      const h = uiState.hotel;
      document.querySelectorAll('[data-select-suite]').forEach((card) =>
        card.addEventListener('click', () => {
          h.suiteId = card.dataset.selectSuite;
          const suite = DATA.suites.find((s) => s.id === h.suiteId);
          if (h.selectedCatIds.length > suite.maxCats) {
            h.selectedCatIds = h.selectedCatIds.slice(0, suite.maxCats);
          }
          renderView();
        })
      );
      const ci = document.getElementById('hotel-checkin');
      if (ci) ci.addEventListener('change', () => {
        h.checkIn = ci.value;
        if (h.checkOut <= h.checkIn) {
          const d = new Date(h.checkIn + 'T00:00:00'); d.setDate(d.getDate() + 2);
          h.checkOut = d.toISOString().slice(0, 10);
        }
        renderView();
      });
      const co = document.getElementById('hotel-checkout');
      if (co) co.addEventListener('change', () => { h.checkOut = co.value; renderView(); });

      document.getElementById('cal-prev').addEventListener('click', () => {
        h.calMonth--; if (h.calMonth < 0) { h.calMonth = 11; h.calYear--; } renderView();
      });
      document.getElementById('cal-next').addEventListener('click', () => {
        h.calMonth++; if (h.calMonth > 11) { h.calMonth = 0; h.calYear++; } renderView();
      });
      document.querySelectorAll('[data-cal-date]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const picked = btn.dataset.calDate;
          const suite = DATA.suites.find((s) => s.id === h.suiteId);
          if (suite.isDaycare || !h.pickingOut) {
            h.checkIn = picked;
            if (!suite.isDaycare) {
              const d = new Date(picked + 'T00:00:00'); d.setDate(d.getDate() + 2);
              h.checkOut = d.toISOString().slice(0, 10);
              h.pickingOut = true;
            }
          } else {
            if (picked <= h.checkIn) { h.checkIn = picked; }
            else { h.checkOut = picked; h.pickingOut = false; }
          }
          renderView();
        })
      );

      document.getElementById('hotel-add-cat').addEventListener('click', () => UI.openAddCatModal((c) => {
        h.selectedCatIds.push(c.id);
        renderView();
      }));

      document.querySelectorAll('[data-hotel-cat]').forEach((cb) =>
        cb.addEventListener('change', () => {
          const id = cb.dataset.hotelCat;
          const suite = DATA.suites.find((s) => s.id === h.suiteId);
          if (cb.checked) {
            if (h.selectedCatIds.length >= suite.maxCats) {
              UI.toast(`${suite.name} fits up to ${suite.maxCats} cat(s). Choose a larger suite!`);
              renderView(); return;
            }
            h.selectedCatIds.push(id);
          } else {
            if (h.selectedCatIds.length <= 1) { UI.toast('Select at least 1 cat.'); renderView(); return; }
            h.selectedCatIds = h.selectedCatIds.filter((x) => x !== id);
          }
          renderView();
        })
      );
      document.querySelectorAll('[data-hotel-addon]').forEach((cb) =>
        cb.addEventListener('change', () => {
          const id = cb.dataset.hotelAddon;
          if (cb.checked) { if (!h.addOns.includes(id)) h.addOns.push(id); }
          else h.addOns = h.addOns.filter((x) => x !== id);
          renderView();
        })
      );
      const em = document.getElementById('hotel-emergency'); if (em) em.addEventListener('input', () => h.emergencyContact = em.value);
      const tm = document.getElementById('hotel-temperament'); if (tm) tm.addEventListener('change', () => h.temperament = tm.value);
      const nt = document.getElementById('hotel-notes'); if (nt) nt.addEventListener('input', () => h.notes = nt.value);
      const py = document.getElementById('hotel-payment'); if (py) py.addEventListener('change', () => h.paymentOption = py.value);

      document.getElementById('hotel-confirm-btn').addEventListener('click', () => {
        const q = calcHotelQuote();
        const res = STORE.addHotelBooking({
          suiteId: q.suite.id,
          suiteName: q.suite.name,
          checkIn: h.checkIn,
          checkOut: q.suite.isDaycare ? h.checkIn : h.checkOut,
          nights: q.nights,
          catIds: q.cats.map((c) => c.id),
          catNames: q.cats.map((c) => c.name),
          addOns: h.addOns.slice(),
          total: q.total,
          paymentOption: h.paymentOption,
          notes: `[${h.temperament}] ${h.notes} · Emergency: ${h.emergencyContact}`.trim(),
        });
        UI.toast(`Suite reserved! Ref: ${res.booking.id} (+${res.earned} pts)`);
        UI.openPassModal(res.booking, 'hotel');
      });

      document.querySelectorAll('[data-acc-btn]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const body = btn.nextElementSibling;
          const open = !body.hidden;
          body.hidden = open;
          btn.querySelector('span:last-child').textContent = open ? '+' : '−';
        })
      );
    }

    if (page === 'vet') {
      const v = uiState.vet;
      document.querySelectorAll('[data-vet-svc]').forEach((btn) =>
        btn.addEventListener('click', () => {
          const id = btn.dataset.vetSvc;
          if (v.serviceIds.includes(id)) v.serviceIds = v.serviceIds.filter((x) => x !== id);
          else v.serviceIds.push(id);
          renderView();
        })
      );
      document.querySelectorAll('[data-vet-doc]').forEach((btn) =>
        btn.addEventListener('click', () => { v.vetId = btn.dataset.vetDoc; renderView(); })
      );
      document.querySelectorAll('[data-vet-slot]').forEach((btn) =>
        btn.addEventListener('click', () => { v.timeSlot = btn.dataset.vetSlot; renderView(); })
      );
      document.querySelectorAll('[data-vax-age]').forEach((btn) =>
        btn.addEventListener('click', () => { v.ageGroup = btn.dataset.vaxAge; renderView(); })
      );
      document.getElementById('vet-cat').addEventListener('change', (e) => { v.catId = e.target.value; });
      document.getElementById('vet-type').addEventListener('change', (e) => { v.visitType = e.target.value; renderView(); });
      document.getElementById('vet-date').addEventListener('change', (e) => { v.date = e.target.value; renderView(); });
      document.getElementById('vet-urgency').addEventListener('change', (e) => { v.urgency = e.target.value; renderView(); });
      document.getElementById('vet-symptoms').addEventListener('input', (e) => { v.symptoms = e.target.value; });

      document.getElementById('vet-confirm-btn').addEventListener('click', () => {
        const services = DATA.vetServices.filter((s) => v.serviceIds.includes(s.id));
        const vet = DATA.vets.find((d) => d.id === v.vetId) || DATA.vets[0];
        const cat = STORE.get().cats.find((c) => c.id === v.catId) || STORE.getActiveCat();
        const fee = services.reduce((s, x) => s + x.price, 0) + (v.visitType.includes('Home Call') ? 45 : 0);
        const res = STORE.addVetAppointment({
          serviceIds: services.map((s) => s.id),
          serviceNames: services.map((s) => s.name),
          vetId: vet.id,
          vetName: vet.name,
          catId: cat.id,
          catName: cat.name,
          date: v.date,
          timeSlot: v.timeSlot,
          visitType: v.visitType,
          urgency: v.urgency,
          symptoms: v.symptoms || `${v.urgency} visit requested.`,
          total: fee,
        });
        UI.toast(`Vet booked! Ref: ${res.appointment.id} (+${res.earned} pts)`);
        UI.openPassModal(res.appointment, 'vet');
      });
    }

    if (page === 'account') {
      document.querySelectorAll('[data-acc-tab]').forEach((btn) =>
        btn.addEventListener('click', () => {
          uiState.account.tab = btn.dataset.accTab;
          location.hash = `#account/${btn.dataset.accTab}`;
        })
      );
      const addCatBtn = document.getElementById('acc-add-cat');
      if (addCatBtn) addCatBtn.addEventListener('click', () => UI.openAddCatModal(() => renderView()));
      document.querySelectorAll('[data-set-active-cat]').forEach((b) =>
        b.addEventListener('click', () => { STORE.setActiveCat(b.dataset.setActiveCat); UI.toast('Active cat updated!'); })
      );
      document.querySelectorAll('[data-del-cat]').forEach((b) =>
        b.addEventListener('click', () => { STORE.deleteCat(b.dataset.delCat); UI.toast('Profile removed.'); })
      );
      document.querySelectorAll('[data-book-vax]').forEach((b) =>
        b.addEventListener('click', () => {
          uiState.vet.catId = b.dataset.bookVax;
          uiState.vet.serviceIds = ['vet-vax'];
          location.hash = '#vet';
        })
      );
      document.querySelectorAll('[data-book-hotel-for]').forEach((b) =>
        b.addEventListener('click', () => {
          uiState.hotel.selectedCatIds = [b.dataset.bookHotelFor];
          location.hash = '#hotel';
        })
      );
      document.querySelectorAll('[data-view-hotel-pass]').forEach((b) =>
        b.addEventListener('click', () => {
          const rec = STORE.get().hotelBookings.find((x) => x.id === b.dataset.viewHotelPass);
          if (rec) UI.openPassModal(rec, 'hotel');
        })
      );
      document.querySelectorAll('[data-cancel-hotel]').forEach((b) =>
        b.addEventListener('click', () => { STORE.cancelHotelBooking(b.dataset.cancelHotel); UI.toast('Reservation cancelled.'); })
      );
      document.querySelectorAll('[data-view-vet-pass]').forEach((b) =>
        b.addEventListener('click', () => {
          const rec = STORE.get().vetAppointments.find((x) => x.id === b.dataset.viewVetPass);
          if (rec) UI.openPassModal(rec, 'vet');
        })
      );
      document.querySelectorAll('[data-cancel-vet]').forEach((b) =>
        b.addEventListener('click', () => { STORE.cancelVetAppointment(b.dataset.cancelVet); UI.toast('Vet visit cancelled.'); })
      );
      document.querySelectorAll('[data-sub-toggle]').forEach((b) =>
        b.addEventListener('click', () => { STORE.toggleSubscription(b.dataset.subToggle); UI.toast('Subscription updated.'); })
      );
      document.querySelectorAll('[data-sub-skip]').forEach((b) =>
        b.addEventListener('click', () => { STORE.skipSubscription(b.dataset.subSkip); UI.toast('Skipped next shipment (+4 weeks).'); })
      );
      document.querySelectorAll('[data-reorder]').forEach((b) =>
        b.addEventListener('click', () => {
          const ord = STORE.get().orders.find((o) => o.id === b.dataset.reorder);
          if (!ord) return;
          ord.items.forEach((i) => STORE.addToCart(i.productId, 0, i.qty, false));
          UI.toast(`Re-added ${ord.items.length} item(s) to cart!`);
          UI.openCartDrawer();
        })
      );
      document.querySelectorAll('[data-claim-voucher]').forEach((b) =>
        b.addEventListener('click', () => {
          const res = STORE.claimVoucher(b.dataset.claimVoucher);
          UI.toast(res.msg);
        })
      );
    }
  }

  // =========================================================================
  // GLOBAL BOOTSTRAP
  // =========================================================================
  function init() {
    UI.hydrateIcons();
    UI.initConcierge();

    document.getElementById('btn-open-cart').addEventListener('click', UI.openCartDrawer);
    document.getElementById('btn-open-wishlist').addEventListener('click', UI.openWishlistDrawer);
    document.getElementById('btn-open-search').addEventListener('click', UI.openSearchModal);
    document.getElementById('btn-header-cat').addEventListener('click', UI.openCatSwitcher);
    document.getElementById('overlay').addEventListener('click', UI.closeAll);

    const mobBtn = document.getElementById('btn-mobile-menu');
    const mobNav = document.getElementById('mobile-nav');
    mobBtn.addEventListener('click', () => { mobNav.hidden = !mobNav.hidden; });
    mobNav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => { mobNav.hidden = true; }));

    document.querySelectorAll('[data-nav]').forEach((btn) =>
      btn.addEventListener('click', () => { location.hash = '#' + btn.dataset.nav; })
    );

    document.getElementById('newsletter-form').addEventListener('submit', (e) => {
      e.preventDefault();
      document.getElementById('newsletter-email').value = '';
      UI.toast('Subscribed! Welcome to the Purr Letter 🐾');
    });

    document.getElementById('btn-reset-demo').addEventListener('click', () => {
      STORE.resetDemo();
      UI.toast('Demo data reset to defaults.');
      renderView();
    });

    window.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        UI.openSearchModal();
      } else if (e.key === 'Escape') {
        UI.closeAll();
      }
    });

    window.addEventListener('hashchange', () => {
      renderView();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    STORE.subscribe(() => {
      syncHeader();
      // Keep live view fresh when account/hotel/vet/cats mutate outside drawers
      const modalOpen = !document.getElementById('modal-wrap').hidden;
      const drawerOpen = !document.getElementById('drawer').hidden;
      if (!modalOpen && !drawerOpen) {
        renderView();
      }
    });

    renderView();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
