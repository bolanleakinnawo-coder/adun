/*
 * ÀDÙN Kitchen — site behaviour.
 * Cart (saved in the browser), cart drawer, menu rendering, checkout via WhatsApp,
 * mobile navigation and scroll reveals. No build step or libraries needed.
 */
(function () {
  "use strict";

  var CONFIG = window.ADUN_CONFIG || {};
  var MENU = window.ADUN_MENU || [];
  var STORAGE_KEY = "adun_cart_v1";

  var ITEMS = {};
  MENU.forEach(function (cat) {
    cat.items.forEach(function (item) { ITEMS[item.id] = item; });
  });

  /* ---------- helpers ---------- */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function naira(n) {
    return "₦" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function whatsappLink(text) {
    var num = String(CONFIG.whatsappNumber || "").replace(/\D/g, "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(text);
  }

  /* ---------- cart state ---------- */

  var state = loadState();

  function loadState() {
    try {
      var saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.items) {
        var items = {};
        Object.keys(saved.items).forEach(function (id) {
          var q = parseInt(saved.items[id], 10);
          if (ITEMS[id] && q > 0) items[id] = Math.min(q, 99);
        });
        return { items: items, mode: saved.mode === "pickup" ? "pickup" : "delivery" };
      }
    } catch (e) { /* storage unavailable: start empty */ }
    return { items: {}, mode: "delivery" };
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  function qtyOf(id) { return state.items[id] || 0; }

  function lines() {
    return Object.keys(state.items).map(function (id) {
      var item = ITEMS[id];
      return { id: id, name: item.name, price: item.price, qty: state.items[id], total: item.price * state.items[id] };
    });
  }

  function itemCount() { return lines().reduce(function (s, l) { return s + l.qty; }, 0); }
  function subtotal() { return lines().reduce(function (s, l) { return s + l.total; }, 0); }
  function deliveryFee() { return state.mode === "delivery" && itemCount() > 0 ? (CONFIG.deliveryFee || 0) : 0; }
  function total() { return subtotal() + deliveryFee(); }

  function changeQty(id, delta) {
    if (!ITEMS[id]) return;
    var q = qtyOf(id) + delta;
    if (q <= 0) { delete state.items[id]; } else { state.items[id] = Math.min(q, 99); }
    saveState();
    renderAll();
  }

  function setMode(mode) {
    state.mode = mode === "pickup" ? "pickup" : "delivery";
    saveState();
    renderAll();
  }

  function clearCart() {
    state.items = {};
    saveState();
    renderAll();
  }

  function orderSummaryText(details) {
    var out = ["Hello ÀDÙN Kitchen! I'd like to place an order:", ""];
    lines().forEach(function (l) { out.push("• " + l.qty + " × " + l.name + " — " + naira(l.total)); });
    out.push("");
    out.push("Subtotal: " + naira(subtotal()));
    out.push(state.mode === "delivery" ? "Delivery: " + naira(deliveryFee()) : "Pickup: " + (CONFIG.pickupAddress || "restaurant"));
    out.push("Total: " + naira(total()));
    if (details) {
      out.push("");
      out.push("Name: " + details.name);
      out.push("Phone: " + details.phone);
      if (state.mode === "delivery") out.push("Delivery address: " + details.address);
      if (details.note) out.push("Note: " + details.note);
    }
    return out.join("\n");
  }

  /* ---------- rendering ---------- */

  function controlsHTML(id, variant) {
    var q = qtyOf(id);
    var name = esc(ITEMS[id].name);
    var block = variant === "block";
    if (q === 0) {
      return '<button type="button" class="btn ' + (block ? "btn-outline btn-block" : "btn-dark btn-sm") + '" data-add="' + id + '">' +
        (block ? "Add to Order" : "Add") + "</button>";
    }
    return '<div class="stepper' + (block ? " stepper-block" : "") + '">' +
      '<button type="button" data-dec="' + id + '" aria-label="Remove one ' + name + '">−</button>' +
      '<span aria-live="polite">' + (block ? q + " in your order" : q) + "</span>" +
      '<button type="button" data-inc="' + id + '" aria-label="Add one ' + name + '">+</button>' +
      "</div>";
  }

  function panelHTML() {
    var ls = lines();
    var delivery = state.mode === "delivery";
    var html = "";
    html += '<div class="mode-toggle" role="group" aria-label="Delivery or pickup">' +
      '<button type="button" data-mode="delivery" aria-pressed="' + delivery + '">Delivery</button>' +
      '<button type="button" data-mode="pickup" aria-pressed="' + !delivery + '">Pickup</button></div>';

    if (!ls.length) {
      html += '<p class="cart-empty">Your order is empty. Add a dish from the menu to get started.</p>' +
        '<a class="btn btn-light btn-block" href="menu.html">Browse the Menu</a>';
      return html;
    }

    html += '<ul class="cart-lines">';
    ls.forEach(function (l) {
      html += '<li class="cart-line"><div class="cart-line-info"><span class="cart-line-name">' + esc(l.name) + "</span>" +
        '<span class="cart-line-meta">' + l.qty + " × " + naira(l.price) + "</span></div>" +
        '<div class="cart-line-actions">' +
        '<button type="button" class="mini" data-dec="' + l.id + '" aria-label="Remove one ' + esc(l.name) + '">−</button>' +
        '<button type="button" class="mini" data-inc="' + l.id + '" aria-label="Add one ' + esc(l.name) + '">+</button>' +
        '<span class="cart-line-total">' + naira(l.total) + "</span></div></li>";
    });
    html += "</ul>";

    html += '<dl class="cart-totals">' +
      "<div><dt>Subtotal</dt><dd>" + naira(subtotal()) + "</dd></div>" +
      "<div><dt>" + (delivery ? "Delivery" : "Pickup") + "</dt><dd>" + (delivery ? naira(deliveryFee()) : "Free") + "</dd></div>" +
      '<div class="cart-total"><dt>Total</dt><dd>' + naira(total()) + "</dd></div></dl>";

    html += '<button type="button" class="btn btn-accent btn-block btn-lg" data-checkout>Checkout · ' + naira(total()) + "</button>" +
      '<a class="btn btn-ghost-light btn-block" target="_blank" rel="noopener" href="' + esc(whatsappLink(orderSummaryText())) + '">' +
      waIcon() + "Send Order on WhatsApp</a>";

    html += '<p class="cart-foot">' + (delivery ? "Delivery to " + esc(CONFIG.deliveryAreas || "") : "Pickup from " + esc(CONFIG.pickupAddress || "")) + "</p>";
    return html;
  }

  function waIcon() {
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 20l1.5-4A8 8 0 1 1 8 18.5z"/></svg>';
  }

  function renderMenu() {
    var root = $("[data-menu]");
    if (!root) return;
    var html = "";
    MENU.forEach(function (cat) {
      html += '<section class="menu-cat reveal" id="' + cat.id + '"><div class="menu-cat-head"><h2>' + esc(cat.name) + "</h2><p>" + esc(cat.note) + "</p></div>";
      cat.items.forEach(function (item) {
        html += '<article class="menu-item">' +
          (item.image ? '<img src="' + item.image + '" alt="' + esc(item.name) + '" loading="lazy" width="112" height="112">' : "") +
          '<div class="menu-item-body"><div class="menu-item-title"><h3>' + esc(item.name) + "</h3>" +
          (item.tag ? '<span class="tag">' + esc(item.tag) + "</span>" : "") + "</div>" +
          "<p>" + esc(item.desc) + "</p></div>" +
          '<div class="menu-item-side"><span class="price">' + naira(item.price) + "</span>" +
          '<div data-controls="' + item.id + '"></div></div></article>';
      });
      html += "</section>";
    });
    root.innerHTML = html;
  }

  function renderDishGrids() {
    $$("[data-dish-grid]").forEach(function (grid) {
      grid.innerHTML = grid.getAttribute("data-dish-grid").split(",").map(function (id) {
        var item = ITEMS[id.trim()];
        if (!item) return "";
        return '<article class="dish reveal">' +
          '<img class="dish-img" src="' + item.image + '" alt="' + esc(item.name) + '" loading="lazy">' +
          '<div class="dish-head"><h3>' + esc(item.name) + '</h3><span class="price">' + naira(item.price) + "</span></div>" +
          "<p>" + esc(item.desc) + "</p>" +
          '<div class="dish-action" data-controls="' + item.id + '" data-variant="block"></div></article>';
      }).join("");
    });
  }

  function renderAll() {
    var count = itemCount();
    $$("[data-cart-count]").forEach(function (el) { el.textContent = count; });
    $$("[data-cart-total]").forEach(function (el) { el.textContent = naira(total()); });
    $$("[data-cart-panel]").forEach(function (el) { el.innerHTML = panelHTML(); });
    $$("[data-controls]").forEach(function (el) {
      el.innerHTML = controlsHTML(el.getAttribute("data-controls"), el.getAttribute("data-variant"));
    });
    $$("[data-has-items]").forEach(function (el) { el.classList.toggle("is-visible", count > 0); });
  }

  /* ---------- drawer, modal, toast ---------- */

  var lastFocus = null;

  function openLayer(el) {
    if (!el) return;
    lastFocus = document.activeElement;
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("no-scroll");
    var focusable = el.querySelector("[data-autofocus]") || el.querySelector("button, a, input, textarea");
    if (focusable) setTimeout(function () { focusable.focus(); }, 50);
  }

  function closeLayer(el) {
    if (!el || !el.classList.contains("is-open")) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
    if (!$(".drawer.is-open, .modal.is-open")) document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  var toastTimer;
  function toast(message) {
    var el = $("#toast");
    if (!el) return;
    $(".toast-text", el).textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 3200);
  }

  /* ---------- checkout ---------- */

  function openCheckout() {
    if (!itemCount()) return;
    var modal = $("#checkout");
    var form = $("#checkout-form");
    $("[data-checkout-total]", modal).textContent = naira(total());
    $("[data-address-field]", modal).hidden = state.mode !== "delivery";
    $("[data-checkout-step='form']", modal).hidden = false;
    $("[data-checkout-step='done']", modal).hidden = true;
    $$(".field-error", form).forEach(function (e) { e.textContent = ""; });
    closeLayer($("#cart-drawer"));
    openLayer(modal);
  }

  function validate(form) {
    var ok = true;
    function fail(name, msg) {
      var err = $("[data-error-for='" + name + "']", form);
      if (err) err.textContent = msg;
      if (ok) { var input = form.elements[name]; if (input) input.focus(); }
      ok = false;
    }
    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.replace(/[\s-]/g, "");
    var address = form.elements.address.value.trim();
    $$(".field-error", form).forEach(function (e) { e.textContent = ""; });
    if (name.length < 2) fail("name", "Please enter your name.");
    if (!/^(\+?234|0)[789][01]\d{8}$/.test(phone)) fail("phone", "Enter a valid Nigerian phone number, e.g. 0801 234 5678.");
    if (state.mode === "delivery" && address.length < 8) fail("address", "Enter your full delivery address.");
    return ok ? { name: name, phone: phone, address: address, note: form.elements.note.value.trim() } : null;
  }

  function submitCheckout(e) {
    e.preventDefault();
    var form = e.target;
    var details = validate(form);
    if (!details) return;
    var link = whatsappLink(orderSummaryText(details));
    window.open(link, "_blank", "noopener");
    $("[data-checkout-step='form']").hidden = true;
    $("[data-checkout-step='done']").hidden = false;
    $("[data-whatsapp-fallback]").setAttribute("href", link);
    form.reset();
    clearCart();
  }

  /* ---------- events ---------- */

  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, a");
    if (!t) {
      if (e.target.classList && e.target.classList.contains("layer-backdrop")) {
        closeLayer(e.target.closest(".drawer, .modal"));
      }
      return;
    }
    var id;
    if ((id = t.getAttribute("data-add"))) { changeQty(id, 1); toast("Added " + ITEMS[id].name); return; }
    if ((id = t.getAttribute("data-inc"))) { changeQty(id, 1); return; }
    if ((id = t.getAttribute("data-dec"))) { changeQty(id, -1); return; }
    if (t.hasAttribute("data-mode")) { setMode(t.getAttribute("data-mode")); return; }
    if (t.hasAttribute("data-open-cart")) { e.preventDefault(); var tst = $("#toast"); if (tst) tst.classList.remove("is-visible"); openLayer($("#cart-drawer")); return; }
    if (t.hasAttribute("data-close")) { closeLayer(t.closest(".drawer, .modal")); return; }
    if (t.hasAttribute("data-checkout")) { openCheckout(); return; }
    if (t.hasAttribute("data-nav-toggle")) {
      var open = document.body.classList.toggle("nav-open");
      t.setAttribute("aria-expanded", String(open));
      return;
    }
    if (t.closest(".site-nav") && document.body.classList.contains("nav-open")) {
      document.body.classList.remove("nav-open");
      var tog = $("[data-nav-toggle]");
      if (tog) tog.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeLayer($(".modal.is-open"));
      closeLayer($(".drawer.is-open"));
      document.body.classList.remove("nav-open");
    }
  });

  var checkoutForm = $("#checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", submitCheckout);
    checkoutForm.addEventListener("input", function (e) {
      var err = $("[data-error-for='" + e.target.name + "']", checkoutForm);
      if (err) err.textContent = "";
    });
  }

  /* ---------- scroll reveal ---------- */

  function setupReveal() {
    var els = $$(".reveal");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- init ---------- */

  $$("[data-whatsapp-hello]").forEach(function (a) {
    a.setAttribute("href", whatsappLink("Hello ÀDÙN Kitchen! I'd like to place an order."));
  });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  renderMenu();
  renderDishGrids();
  renderAll();
  setupReveal();

  // Menu sections are built by script, so jump to a linked section (e.g. menu.html#trays) once it exists.
  if (location.hash && $("[data-menu]")) {
    var target = document.getElementById(location.hash.slice(1));
    if (target) setTimeout(function () { target.scrollIntoView(); }, 0);
  }
})();
