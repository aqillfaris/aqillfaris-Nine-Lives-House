// Aqill Nine Lives House — Shared UI Components, Drawers, Modals & Concierge

window.NLH_UI = (function () {
  const ICONS = {
    search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>`,
    heart: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
    heartFill: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>`,
    bag: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    menu: `<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
    plus: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  };

  function icon(name) {
    return ICONS[name] || '';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function rm(amount) {
    const n = Number(amount || 0);
    return 'RM ' + (n % 1 === 0 ? n.toFixed(0) : n.toFixed(2));
  }

  function fmtDate(iso) {
    if (!iso) return '—';
    const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-MY', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function diffDays(a, b) {
    const da = new Date(a + 'T00:00:00');
    const db = new Date(b + 'T00:00:00');
    return Math.round((db - da) / 86400000);
  }

  function hydrateIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      el.innerHTML = icon(el.dataset.icon);
    });
  }

  // --- Toast ---
  function toast(message) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = message;
    stack.appendChild(t);
    setTimeout(() => {
      t.style.opacity = '0';
      t.style.transform = 'translateY(8px)';
      t.style.transition = 'all 0.2s ease';
      setTimeout(() => t.remove(), 220);
    }, 2600);
  }

  // --- Overlay / Drawer / Modal ---
  function openDrawer(html) {
    closeModal();
    const overlay = document.getElementById('overlay');
    const drawer = document.getElementById('drawer');
    drawer.innerHTML = html;
    overlay.hidden = false;
    drawer.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const drawer = document.getElementById('drawer');
    const overlay = document.getElementById('overlay');
    const modal = document.getElementById('modal-wrap');
    drawer.hidden = true;
    if (modal.hidden) {
      overlay.hidden = true;
      document.body.style.overflow = '';
    }
  }

  function openModal(title, bodyHtml, widthPx) {
    const overlay = document.getElementById('overlay');
    const wrap = document.getElementById('modal-wrap');
    const card = document.getElementById('modal-card');
    card.style.width = widthPx ? `min(${widthPx}px, 100%)` : '';
    card.innerHTML = `
      <div class="modal-head">
        <h3>${esc(title)}</h3>
        <button type="button" class="icon-btn" id="modal-close-btn" aria-label="Close dialog">${icon('close')}</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
    `;
    overlay.hidden = false;
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
  }

  function closeModal() {
    const wrap = document.getElementById('modal-wrap');
    const overlay = document.getElementById('overlay');
    const drawer = document.getElementById('drawer');
    wrap.hidden = true;
    if (drawer.hidden) {
      overlay.hidden = true;
      document.body.style.overflow = '';
    }
  }

  function closeAll() {
    document.getElementById('drawer').hidden = true;
    document.getElementById('modal-wrap').hidden = true;
    document.getElementById('overlay').hidden = true;
    document.body.style.overflow = '';
  }

  // --- Product Card ---
  function renderProductCard(product) {
    const wished = window.NLH_STORE.isWishlisted(product.id);
    const cat = window.NLH_DATA.categories.find((c) => c.id === product.category);
    return `
      <article class="product-card">
        <div class="product-img-wrap" data-open-product="${product.id}">
          <img src="${esc(product.image)}" alt="${esc(product.name)}" loading="lazy" />
          ${product.badge ? `<span class="badge badge-dark product-badge-pos">${esc(product.badge)}</span>` : ''}
          <button type="button" class="wish-btn ${wished ? 'active' : ''}" data-toggle-wish="${product.id}" aria-label="${wished ? 'Remove from wishlist' : 'Save to wishlist'}">
            ${wished ? icon('heartFill') : icon('heart')}
          </button>
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span>${esc(cat ? cat.label : product.category)}</span>
            <span class="fw-600">★ ${product.rating.toFixed(1)} (${product.reviews})</span>
          </div>
          <h3 class="product-title" data-open-product="${product.id}">${esc(product.name)}</h3>
          <p class="product-desc">${esc(product.shortDesc)}</p>
          <div class="product-price-row">
            <div>
              <span class="price">${rm(product.price)}</span>
              ${product.originalPrice ? `<span class="price-old">${rm(product.originalPrice)}</span>` : ''}
            </div>
            <button type="button" class="btn btn-soft btn-xs" data-quick-add="${product.id}">+ Add</button>
          </div>
        </div>
      </article>
    `;
  }

  // --- Product Detail Modal ---
  function openProductModal(productId) {
    const p = window.NLH_DATA.products.find((x) => x.id === productId);
    if (!p) return;
    let selectedVariant = 0;
    let qty = 1;
    let autoShip = false;

    const render = () => {
      const v = p.variants[selectedVariant];
      const unitPrice = autoShip ? +(v.price * 0.9).toFixed(2) : v.price;
      const wished = window.NLH_STORE.isWishlisted(p.id);
      openModal(
        p.name,
        `
        <div class="product-modal-grid">
          <div>
            <img src="${esc(p.image)}" alt="${esc(p.name)}" />
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap;margin-top:0.8rem;">
              <span class="badge badge-sage">${esc(p.lifeStage)}</span>
              <span class="badge">${esc(p.sku)}</span>
              <span class="badge ${p.stock < 10 ? 'badge-danger' : 'badge-gold'}">${p.stock < 10 ? `Only ${p.stock} left` : `${p.stock} in stock`}</span>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.85rem;">
            <div class="small muted">★ <strong style="color:var(--text);">${p.rating.toFixed(1)}</strong> · ${p.reviews} cat parent reviews</div>
            <div>
              <span style="font-size:1.75rem;font-weight:800;">${rm(unitPrice)}</span>
              ${autoShip ? `<span class="price-old">${rm(v.price)}</span> <span class="badge badge-sage">Auto-Ship 10% Off</span>` : (p.originalPrice && selectedVariant === 0 ? `<span class="price-old">${rm(p.originalPrice)}</span>` : '')}
            </div>
            <p class="small muted">${esc(p.description)}</p>
            <div>
              <div class="small fw-700" style="margin-bottom:0.4rem;">Choose option</div>
              <div class="chips-scroll">
                ${p.variants.map((vr, idx) => `
                  <button type="button" class="chip ${idx === selectedVariant ? 'active' : ''}" data-pm-var="${idx}">${esc(vr.label)} · ${rm(vr.price)}</button>
                `).join('')}
              </div>
            </div>
            ${p.autoShipEligible ? `
              <label class="addon-card ${autoShip ? 'active' : ''}" style="padding:0.65rem 0.85rem;">
                <input type="checkbox" id="pm-autoship" ${autoShip ? 'checked' : ''} />
                <div>
                  <strong class="small">Subscribe & Save 10%</strong>
                  <div class="tiny muted">Auto-delivers every 4 weeks. Pause or skip anytime.</div>
                </div>
              </label>
            ` : ''}
            <div style="display:flex;gap:0.6rem;align-items:center;flex-wrap:wrap;">
              <div class="qty-stepper">
                <button type="button" id="pm-dec">−</button>
                <span>${qty}</span>
                <button type="button" id="pm-inc">+</button>
              </div>
              <button type="button" class="btn btn-primary" style="flex:1;" id="pm-add">Add to Cart · ${rm(unitPrice * qty)}</button>
              <button type="button" class="icon-btn" id="pm-wish" aria-label="Save to wishlist">${wished ? icon('heartFill') : icon('heart')}</button>
            </div>
            <div class="card-soft" style="padding:0.85rem 1rem;">
              <div class="small fw-700" style="margin-bottom:0.35rem;">Highlights</div>
              <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.3rem;" class="tiny muted">
                ${p.specs.map((s) => `<div>✓ ${esc(s)}</div>`).join('')}
              </div>
            </div>
          </div>
        </div>
        `,
        800
      );

      document.querySelectorAll('[data-pm-var]').forEach((btn) =>
        btn.addEventListener('click', () => { selectedVariant = Number(btn.dataset.pmVar); render(); })
      );
      const autoEl = document.getElementById('pm-autoship');
      if (autoEl) autoEl.addEventListener('change', () => { autoShip = autoEl.checked; render(); });
      document.getElementById('pm-dec').addEventListener('click', () => { qty = Math.max(1, qty - 1); render(); });
      document.getElementById('pm-inc').addEventListener('click', () => { qty = Math.min(p.stock, qty + 1); render(); });
      document.getElementById('pm-add').addEventListener('click', () => {
        window.NLH_STORE.addToCart(p.id, selectedVariant, qty, autoShip);
        closeModal();
        toast(`Added ${qty}× ${p.name} to cart`);
        openCartDrawer();
      });
      document.getElementById('pm-wish').addEventListener('click', () => {
        const added = window.NLH_STORE.toggleWishlist(p.id);
        toast(added ? 'Saved to wishlist' : 'Removed from wishlist');
        render();
      });
    };
    render();
  }

  // --- Cart Slide-Over Drawer ---
  function openCartDrawer() {
    const state = window.NLH_STORE.get();
    const totals = window.NLH_STORE.getCartTotals();
    const threshold = window.NLH_DATA.brand.freeDeliveryThreshold;
    const pct = Math.min(100, Math.round((totals.subtotal / threshold) * 100));
    const remaining = Math.max(0, threshold - totals.subtotal);

    openDrawer(`
      <div class="drawer-header">
        <div>
          <h3>Your Basket (${window.NLH_STORE.getCartCount()})</h3>
          <span class="tiny muted">${totals.deliveryFree && totals.lines.length ? 'Unlocked free local delivery!' : totals.lines.length ? `Add ${rm(remaining)} more for free delivery` : 'Curated essentials for happy purrs'}</span>
        </div>
        <button type="button" class="icon-btn" id="drawer-close">${icon('close')}</button>
      </div>
      <div class="drawer-body">
        ${totals.lines.length ? `
          <div>
            <div class="progress-bar"><div class="progress-fill ${totals.deliveryFree ? 'progress-fill-sage' : ''}" style="width:${pct}%"></div></div>
          </div>
          ${totals.lines.map((line, idx) => `
            <div class="cart-line">
              <img src="${esc(line.product.image)}" alt="${esc(line.product.name)}" />
              <div style="display:flex;flex-direction:column;gap:0.3rem;">
                <div style="display:flex;justify-content:space-between;gap:0.5rem;">
                  <strong class="small" style="line-height:1.25;">${esc(line.product.name)}</strong>
                  <button type="button" class="tiny muted" data-cart-rem="${idx}" title="Remove">✕</button>
                </div>
                <span class="tiny muted">${esc(line.variant.label)}</span>
                ${line.product.autoShipEligible ? `
                  <label class="tiny" style="display:inline-flex;align-items:center;gap:0.35rem;cursor:pointer;color:var(--sage);font-weight:600;">
                    <input type="checkbox" data-cart-auto="${idx}" ${line.autoShip ? 'checked' : ''} style="accent-color:var(--sage);" />
                    Auto-Ship (Save 10%)
                  </label>
                ` : ''}
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.2rem;">
                  <div class="qty-stepper">
                    <button type="button" data-cart-dec="${idx}">−</button>
                    <span>${line.qty}</span>
                    <button type="button" data-cart-inc="${idx}">+</button>
                  </div>
                  <strong class="small">${rm(line.lineTotal)}</strong>
                </div>
              </div>
            </div>
          `).join('')}

          <div class="card-soft" style="padding:0.85rem;">
            <div class="tiny fw-700" style="margin-bottom:0.4rem;">Promo Code</div>
            <div style="display:flex;gap:0.45rem;">
              <input type="text" class="input" id="cart-promo-input" placeholder="Try NINELIVES10" value="${esc(state.appliedPromo || '')}" style="flex:1;padding:0.46rem 0.7rem;" />
              <button type="button" class="btn btn-dark btn-sm" id="cart-promo-apply">Apply</button>
            </div>
            ${totals.promo ? `<div class="tiny text-sage fw-600" style="margin-top:0.35rem;">✓ ${esc(totals.promo.code)} applied (−${rm(totals.promoDiscount)})</div>` : `<div class="tiny muted" style="margin-top:0.35rem;">Available: NINELIVES10 · WELCOME20</div>`}
          </div>

          ${state.loyaltyPoints >= 20 ? `
            <label class="addon-card ${state.usePoints ? 'active' : ''}" style="padding:0.75rem 0.85rem;">
              <input type="checkbox" id="cart-use-points" ${state.usePoints ? 'checked' : ''} />
              <div>
                <strong class="small">Redeem Purr Points (${state.loyaltyPoints} pts)</strong>
                <div class="tiny muted">Save up to ${rm(totals.maxPointsValue)} on this order</div>
              </div>
            </label>
          ` : ''}
        ` : `
          <div class="empty-state" style="margin:auto 0;">
            <div class="empty-state-icon">🧺</div>
            <h4>Your basket is empty</h4>
            <p class="small muted" style="margin:0.4rem 0 1rem;">Explore grain-free nutrition, tofu litter, rattan beds, and vet-picked treats.</p>
            <button type="button" class="btn btn-primary btn-sm" id="cart-browse-shop">Browse Cat Shop</button>
          </div>
        `}
      </div>
      ${totals.lines.length ? `
        <div class="drawer-footer">
          <div class="summary-row small"><span>Subtotal</span><strong>${rm(totals.subtotal)}</strong></div>
          ${totals.promoDiscount > 0 ? `<div class="summary-row small text-sage"><span>Promo Discount</span><strong>−${rm(totals.promoDiscount)}</strong></div>` : ''}
          ${totals.pointsDiscount > 0 ? `<div class="summary-row small text-sage"><span>Purr Points</span><strong>−${rm(totals.pointsDiscount)}</strong></div>` : ''}
          <div class="summary-row small"><span>Delivery</span><strong>${totals.deliveryFree ? 'FREE' : rm(totals.deliveryFee)}</strong></div>
          <div class="summary-row summary-total" style="font-size:1.08rem;"><span>Total</span><span>${rm(totals.total)}</span></div>
          <button type="button" class="btn btn-primary btn-block" id="cart-checkout-btn">Proceed to Checkout</button>
        </div>
      ` : ''}
    `);

    document.getElementById('drawer-close').addEventListener('click', closeDrawer);
    const browseBtn = document.getElementById('cart-browse-shop');
    if (browseBtn) browseBtn.addEventListener('click', () => { closeDrawer(); location.hash = '#shop'; });

    document.querySelectorAll('[data-cart-dec]').forEach((b) =>
      b.addEventListener('click', () => { window.NLH_STORE.updateCartQty(+b.dataset.cartDec, -1); openCartDrawer(); })
    );
    document.querySelectorAll('[data-cart-inc]').forEach((b) =>
      b.addEventListener('click', () => { window.NLH_STORE.updateCartQty(+b.dataset.cartInc, 1); openCartDrawer(); })
    );
    document.querySelectorAll('[data-cart-rem]').forEach((b) =>
      b.addEventListener('click', () => { window.NLH_STORE.removeCartItem(+b.dataset.cartRem); openCartDrawer(); })
    );
    document.querySelectorAll('[data-cart-auto]').forEach((c) =>
      c.addEventListener('change', () => { window.NLH_STORE.toggleCartAutoShip(+c.dataset.cartAuto); openCartDrawer(); })
    );
    const promoBtn = document.getElementById('cart-promo-apply');
    if (promoBtn) {
      promoBtn.addEventListener('click', () => {
        const res = window.NLH_STORE.applyPromo(document.getElementById('cart-promo-input').value);
        toast(res.msg);
        openCartDrawer();
      });
    }
    const ptsEl = document.getElementById('cart-use-points');
    if (ptsEl) {
      ptsEl.addEventListener('change', () => { window.NLH_STORE.setUsePoints(ptsEl.checked); openCartDrawer(); });
    }
    const coBtn = document.getElementById('cart-checkout-btn');
    if (coBtn) coBtn.addEventListener('click', () => { closeDrawer(); openCheckoutModal(); });
  }

  // --- Checkout Modal ---
  function openCheckoutModal() {
    const totals = window.NLH_STORE.getCartTotals();
    if (!totals.lines.length) return;
    let fulfillment = 'Standard Delivery';

    const render = () => {
      const fee = fulfillment === 'Self-Pickup' ? 0 : totals.deliveryFee;
      const grand = totals.total - totals.deliveryFee + fee;
      openModal(
        'Checkout — Aqill Nine Lives House',
        `
        <form id="checkout-form" style="display:grid;gap:1rem;">
          <div>
            <div class="small fw-700" style="margin-bottom:0.45rem;">Fulfillment Method</div>
            <div class="chips-scroll">
              <button type="button" class="chip ${fulfillment === 'Standard Delivery' ? 'active' : ''}" data-co-fulfill="Standard Delivery">🚚 Delivery (${totals.deliveryFree ? 'Free' : rm(totals.deliveryFee)})</button>
              <button type="button" class="chip ${fulfillment === 'Self-Pickup' ? 'active' : ''}" data-co-fulfill="Self-Pickup">🏠 Self-Pickup at Store (Free)</button>
            </div>
          </div>
          <div class="form-grid">
            <div class="field">
              <label>Full Name</label>
              <input class="input" name="name" required value="Aqill Hakim" />
            </div>
            <div class="field">
              <label>Phone / WhatsApp</label>
              <input class="input" name="phone" required value="+60 12-345 6789" />
            </div>
            <div class="field full">
              <label>${fulfillment === 'Self-Pickup' ? 'Preferred Pickup Slot' : 'Delivery Address'}</label>
              <input class="input" name="address" required value="${fulfillment === 'Self-Pickup' ? 'Today, 4:00 PM – 6:00 PM (Sri Hartamas)' : '24, Jalan Desa Kiara, Mont Kiara, 50480 Kuala Lumpur'}" />
            </div>
            <div class="field full">
              <label>Payment Method (Demo)</label>
              <select class="select" name="payment">
                <option>FPX Online Banking</option>
                <option>Touch 'n Go eWallet</option>
                <option>Credit / Debit Card (Visa/Mastercard)</option>
                <option>Cash on Delivery / At Pickup</option>
              </select>
            </div>
          </div>
          <div class="card-soft">
            <div class="summary-row small"><span>Items (${totals.lines.reduce((s, l) => s + l.qty, 0)})</span><strong>${rm(totals.subtotal)}</strong></div>
            ${totals.promoDiscount > 0 ? `<div class="summary-row small text-sage"><span>Promo (${esc(totals.promo.code)})</span><strong>−${rm(totals.promoDiscount)}</strong></div>` : ''}
            ${totals.pointsDiscount > 0 ? `<div class="summary-row small text-sage"><span>Purr Points Redeemed</span><strong>−${rm(totals.pointsDiscount)}</strong></div>` : ''}
            <div class="summary-row small"><span>${fulfillment}</span><strong>${fee === 0 ? 'FREE' : rm(fee)}</strong></div>
            <div class="summary-row summary-total"><span>Total Due</span><span>${rm(grand)}</span></div>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Place Order · ${rm(grand)}</button>
        </form>
        `,
        620
      );

      document.querySelectorAll('[data-co-fulfill]').forEach((b) =>
        b.addEventListener('click', () => { fulfillment = b.dataset.coFulfill; render(); })
      );
      document.getElementById('checkout-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = window.NLH_STORE.placeOrder({
          fulfillment,
          paymentMethod: fd.get('payment'),
          customerName: fd.get('name'),
          phone: fd.get('phone'),
          address: fd.get('address'),
          scheduleNote: fulfillment === 'Self-Pickup' ? fd.get('address') : 'Next-day dispatch',
        });
        if (!res) return;
        openModal(
          'Order Confirmed!',
          `
          <div style="text-align:center;display:grid;gap:0.85rem;justify-items:center;">
            <div style="width:62px;height:62px;border-radius:50%;background:var(--sage-soft);color:var(--sage);display:grid;place-items:center;font-size:1.9rem;">✓</div>
            <h3>Thank you for supporting Aqill Nine Lives House!</h3>
            <p class="small muted">Order <strong>${esc(res.order.id)}</strong> has been placed and you earned <strong>+${res.earned} Purr Points</strong>.</p>
            <div class="pass-card" style="width:100%;text-align:left;">
              <div class="summary-row small"><span>Order ID</span><strong>${esc(res.order.id)}</strong></div>
              <div class="summary-row small"><span>Fulfillment</span><strong>${esc(res.order.fulfillment)}</strong></div>
              <div class="summary-row small"><span>Payment</span><strong>${esc(res.order.paymentMethod)}</strong></div>
              <div class="summary-row summary-total" style="font-size:1rem;"><span>Total Paid (Demo)</span><span>${rm(res.order.total)}</span></div>
            </div>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="co-view-orders">View Order History</button>
              <button type="button" class="btn btn-outline btn-sm" id="co-done">Continue Exploring</button>
            </div>
          </div>
          `,
          520
        );
        document.getElementById('co-view-orders').addEventListener('click', () => { closeModal(); location.hash = '#account/orders'; });
        document.getElementById('co-done').addEventListener('click', () => closeModal());
      });
    };
    render();
  }

  // --- Wishlist Drawer ---
  function openWishlistDrawer() {
    const ids = window.NLH_STORE.get().wishlist;
    const products = ids.map((id) => window.NLH_DATA.products.find((p) => p.id === id)).filter(Boolean);
    openDrawer(`
      <div class="drawer-header">
        <div>
          <h3>Saved Items (${products.length})</h3>
          <span class="tiny muted">Your cat's wishlist favorites</span>
        </div>
        <button type="button" class="icon-btn" id="drawer-close">${icon('close')}</button>
      </div>
      <div class="drawer-body">
        ${products.length ? products.map((p) => `
          <div class="cart-line">
            <img src="${esc(p.image)}" alt="${esc(p.name)}" />
            <div style="display:flex;flex-direction:column;gap:0.35rem;">
              <strong class="small">${esc(p.name)}</strong>
              <span class="small fw-700">${rm(p.price)}</span>
              <div style="display:flex;gap:0.45rem;margin-top:0.2rem;">
                <button type="button" class="btn btn-primary btn-xs" data-wl-move="${p.id}">Move to Cart</button>
                <button type="button" class="btn btn-outline btn-xs" data-wl-rem="${p.id}">Remove</button>
              </div>
            </div>
          </div>
        `).join('') : `
          <div class="empty-state" style="margin:auto 0;">
            <div class="empty-state-icon">🤍</div>
            <h4>No saved items yet</h4>
            <p class="small muted">Tap the heart icon on any product to bookmark it for later.</p>
          </div>
        `}
      </div>
    `);
    document.getElementById('drawer-close').addEventListener('click', closeDrawer);
    document.querySelectorAll('[data-wl-move]').forEach((b) =>
      b.addEventListener('click', () => {
        window.NLH_STORE.addToCart(b.dataset.wlMove, 0, 1, false);
        toast('Moved to cart!');
        openCartDrawer();
      })
    );
    document.querySelectorAll('[data-wl-rem]').forEach((b) =>
      b.addEventListener('click', () => {
        window.NLH_STORE.toggleWishlist(b.dataset.wlRem);
        openWishlistDrawer();
      })
    );
  }

  // --- Global Search Modal ---
  function openSearchModal() {
    openModal(
      'Search Shop, Hotel & Vet',
      `
      <div style="display:grid;gap:1rem;">
        <input type="search" class="input" id="global-search-input" placeholder="Search salmon kibble, penthouse suite, vaccination, grooming..." autofocus />
        <div id="global-search-results" style="display:grid;gap:0.55rem;max-height:360px;overflow-y:auto;"></div>
      </div>
      `,
      640
    );
    const input = document.getElementById('global-search-input');
    const out = document.getElementById('global-search-results');

    const doSearch = (q) => {
      const term = (q || '').trim().toLowerCase();
      const prods = window.NLH_DATA.products.filter((p) => !term || p.name.toLowerCase().includes(term) || p.category.includes(term) || p.shortDesc.toLowerCase().includes(term)).slice(0, 5);
      const suites = window.NLH_DATA.suites.filter((s) => !term || s.name.toLowerCase().includes(term) || s.tagline.toLowerCase().includes(term)).slice(0, 3);
      const vets = window.NLH_DATA.vetServices.filter((v) => !term || v.name.toLowerCase().includes(term) || v.category.toLowerCase().includes(term)).slice(0, 3);

      out.innerHTML = `
        ${prods.map((p) => `
          <button type="button" class="vax-row" style="width:100%;text-align:left;cursor:pointer;" data-sr-prod="${p.id}">
            <span><strong>${esc(p.name)}</strong> <span class="tiny muted">· Shop</span></span>
            <strong>${rm(p.price)}</strong>
          </button>
        `).join('')}
        ${suites.map((s) => `
          <button type="button" class="vax-row" style="width:100%;text-align:left;cursor:pointer;" data-sr-nav="hotel">
            <span><strong>${esc(s.name)}</strong> <span class="tiny muted">· Cat Hotel</span></span>
            <strong>${rm(s.pricePerNight)}/night</strong>
          </button>
        `).join('')}
        ${vets.map((v) => `
          <button type="button" class="vax-row" style="width:100%;text-align:left;cursor:pointer;" data-sr-nav="vet">
            <span><strong>${esc(v.name)}</strong> <span class="tiny muted">· Vet Clinic</span></span>
            <strong>${rm(v.price)}</strong>
          </button>
        `).join('')}
        ${!prods.length && !suites.length && !vets.length ? `<p class="small muted" style="text-align:center;padding:1.2rem;">No matches found for "${esc(term)}".</p>` : ''}
      `;
      out.querySelectorAll('[data-sr-prod]').forEach((b) => b.addEventListener('click', () => { closeModal(); openProductModal(b.dataset.srProd); }));
      out.querySelectorAll('[data-sr-nav]').forEach((b) => b.addEventListener('click', () => { closeModal(); location.hash = '#' + b.dataset.srNav; }));
    };

    input.addEventListener('input', () => doSearch(input.value));
    doSearch('');
    setTimeout(() => input.focus(), 40);
  }

  // --- Live Kitty Cam Preview Modal ---
  function openKittyCamModal() {
    const activeCat = window.NLH_STORE.getActiveCat();
    const catName = activeCat ? activeCat.name : 'Mochi';
    openModal(
      `Live Kitty Cam — Royal Penthouse #2`,
      `
      <div style="display:grid;gap:1rem;">
        <div style="position:relative;border-radius:16px;overflow:hidden;border:1px solid var(--border);">
          <img src="assets/suite-penthouse.svg" alt="Live penthouse suite preview" style="width:100%;" />
          <div style="position:absolute;top:12px;left:12px;background:rgba(35,31,29,0.8);color:#fff;padding:0.28rem 0.72rem;border-radius:999px;font-size:0.75rem;font-weight:700;display:flex;align-items:center;gap:0.4rem;">
            <span class="pulse-dot" style="background:#E85A4F;box-shadow:0 0 0 3px rgba(232,90,79,0.3);"></span> LIVE DEMO FEED · 24.5°C · Calming Music ON
          </div>
        </div>
        <div class="card-soft">
          <div class="small fw-700" style="margin-bottom:0.55rem;">Today's Suite Report Card · ${esc(catName)}</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.5rem;text-align:center;">
            <div style="background:#fff;border-radius:10px;padding:0.6rem;border:1px solid var(--border);">
              <div class="tiny muted">Breakfast</div><strong class="small text-sage">100% Eaten</strong>
            </div>
            <div style="background:#fff;border-radius:10px;padding:0.6rem;border:1px solid var(--border);">
              <div class="tiny muted">Mood</div><strong class="small">Purring 💛</strong>
            </div>
            <div style="background:#fff;border-radius:10px;padding:0.6rem;border:1px solid var(--border);">
              <div class="tiny muted">Litter Box</div><strong class="small text-sage">Normal</strong>
            </div>
            <div style="background:#fff;border-radius:10px;padding:0.6rem;border:1px solid var(--border);">
              <div class="tiny muted">Play Time</div><strong class="small">30 mins</strong>
            </div>
          </div>
          <p class="tiny muted" style="margin-top:0.65rem;">"Enjoyed feather wand chase and a long sunlit nap on the top oak perch!" — Caretaker Lina</p>
        </div>
        <button type="button" class="btn btn-primary btn-block" id="cam-book-btn">Book a Suite With Live Kitty Cam</button>
      </div>
      `,
      680
    );
    document.getElementById('cam-book-btn').addEventListener('click', () => { closeModal(); location.hash = '#hotel'; });
  }

  // --- Digital Boarding Pass Modal ---
  function openPassModal(record, type) {
    const isHotel = type === 'hotel';
    openModal(
      isHotel ? `Digital Boarding Pass — ${record.id}` : `Vet Appointment Pass — ${record.id}`,
      `
      <div class="pass-card">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span class="badge ${record.status === 'Cancelled' ? 'badge-danger' : 'badge-sage'}">${esc(record.status)}</span>
            <h3 style="margin-top:0.4rem;">${esc(isHotel ? record.suiteName : record.serviceNames.join(', '))}</h3>
          </div>
          <strong style="font-family:var(--font-display);font-size:1.25rem;color:var(--primary);">${esc(record.id)}</strong>
        </div>
        <hr style="border:none;border-top:1px dashed var(--border-strong);width:100%;margin:0.2rem 0;" />
        <div class="form-grid small">
          <div><span class="muted">Guest Cat(s)</span><br/><strong>${esc(isHotel ? record.catNames.join(', ') : record.catName)}</strong></div>
          <div><span class="muted">${isHotel ? 'Check-In' : 'Date & Time'}</span><br/><strong>${isHotel ? fmtDate(record.checkIn) : `${fmtDate(record.date)} · ${esc(record.timeSlot)}`}</strong></div>
          <div><span class="muted">${isHotel ? 'Check-Out' : 'Veterinarian'}</span><br/><strong>${isHotel ? `${fmtDate(record.checkOut)} (${record.nights} nights)` : esc(record.vetName)}</strong></div>
          <div><span class="muted">Estimated Total</span><br/><strong>${rm(record.total)}</strong></div>
        </div>
        ${record.notes || record.symptoms ? `<div class="tiny muted" style="background:#fff;padding:0.65rem;border-radius:8px;border:1px solid var(--border);"><strong>Notes:</strong> ${esc(record.notes || record.symptoms)}</div>` : ''}
        <div class="tiny muted">📍 Aqill Nine Lives House · No. 18, Jalan Sri Hartamas 8, Kuala Lumpur</div>
      </div>
      `,
      560
    );
  }

  // --- Add Cat Profile Modal ---
  function openAddCatModal(onCreated) {
    openModal(
      'Add a Cat to Your Family',
      `
      <form id="add-cat-form" style="display:grid;gap:0.9rem;">
        <div class="form-grid">
          <div class="field"><label>Cat Name *</label><input class="input" name="name" required placeholder="e.g. Matcha" /></div>
          <div class="field"><label>Breed</label><input class="input" name="breed" placeholder="e.g. Ragdoll, Local Tabby" value="Domestic Shorthair" /></div>
          <div class="field"><label>Gender</label>
            <select class="select" name="gender"><option>Female</option><option>Male</option></select>
          </div>
          <div class="field"><label>Age (Years)</label><input class="input" type="number" name="ageYears" min="0" max="25" value="2" /></div>
          <div class="field"><label>Weight (kg)</label><input class="input" type="number" step="0.1" name="weightKg" min="0.4" max="16" value="4.0" /></div>
          <div class="field"><label>Avatar Style</label>
            <select class="select" name="emoji">
              <option value="🐱">🐱 Cream Kitty</option>
              <option value="🐈">🐈 Ginger Tabby</option>
              <option value="🐈‍⬛">🐈‍⬛ Void Panther</option>
              <option value="😺">😺 Smiling Tuxedo</option>
            </select>
          </div>
          <div class="field full"><label>Temperament</label><input class="input" name="temperament" value="Gentle & Curious" /></div>
          <div class="field full"><label>Allergies / Diet Notes</label><input class="input" name="allergies" placeholder="e.g. Grain-free only, sensitive stomach" value="None known" /></div>
        </div>
        <label class="addon-card active" style="padding:0.65rem 0.85rem;">
          <input type="checkbox" name="vaxReady" checked />
          <span class="small"><strong>Vaccinations are currently up to date</strong> (FVRCP & Rabies)</span>
        </label>
        <button type="submit" class="btn btn-primary btn-block">Save Cat Profile</button>
      </form>
      `,
      560
    );
    document.getElementById('add-cat-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const colors = ['#E7DDD0', '#F2DCC6', '#DFEBE6', '#F4E6C8'];
      const cat = window.NLH_STORE.addCat({
        name: fd.get('name').trim(),
        breed: fd.get('breed').trim() || 'Domestic Shorthair',
        gender: fd.get('gender'),
        ageYears: Number(fd.get('ageYears') || 1),
        ageMonths: 0,
        weightKg: Number(fd.get('weightKg') || 4),
        neutered: true,
        emoji: fd.get('emoji'),
        color: colors[Math.floor(Math.random() * colors.length)],
        temperament: fd.get('temperament').trim() || 'Sweet',
        allergies: fd.get('allergies').trim() || 'None known',
        vaxReady: fd.get('vaxReady') === 'on',
      });
      closeModal();
      toast(`Welcome to the family, ${cat.name}!`);
      if (onCreated) onCreated(cat);
    });
  }

  // --- Cat Switcher Modal ---
  function openCatSwitcher() {
    const state = window.NLH_STORE.get();
    openModal(
      'Switch Active Cat Profile',
      `
      <div style="display:grid;gap:0.65rem;">
        ${state.cats.map((c) => `
          <button type="button" class="addon-card ${c.id === state.activeCatId ? 'active' : ''}" data-pick-cat="${c.id}" style="width:100%;text-align:left;align-items:center;">
            <span style="font-size:1.75rem;width:44px;height:44px;border-radius:50%;background:${c.color};display:grid;place-items:center;">${c.emoji}</span>
            <div style="flex:1;">
              <strong>${esc(c.name)}</strong> <span class="tiny muted">· ${esc(c.breed)}</span>
              <div class="tiny muted">${c.ageYears} yrs · ${c.weightKg} kg · ${esc(c.temperament)}</div>
            </div>
            ${c.id === state.activeCatId ? '<span class="badge badge-primary">Active</span>' : ''}
          </button>
        `).join('')}
        <button type="button" class="btn btn-outline btn-block" id="sw-add-cat">+ Add Another Cat</button>
      </div>
      `,
      460
    );
    document.querySelectorAll('[data-pick-cat]').forEach((b) =>
      b.addEventListener('click', () => {
        window.NLH_STORE.setActiveCat(b.dataset.pickCat);
        closeModal();
        const cat = window.NLH_STORE.getActiveCat();
        toast(`Now browsing for ${cat.name}`);
      })
    );
    document.getElementById('sw-add-cat').addEventListener('click', () => openAddCatModal());
  }

  // --- Concierge Smart Assistant ---
  function initConcierge() {
    const fab = document.getElementById('concierge-fab');
    const panel = document.getElementById('concierge-panel');
    const closeBtn = document.getElementById('concierge-close');
    const msgs = document.getElementById('concierge-messages');
    const form = document.getElementById('concierge-form');
    const input = document.getElementById('concierge-text');

    const appendMsg = (text, who) => {
      const div = document.createElement('div');
      div.className = `msg msg-${who}`;
      div.textContent = text;
      msgs.appendChild(div);
      msgs.scrollTop = msgs.scrollHeight;
    };

    const reply = (q) => {
      const t = q.toLowerCase();
      if (t.includes('vaccin') || t.includes('board') || t.includes('hotel')) {
        return 'For Cat Hotel stays, we require up-to-date FVRCP vaccination (14+ days prior) plus recent flea/deworm care. Suites start from RM 48/night (Cozy Den) up to RM 120/night (Royal Penthouse with Live Kitty Cam)!';
      }
      if (t.includes('promo') || t.includes('code') || t.includes('discount')) {
        return 'Try NINELIVES10 (10% off any order), WELCOME20 (RM 20 off RM 100+), or PURR15 (15% off RM 150+). Multi-cat stays also get 15% off the 2nd+ cat, and 7+ nights get 10% off!';
      }
      if (t.includes('eat') || t.includes('urgent') || t.includes('emerg') || t.includes('breath') || t.includes('pee')) {
        return '⚠️ Open-mouth breathing, straining with no urine, or lily/toxin ingestion are emergencies — please call our 24/7 Vet Hotline immediately at +60 12-999 0911. Not eating for 24+ hours warrants a same-day checkup in our Vet Clinic tab.';
      }
      if (t.includes('hour') || t.includes('open') || t.includes('locat') || t.includes('where')) {
        return 'We are at No. 18, Jalan Sri Hartamas 8, Kuala Lumpur. Open daily 9:00 AM – 8:00 PM, with 24/7 emergency vet triage on call.';
      }
      if (t.includes('groom') || t.includes('bath')) {
        return 'We offer organic oat Spa Bath & Blow-Dry grooming (RM 55 as a hotel add-on) and Vet-Supervised Medicated Baths + Nail Trims (RM 50 in our Vet Clinic)!';
      }
      if (t.includes('food') || t.includes('litter')) {
        return 'Top picks: Wild Salmon Grain-Free Kibble (RM 89), Creamy Lickable Puree Sticks (RM 29), and CloudPure Tofu Clumping Litter (RM 38). Enable Auto-Ship in your cart to save 10%!';
      }
      return 'Happy to help! You can ask about cat hotel boarding requirements, promo codes, grooming prices, store hours, food recommendations, or urgent vet symptoms.';
    };

    appendMsg('Hi! Welcome to Aqill Nine Lives House 🐾 How can I help you and your cat today?', 'bot');

    fab.addEventListener('click', () => { panel.hidden = !panel.hidden; if (!panel.hidden) input.focus(); });
    closeBtn.addEventListener('click', () => { panel.hidden = true; });
    document.querySelectorAll('.concierge-quick button').forEach((btn) =>
      btn.addEventListener('click', () => {
        const q = btn.dataset.ask;
        appendMsg(q, 'user');
        setTimeout(() => appendMsg(reply(q), 'bot'), 280);
      })
    );
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      input.value = '';
      appendMsg(q, 'user');
      setTimeout(() => appendMsg(reply(q), 'bot'), 280);
    });
  }

  return {
    icon,
    esc,
    rm,
    fmtDate,
    diffDays,
    hydrateIcons,
    toast,
    openDrawer,
    closeDrawer,
    openModal,
    closeModal,
    closeAll,
    renderProductCard,
    openProductModal,
    openCartDrawer,
    openCheckoutModal,
    openWishlistDrawer,
    openSearchModal,
    openKittyCamModal,
    openPassModal,
    openAddCatModal,
    openCatSwitcher,
    initConcierge,
  };
})();
