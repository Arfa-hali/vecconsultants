/* VEC Consultants — shared behaviour: menu, contact panel, booking form */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var CFG = window.VEC_CONFIG || {};

  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- mobile menu ---------- */
  var MB = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var MX = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  var menu = $("#menu"), mb = $("#menuBtn");
  function setMenu(o) {
    if (!menu || !mb) return;
    mb.innerHTML = o ? MX : MB;
    menu.classList.toggle("open", o);
    mb.setAttribute("aria-expanded", o);
    mb.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  }
  if (mb && menu) {
    mb.onclick = function () { setMenu(!menu.classList.contains("open")); };
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  }

  /* ---------- floating contact panel (Italy / Pakistan) ---------- */
  var cb = $("#waBtn"), cp = $("#waPanel");
  function setCt(o) {
    if (!cb || !cp) return;
    cp.classList.toggle("open", o);
    cb.setAttribute("aria-expanded", o);
  }
  if (cb && cp) cb.onclick = function () { setCt(!cp.classList.contains("open")); };
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-fab]")) { e.preventDefault(); setCt(true); if (cb) cb.focus(); return; }
    if (!e.target.closest("#wa") || e.target.closest("#waPanel a")) setCt(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { setMenu(false); setCt(false); }
  });


  /* ---------- header shadow on scroll + gentle section reveal ---------- */
  var hdr = document.querySelector("header");
  if (hdr) { var onS = function () { hdr.classList.toggle("scrolled", window.scrollY > 8); }; onS(); window.addEventListener("scroll", onS, { passive: true }); }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduce) {
    var secs = [].slice.call(document.querySelectorAll("main > section")).slice(1);
    if (secs.length) {
      document.documentElement.classList.add("js-reveal");
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      secs.forEach(function (el) { el.classList.add("rv"); io.observe(el); });
      setTimeout(function () { secs.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in"); }); }, 600);
    }
  }


  /* smooth-accordion: eased open/close for FAQ items */
  document.addEventListener("click", function (e) {
    var sm = e.target.closest("details > summary"); if (!sm) return;
    var d = sm.parentNode, p = d.querySelector("p");
    if (!p || (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) || !p.animate) return;
    e.preventDefault();
    var mb = parseFloat(getComputedStyle(p).marginBottom) || 0;
    p.style.overflow = "hidden";
    if (d.open) {
      var h = p.offsetHeight;
      p.animate([{ height: h + "px", marginBottom: mb + "px", opacity: 1 }, { height: "0px", marginBottom: "0px", opacity: 0 }], { duration: 240, easing: "ease" }).onfinish = function () { d.open = false; p.style.cssText = ""; };
    } else {
      d.open = true; var h2 = p.scrollHeight;
      p.animate([{ height: "0px", marginBottom: "0px", opacity: 0 }, { height: h2 + "px", marginBottom: mb + "px", opacity: 1 }], { duration: 260, easing: "ease" }).onfinish = function () { p.style.cssText = ""; };
    }
  });

  /* ---------- booking form ---------- */
  var form = $("#f");
  if (form) initForm(form);

  function initForm(f) {
    var live = !!CFG.WEB3FORMS_KEY;
    var btn = f.querySelector("button[type=submit]");
    var done = $("#done");
    var mb2 = $("#msBtn"), mp = $("#msPanel"), mt = $("#msTxt"), ch = $("#msChips"), cn = $("#msCount");
    btn.textContent = live ? "Send My Request" : "Prepare My Request";

    function esc(v) { return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
    function chosen() { return [].slice.call(mp.querySelectorAll("input:checked")).map(function (x) { return x.value; }); }
    function upd() {
      var s = chosen();
      mt.textContent = !s.length ? "Select one or more services" : s.length === 1 ? s[0] : s.length + " services selected";
      mb2.classList.toggle("has", s.length > 0);
      cn.textContent = s.length ? s.length + " selected" : "None selected";
      ch.innerHTML = s.map(function (v) {
        return '<span class="chip">' + esc(v) + '<button type="button" data-v="' + esc(v) + '" aria-label="Remove ' + esc(v) + '">×</button></span>';
      }).join("");
      if (s.length) $("#e-svc").textContent = "";
    }
    function tg(o) {
      document.body.classList.toggle("msopen", o);
      mp.classList.toggle("open", o);
      mb2.setAttribute("aria-expanded", o);
    }
    mb2.onclick = function () { tg(!mp.classList.contains("open")); };
    $("#msDone").onclick = function () { tg(false); mb2.focus(); };
    $("#msClear").onclick = function () { [].forEach.call(mp.querySelectorAll("input"), function (i) { i.checked = false; }); upd(); };
    mp.addEventListener("change", upd);
    ch.addEventListener("click", function (e) {
      var x = e.target.closest("button[data-v]"); if (!x) return;
      [].forEach.call(mp.querySelectorAll("input"), function (i) { if (i.value === x.dataset.v) i.checked = false; });
      upd();
    });
    document.addEventListener("click", function (e) {
      if (mp.classList.contains("open") && !e.target.closest(".ms")) tg(false);
    });
    mp.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { tg(false); mb2.focus(); e.stopPropagation(); }
    });

    var req = ["name", "email", "phone", "dest", "level", "field", "msg"];
    var M = {
      name: "Please enter your full name.",
      email: "Please enter a valid email address.",
      phone: "Please enter a contact number.",
      dest: "Please enter your intended destination.",
      level: "Please enter your current education level.",
      field: "Please enter your intended programme or field.",
      msg: "Please briefly describe your enquiry."
    };
    function g(id) { return f.querySelector("#" + id).value.trim(); }
    function summary(sel) {
      return "Hello VEC Consultants, I would like to request a free consultation.\n" +
        "Name: " + g("name") + "\nEmail: " + g("email") + "\nContact: " + g("phone") +
        "\nDestination: " + g("dest") + "\nEducation level: " + g("level") +
        "\nProgramme/field: " + g("field") + "\nServices required: " + sel.join(", ") +
        "\nDetails: " + g("msg") + "\nPreferred time: " + (g("when") || "Not specified");
    }
    function fallbackLinks(sel) {
      var t = summary(sel), to = f.querySelector("#to").value;
      return '<div class="row"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + to + '?text=' + encodeURIComponent(t) + '">Send via WhatsApp</a>' +
        '<a class="btn o" href="mailto:info@thevecconsultants.com?subject=' + encodeURIComponent("Free consultation request") + '&body=' + encodeURIComponent(t) + '">Send by Email</a></div>';
    }
    function show(html) {
      done.hidden = false; done.innerHTML = html;
      done.scrollIntoView({ block: "center" }); done.tabIndex = -1; done.focus();
    }

    /* live-validate */
    function okField(i) { var el = f.querySelector("#" + i), v = el.value.trim(), ok = !!v; if (i === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); if (i === "phone") ok = v.replace(/\D/g, "").length >= 7; return ok; }
    req.forEach(function (i) { var el = f.querySelector("#" + i); el.addEventListener("input", function () { if (el.getAttribute("aria-invalid") === "true" && okField(i)) { el.setAttribute("aria-invalid", "false"); f.querySelector("#e-" + i).textContent = ""; } }); });

    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      req.forEach(function (i) {
        var el = f.querySelector("#" + i), v = el.value.trim(), ok = !!v;
        if (i === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        if (i === "phone") ok = v.replace(/\D/g, "").length >= 7;
        f.querySelector("#e-" + i).textContent = ok ? "" : M[i];
        el.setAttribute("aria-invalid", !ok);
        if (!ok && !bad) bad = el;
      });
      var sel = chosen();
      $("#e-svc").textContent = sel.length ? "" : "Please select at least one service.";
      if (!sel.length && !bad) bad = mb2;
      if (bad) { bad.focus(); return; }
      if (f.querySelector("#botcheck").checked) return; /* spam trap */

      if (!live) {
        show("<h3>Your request is ready to send</h3><p>Nothing has been sent yet and no consultation is booked. Please send the prepared message below; we’ll respond to arrange a time.</p>" + fallbackLinks(sel));
        return;
      }
      btn.disabled = true; btn.textContent = "Sending…";
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          access_key: CFG.WEB3FORMS_KEY,
          subject: CFG.SUBJECT || "New consultation request — VEC Consultants",
          from_name: "VEC Consultants website",
          name: g("name"), email: g("email"), phone: g("phone"),
          intended_destination: g("dest"), current_education_level: g("level"),
          programme_or_field: g("field"), services_required: sel.join(", "),
          preferred_consultation_time: g("when") || "Not specified",
          preferred_contact: f.querySelector("#to").selectedOptions[0].text,
          message: g("msg")
        })
      }).then(function (r) {
        return r.json().then(function (j) { return r.ok && j.success; });
      }).then(function (ok) {
        if (!ok) throw new Error("not delivered");
        f.reset(); upd();
        show("<h3>Your request has been sent</h3><p>Thank you. We will contact you to arrange a time. No consultation is booked until it has been confirmed with you.</p>");
      }).catch(function () {
        show("<h3>We couldn’t send your request automatically</h3><p>Nothing has been delivered. Please send your details using one of the options below.</p>" + fallbackLinks(sel));
      }).then(function () {
        btn.disabled = false; btn.textContent = "Send My Request";
      });
    });
  }
})();
