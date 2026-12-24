/* MP Games Theme JS */
(function () {
  'use strict';

  /* ── Dark mode toggle ── */
  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('mpg-theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      var next = isDark ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      try { localStorage.setItem('mpg-theme', next); } catch (e) {}
    });
  });

  /* ── Gallery picker ── */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.mpg-gallery').forEach(function (gallery) {
      var mainImg = gallery.querySelector('#mpg-gallery-main-img');
      if (!mainImg) return;
      gallery.querySelectorAll('.mpg-gallery__thumb').forEach(function (thumb) {
        thumb.addEventListener('click', function () {
          var src = thumb.getAttribute('data-src');
          var srcset = thumb.getAttribute('data-srcset');
          var alt = thumb.getAttribute('data-alt');
          if (src) mainImg.src = src;
          if (srcset) mainImg.srcset = srcset;
          if (alt) mainImg.alt = alt;
          gallery.querySelectorAll('.mpg-gallery__thumb').forEach(function (t) {
            t.classList.remove('mpg-gallery__thumb--active');
          });
          thumb.classList.add('mpg-gallery__thumb--active');
        });
      });
    });
  });

  /* ── Delivery bar ── */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-delivery-fill]').forEach(function (el) {
      var pct = parseFloat(el.getAttribute('data-delivery-fill')) || 0;
      el.style.width = Math.min(pct, 100) + '%';
    });
  });

  /* ── Colour variant picker ── */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.mpg-variants').forEach(function (picker) {
      var form = picker.closest('form');
      if (!form) return;
      var hiddenId = form.querySelector('input[name="id"]');
      var priceEl = form.closest('.mpg-buy-panel') && form.closest('.mpg-buy-panel').querySelector('.mpg-price');

      picker.querySelectorAll('.mpg-variant-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.disabled) return;
          picker.querySelectorAll('.mpg-variant-btn').forEach(function (b) {
            b.classList.remove('mpg-variant-btn--active');
          });
          btn.classList.add('mpg-variant-btn--active');
          var variantId = btn.getAttribute('data-variant-id');
          var priceFmt = btn.getAttribute('data-variant-price-formatted');
          if (hiddenId && variantId) hiddenId.value = variantId;
          if (priceEl && priceFmt) priceEl.textContent = priceFmt;
        });
      });

      /* Activate first available */
      var firstAvail = picker.querySelector('.mpg-variant-btn:not([disabled])');
      if (firstAvail) firstAvail.classList.add('mpg-variant-btn--active');
    });
  });

  /* ── Quantity stepper ── */
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.mpg-qty').forEach(function (qty) {
      var input = qty.querySelector('.mpg-qty__input');
      qty.querySelector('[data-qty-dec]').addEventListener('click', function () {
        var v = parseInt(input.value, 10) || 1;
        if (v > 1) input.value = v - 1;
      });
      qty.querySelector('[data-qty-inc]').addEventListener('click', function () {
        var v = parseInt(input.value, 10) || 1;
        input.value = v + 1;
      });
    });
  });

  /* ── Sticky nav active state ── */
  document.addEventListener('DOMContentLoaded', function () {
    var navLinks = document.querySelectorAll('.mpg-sticky-nav__link');
    if (!navLinks.length || !('IntersectionObserver' in window)) return;

    var sectionIds = [];
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href');
      if (href && href.startsWith('#')) sectionIds.push(href.slice(1));
    });

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('mpg-sticky-nav__link--active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-20% 0px -70% 0px', threshold: 0 });

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) observer.observe(el);
    });
  });

  /* ── Shelf filter ── */
  document.addEventListener('DOMContentLoaded', function () {
    var shelf = document.getElementById('mpg-shelf');
    if (!shelf) return;

    function getCheckedBoxes() {
      var checked = [];
      shelf.querySelectorAll('input[type="checkbox"]:not(#mpg-only-fits)').forEach(function (cb) {
        if (cb.checked) checked.push(cb.value);
      });
      return checked;
    }

    function updateInserts() {
      var checkedBoxes = getCheckedBoxes();
      var onlyFits = document.getElementById('mpg-only-fits');
      var filterActive = onlyFits && onlyFits.checked;

      document.querySelectorAll('[data-requires]').forEach(function (row) {
        var requires = [];
        try { requires = JSON.parse(row.getAttribute('data-requires')); } catch (e) {}

        var fits = requires.length === 0 || requires.some(function (key) { return checkedBoxes.indexOf(key) !== -1; });
        var badge = row.querySelector('.mpg-fit-badge--yes, .mpg-fit-badge--need');

        if (badge) {
          badge.className = badge.className.replace('mpg-fit-badge--yes', '').replace('mpg-fit-badge--need', '').trim();
          badge.classList.add(fits ? 'mpg-fit-badge--yes' : 'mpg-fit-badge--need');
          badge.textContent = fits ? 'Fits your copy' : 'May not fit';
        }

        if (filterActive) {
          row.style.display = fits ? '' : 'none';
        } else {
          row.style.display = '';
        }
      });
    }

    function updateSleeves() {
      var checkedBoxes = getCheckedBoxes();

      document.querySelectorAll('[data-card-counts]').forEach(function (card) {
        var cardCounts = {};
        var packSize = parseInt(card.getAttribute('data-pack-size'), 10) || 100;
        try { cardCounts = JSON.parse(card.getAttribute('data-card-counts')); } catch (e) {}

        var total = 0;
        checkedBoxes.forEach(function (key) {
          if (cardCounts[key]) total += cardCounts[key];
        });

        var totalEl = card.querySelector('[data-card-total]');
        var packEl = card.querySelector('[data-pack-total]');
        if (totalEl) totalEl.textContent = total;
        if (packEl) packEl.textContent = Math.ceil(total / packSize);
      });
    }

    shelf.addEventListener('change', function () {
      updateInserts();
      updateSleeves();
    });

    updateInserts();
    updateSleeves();
  });

}());


/* ── Read-more toggle ── */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-read-more]').forEach(function (wrap) {
    var naturalHeight = wrap.scrollHeight;
    wrap.classList.add('is-collapsed');
    var clampedHeight = wrap.offsetHeight;
    if (naturalHeight <= clampedHeight + 16) {
      wrap.classList.remove('is-collapsed');
      return;
    }
    var btn = document.createElement('button');
    btn.className = 'mpg-read-more-btn';
    btn.textContent = 'Read more ↓';
    btn.setAttribute('type', 'button');
    btn.addEventListener('click', function () {
      var collapsed = wrap.classList.toggle('is-collapsed');
      btn.textContent = collapsed ? 'Read more ↓' : 'Show less ↑';
    });
    wrap.after(btn);
  });
});

/* ── Share button ── */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-share]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (navigator.share) { navigator.share({ title: document.title, url: window.location.href }); }
      else { navigator.clipboard.writeText(window.location.href).catch(function () {}); }
    });
  });
});

/* ── Hero variant picker ── */
document.addEventListener('DOMContentLoaded', function () {
  var form = document.getElementById('mpg-product-form');
  if (!form) return;
  var hiddenId = form.querySelector('input[name="id"]');
  form.querySelectorAll('[data-variant-id]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      var variantId = btn.getAttribute('data-variant-id');
      var priceFmt = btn.getAttribute('data-variant-price');
      btn.parentElement.querySelectorAll('[data-variant-id]').forEach(function (b) { b.classList.remove('mpg-btn--solid'); });
      btn.classList.add('mpg-btn--solid');
      if (hiddenId) hiddenId.value = variantId;
      if (priceFmt) {
        var addBtn = form.querySelector('[name="add"]');
        if (addBtn && !addBtn.disabled) addBtn.innerHTML = 'Add to basket \xB7 <span data-variant-price>' + priceFmt + '</span>';
      }
    });
  });
});

/* ── Upsell modal ── */
document.addEventListener('DOMContentLoaded', function () {
  var modal = document.getElementById('mpg-upsell-modal');
  var form = document.getElementById('mpg-product-form');
  if (!form) return;

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var formData = new FormData(form);
    var id = parseInt(formData.get('id'), 10);
    var quantity = parseInt(formData.get('quantity'), 10) || 1;
    var item = { id: id, quantity: quantity };
    var props = {};
    formData.forEach(function (val, key) {
      if (key.indexOf('properties[') === 0) props[key.replace('properties[', '').replace(']', '')] = val;
    });
    if (Object.keys(props).length) item.properties = props;
    var addBtn = form.querySelector('[name="add"]');
    var addBtnHtml = addBtn ? addBtn.innerHTML : '';
    if (addBtn) { addBtn.disabled = true; addBtn.textContent = 'Adding…'; }
    fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: JSON.stringify({ items: [item] })
    })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.status) {
        if (addBtn) { addBtn.disabled = false; addBtn.innerHTML = addBtnHtml; }
        alert(data.description || 'Could not add to basket.');
        return;
      }
      fetch('/cart.js').then(function (r) { return r.json(); }).then(function (cart) {
        document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cart.item_count; });
      });
      if (addBtn) { addBtn.disabled = false; addBtn.textContent = 'Added ✓'; setTimeout(function () { if (addBtn) addBtn.innerHTML = addBtnHtml; }, 2500); }
      if (modal) { modal.removeAttribute('hidden'); document.body.style.overflow = 'hidden'; }
      else { window.location.href = '/cart'; }
    })
    .catch(function () { if (addBtn) { addBtn.disabled = false; addBtn.innerHTML = addBtnHtml; } });
  });

  if (!modal) return;
  modal.querySelectorAll('[data-modal-close]').forEach(function (el) {
    el.addEventListener('click', function () { modal.setAttribute('hidden', ''); document.body.style.overflow = ''; });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modal.hasAttribute('hidden')) { modal.setAttribute('hidden', ''); document.body.style.overflow = ''; }
  });
  modal.querySelectorAll('[data-quick-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.mpg-upsell-card');
      var selEl = card && card.querySelector('[data-variant-select]');
      var variantId = selEl ? parseInt(selEl.value, 10) : parseInt(btn.getAttribute('data-quick-add'), 10);
      var origText = btn.textContent;
      btn.disabled = true; btn.textContent = '…';
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ id: variantId, quantity: 1 })
      })
      .then(function (r) { return r.json(); })
      .then(function () {
        btn.textContent = 'Added ✓';
        fetch('/cart.js').then(function (r) { return r.json(); }).then(function (cart) {
          document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cart.item_count; });
        });
      })
      .catch(function () { btn.disabled = false; btn.textContent = origText; });
    });
  });
  modal.querySelectorAll('[data-variant-select]').forEach(function (sel) {
    sel.addEventListener('change', function () {
      var opt = sel.options[sel.selectedIndex];
      var card = sel.closest('.mpg-upsell-card');
      var priceEl = card && card.querySelector('[data-variant-price]');
      if (priceEl && opt) { var p = parseInt(opt.getAttribute('data-price'), 10); if (!isNaN(p)) priceEl.textContent = '\xa3' + (p / 100).toFixed(2); }
      var addBtn2 = card && card.querySelector('[data-quick-add]');
      if (addBtn2 && opt) addBtn2.setAttribute('data-quick-add', opt.value);
    });
  });
});

/* ── Back-in-stock notify ── */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-notify]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var wrap = btn.closest('[data-notify-wrap]');
      var noteEl = wrap && wrap.querySelector('[data-notify-note]');
      var okEl = wrap && wrap.querySelector('[data-notify-ok]');
      var errEl = wrap && wrap.querySelector('[data-notify-err]');
      var variantId = document.querySelector('[name="id"]') ? document.querySelector('[name="id"]').value : null;
      if (!variantId) return;
      var origText = btn.textContent;
      btn.disabled = true; btn.textContent = '...';
      if (okEl) okEl.setAttribute('hidden', '');
      if (errEl) errEl.setAttribute('hidden', '');
      fetch('/a/judgeme/back_in_stock/widget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ variant_id: variantId, email: '' })
      })
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r); })
      .then(function () {
        btn.textContent = "You're on the list";
        if (okEl) okEl.removeAttribute('hidden');
        if (noteEl) noteEl.removeAttribute('hidden');
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = origText;
        if (errEl) errEl.removeAttribute('hidden');
        if (noteEl) noteEl.removeAttribute('hidden');
      });
    });
  });
});

/* ── Pre-owned condition photo gallery ── */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('[data-po-photo]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = btn.getAttribute('data-po-photo');
      if (!src) return;
      var mainImg = document.querySelector('.mpg-gallery__main img');
      if (mainImg) { mainImg.src = src; }
    });
  });
});

/* ── Addon quick-add (buy box insert card) ── */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.mpg-addon-card__btn[data-quick-add]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var variantId = parseInt(btn.getAttribute('data-quick-add'), 10);
      var origText = btn.textContent;
      btn.disabled = true; btn.textContent = '...';
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ id: variantId, quantity: 1 })
      })
      .then(function (r) { return r.json(); })
      .then(function () {
        btn.textContent = 'Added';
        fetch('/cart.js').then(function (r) { return r.json(); }).then(function (cart) {
          document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cart.item_count; });
        });
      })
      .catch(function () { btn.disabled = false; btn.textContent = origText; });
    });
  });
});

/* ── Gift wrap add-to-cart toggle ── */
document.addEventListener('DOMContentLoaded', function () {
  var giftCb = document.querySelector('[data-gift-wrap]');
  if (!giftCb) return;
  var variantId = parseInt(giftCb.getAttribute('data-gift-wrap'), 10);
  if (!variantId) return;

  function getGiftWrapLine(cart) {
    return (cart.items || []).find(function (item) { return item.variant_id === variantId; });
  }

  giftCb.addEventListener('change', function () {
    if (giftCb.checked) {
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ id: variantId, quantity: 1 })
      })
      .then(function (r) { return r.json(); })
      .then(function () {
        fetch('/cart.js').then(function (r) { return r.json(); }).then(function (cart) {
          document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = cart.item_count; });
        });
      })
      .catch(function () { giftCb.checked = false; });
    } else {
      fetch('/cart.js').then(function (r) { return r.json(); }).then(function (cart) {
        var line = getGiftWrapLine(cart);
        if (!line) return;
        fetch('/cart/change.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
          body: JSON.stringify({ id: variantId, quantity: 0 })
        })
        .then(function (r) { return r.json(); })
        .then(function (updated) {
          document.querySelectorAll('[data-cart-count]').forEach(function (el) { el.textContent = updated.item_count; });
        });
      });
    }
  });
});
