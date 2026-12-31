// Aqill Nine Lives House — Persistent Local State Store

(function () {
  const STORAGE_KEY = 'aqill_nine_lives_state_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(window.NLH_DATA.defaultState);
      const parsed = JSON.parse(raw);
      return Object.assign(clone(window.NLH_DATA.defaultState), parsed);
    } catch (e) {
      return clone(window.NLH_DATA.defaultState);
    }
  }

  let state = loadState();
  const listeners = new Set();

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage quota fallback — keep in-memory
    }
  }

  function notify() {
    persist();
    listeners.forEach((fn) => fn(state));
  }

  window.NLH_STORE = {
    get() {
      return state;
    },

    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },

    resetDemo() {
      state = clone(window.NLH_DATA.defaultState);
      notify();
    },

    setActiveCat(catId) {
      state.activeCatId = catId;
      notify();
    },

    getActiveCat() {
      return state.cats.find((c) => c.id === state.activeCatId) || state.cats[0] || null;
    },

    // --- Cart ---
    getCartCount() {
      return state.cart.reduce((sum, item) => sum + item.qty, 0);
    },

    getCartTotals() {
      let subtotal = 0;
      let autoShipSavings = 0;
      const lines = state.cart
        .map((item) => {
          const product = window.NLH_DATA.products.find((p) => p.id === item.productId);
          if (!product) return null;
          const variant = product.variants[item.variantIndex] || product.variants[0];
          const unitBase = variant.price;
          const unitPrice = item.autoShip ? +(unitBase * 0.9).toFixed(2) : unitBase;
          if (item.autoShip) autoShipSavings += (unitBase - unitPrice) * item.qty;
          const lineTotal = unitPrice * item.qty;
          subtotal += lineTotal;
          return {
            ...item,
            product,
            variant,
            unitBase,
            unitPrice,
            lineTotal,
          };
        })
        .filter(Boolean);

      let promoDiscount = 0;
      const promo = state.appliedPromo
        ? window.NLH_DATA.promoCodes.find((p) => p.code === state.appliedPromo)
        : null;
      if (promo && subtotal >= promo.minSpend) {
        promoDiscount = promo.type === 'percent' ? subtotal * (promo.value / 100) : promo.value;
      }

      const afterPromo = Math.max(0, subtotal - promoDiscount);
      const maxPointsValue = Math.min(afterPromo, Math.floor(state.loyaltyPoints / 20)); // 20 pts = RM 1
      const pointsDiscount = state.usePoints ? maxPointsValue : 0;
      const pointsUsed = pointsDiscount * 20;

      const deliveryFree = subtotal >= window.NLH_DATA.brand.freeDeliveryThreshold || subtotal === 0;
      const deliveryFee = deliveryFree ? 0 : window.NLH_DATA.brand.deliveryFee;
      const total = Math.max(0, afterPromo - pointsDiscount) + deliveryFee;

      return {
        lines,
        subtotal: +subtotal.toFixed(2),
        autoShipSavings: +autoShipSavings.toFixed(2),
        promo,
        promoDiscount: +promoDiscount.toFixed(2),
        pointsDiscount: +pointsDiscount.toFixed(2),
        pointsUsed,
        maxPointsValue,
        deliveryFree,
        deliveryFee,
        total: +total.toFixed(2),
      };
    },

    addToCart(productId, variantIndex = 0, qty = 1, autoShip = false) {
      const existing = state.cart.find(
        (i) => i.productId === productId && i.variantIndex === variantIndex && i.autoShip === autoShip
      );
      if (existing) {
        existing.qty = Math.min(20, existing.qty + qty);
      } else {
        state.cart.push({ productId, variantIndex, qty, autoShip });
      }
      notify();
    },

    updateCartQty(index, delta) {
      if (!state.cart[index]) return;
      state.cart[index].qty += delta;
      if (state.cart[index].qty <= 0) {
        state.cart.splice(index, 1);
      }
      notify();
    },

    toggleCartAutoShip(index) {
      if (!state.cart[index]) return;
      state.cart[index].autoShip = !state.cart[index].autoShip;
      notify();
    },

    removeCartItem(index) {
      state.cart.splice(index, 1);
      notify();
    },

    applyPromo(code) {
      const normalized = (code || '').trim().toUpperCase();
      if (!normalized) {
        state.appliedPromo = null;
        notify();
        return { ok: true, msg: 'Promo removed.' };
      }
      const found = window.NLH_DATA.promoCodes.find((p) => p.code === normalized);
      if (!found) return { ok: false, msg: 'Code not found. Try NINELIVES10 or WELCOME20.' };
      const totals = this.getCartTotals();
      if (totals.subtotal < found.minSpend) {
        return { ok: false, msg: `Minimum spend RM ${found.minSpend} required for ${found.code}.` };
      }
      state.appliedPromo = found.code;
      notify();
      return { ok: true, msg: `Applied ${found.code}: ${found.label}` };
    },

    setUsePoints(val) {
      state.usePoints = !!val;
      notify();
    },

    placeOrder({ fulfillment, paymentMethod, customerName, phone, address, scheduleNote }) {
      const totals = this.getCartTotals();
      if (!totals.lines.length) return null;

      const orderId = 'ORD-' + Math.floor(10000 + Math.random() * 89999);
      const today = new Date().toISOString().slice(0, 10);
      const deliveryFee = fulfillment === 'Self-Pickup' ? 0 : totals.deliveryFee;
      const finalTotal = +(totals.total - totals.deliveryFee + deliveryFee).toFixed(2);

      const order = {
        id: orderId,
        date: today,
        status: fulfillment === 'Self-Pickup' ? 'Ready Soon' : 'Packing',
        fulfillment,
        paymentMethod,
        customerName,
        phone,
        address,
        scheduleNote,
        items: totals.lines.map((l) => ({
          productId: l.productId,
          name: l.product.name,
          variant: l.variant.label,
          qty: l.qty,
          price: l.unitPrice,
          autoShip: l.autoShip,
        })),
        subtotal: totals.subtotal,
        discount: +(totals.promoDiscount + totals.pointsDiscount).toFixed(2),
        deliveryFee,
        total: finalTotal,
        promoCode: totals.promo ? totals.promo.code : null,
      };

      state.orders.unshift(order);

      // Create subscriptions for auto-ship lines
      totals.lines
        .filter((l) => l.autoShip)
        .forEach((l) => {
          const next = new Date();
          next.setDate(next.getDate() + 28);
          state.subscriptions.unshift({
            id: 'SUB-' + Math.floor(100 + Math.random() * 899),
            productId: l.productId,
            name: l.product.name,
            variant: l.variant.label,
            qty: l.qty,
            price: l.unitPrice,
            cadence: 'Every 4 weeks',
            nextShip: next.toISOString().slice(0, 10),
            status: 'Active',
          });
        });

      // Deduct redeemed points and award new points (1 pt per RM 1 spent)
      if (totals.pointsUsed > 0) {
        state.loyaltyPoints = Math.max(0, state.loyaltyPoints - totals.pointsUsed);
        state.pointsHistory.unshift({
          id: 'pt-' + Date.now() + 'u',
          date: today,
          label: `Redeemed on ${orderId}`,
          delta: -totals.pointsUsed,
        });
      }
      const earned = Math.max(5, Math.floor(finalTotal));
      state.loyaltyPoints += earned;
      state.pointsHistory.unshift({
        id: 'pt-' + Date.now() + 'e',
        date: today,
        label: `Boutique Order ${orderId}`,
        delta: earned,
      });

      state.cart = [];
      state.appliedPromo = null;
      state.usePoints = false;
      notify();
      return { order, earned };
    },

    // --- Wishlist ---
    toggleWishlist(productId) {
      const idx = state.wishlist.indexOf(productId);
      let added = false;
      if (idx >= 0) {
        state.wishlist.splice(idx, 1);
      } else {
        state.wishlist.unshift(productId);
        added = true;
      }
      notify();
      return added;
    },

    isWishlisted(productId) {
      return state.wishlist.includes(productId);
    },

    // --- Cats ---
    addCat(cat) {
      const newCat = {
        ...cat,
        id: 'cat-' + Date.now(),
        microchip: cat.microchip || 'Pending Registration',
        vaccines: cat.vaccines || [
          { name: 'FVRCP Core', status: cat.vaxReady ? 'Up to Date' : 'Due Soon', due: '2027-06-01' },
          { name: 'Rabies', status: cat.vaxReady ? 'Up to Date' : 'Due Soon', due: '2027-06-01' },
          { name: 'Deworming', status: 'Due Soon', due: '2027-02-01' },
          { name: 'Flea & Tick', status: 'Up to Date', due: '2027-01-30' },
        ],
      };
      state.cats.push(newCat);
      state.activeCatId = newCat.id;
      notify();
      return newCat;
    },

    deleteCat(catId) {
      state.cats = state.cats.filter((c) => c.id !== catId);
      if (state.activeCatId === catId) {
        state.activeCatId = state.cats[0]?.id || null;
      }
      notify();
    },

    updateCatVaccine(catId, vaxIndex, newStatus, newDue) {
      const cat = state.cats.find((c) => c.id === catId);
      if (!cat || !cat.vaccines[vaxIndex]) return;
      cat.vaccines[vaxIndex].status = newStatus;
      cat.vaccines[vaxIndex].due = newDue;
      notify();
    },

    // --- Hotel Bookings ---
    addHotelBooking(booking) {
      const id = 'NLH-' + Math.floor(1000 + Math.random() * 8999);
      const today = new Date().toISOString().slice(0, 10);
      const full = { ...booking, id, status: 'Confirmed', createdAt: today };
      state.hotelBookings.unshift(full);
      const earned = Math.max(20, Math.floor(booking.total * 0.5));
      state.loyaltyPoints += earned;
      state.pointsHistory.unshift({
        id: 'pt-' + Date.now(),
        date: today,
        label: `Cat Hotel Stay (${id})`,
        delta: earned,
      });
      notify();
      return { booking: full, earned };
    },

    cancelHotelBooking(id) {
      const b = state.hotelBookings.find((x) => x.id === id);
      if (b) {
        b.status = 'Cancelled';
        notify();
      }
    },

    // --- Vet Appointments ---
    addVetAppointment(appt) {
      const id = 'NLV-' + Math.floor(1000 + Math.random() * 8999);
      const today = new Date().toISOString().slice(0, 10);
      const full = { ...appt, id, status: 'Confirmed', createdAt: today };
      state.vetAppointments.unshift(full);
      const earned = Math.max(15, Math.floor(appt.total));
      state.loyaltyPoints += earned;
      state.pointsHistory.unshift({
        id: 'pt-' + Date.now(),
        date: today,
        label: `Vet Appointment (${id})`,
        delta: earned,
      });
      notify();
      return { appointment: full, earned };
    },

    cancelVetAppointment(id) {
      const a = state.vetAppointments.find((x) => x.id === id);
      if (a) {
        a.status = 'Cancelled';
        notify();
      }
    },

    // --- Subscriptions ---
    toggleSubscription(subId) {
      const s = state.subscriptions.find((x) => x.id === subId);
      if (!s) return;
      s.status = s.status === 'Active' ? 'Paused' : 'Active';
      notify();
    },

    skipSubscription(subId) {
      const s = state.subscriptions.find((x) => x.id === subId);
      if (!s) return;
      const d = new Date(s.nextShip + 'T00:00:00');
      d.setDate(d.getDate() + 28);
      s.nextShip = d.toISOString().slice(0, 10);
      notify();
    },

    // --- Loyalty Vouchers ---
    claimVoucher(voucherId) {
      const v = window.NLH_DATA.vouchersCatalog.find((x) => x.id === voucherId);
      if (!v) return { ok: false, msg: 'Voucher not found.' };
      if (state.loyaltyPoints < v.cost) return { ok: false, msg: `Need ${v.cost - state.loyaltyPoints} more Purr Points.` };
      state.loyaltyPoints -= v.cost;
      state.claimedVouchers.push(v.code);
      state.appliedPromo = v.code;
      state.pointsHistory.unshift({
        id: 'pt-' + Date.now(),
        date: new Date().toISOString().slice(0, 10),
        label: `Claimed ${v.title}`,
        delta: -v.cost,
      });
      notify();
      return { ok: true, msg: `${v.code} claimed & auto-applied to your cart!` };
    },
  };
})();
