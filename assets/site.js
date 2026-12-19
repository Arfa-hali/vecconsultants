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
    document.documentElement.style.overflow = o ? "hidden" : "";
    if (o) { var f = menu.querySelector("a"); if (f) f.focus(); }
  }
  document.addEventListener("keydown", function (e) {
    if (!menu || !menu.classList.contains("open") || e.key !== "Tab") return;
    var els = [mb].concat([].slice.call(menu.querySelectorAll("a[href]")));
    var i = els.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); els[els.length - 1].focus(); }
    else if (!e.shiftKey && i === els.length - 1) { e.preventDefault(); els[0].focus(); }
  });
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
    if (e.key === "Escape") { if (menu && mb && menu.contains(document.activeElement)) mb.focus(); setMenu(false); setCt(false); }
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
  if (form && $("#done") && typeof CFG !== "undefined" && CFG) initForm(form);

  function initForm(f) {
    var cfg = typeof CFG !== "undefined" && CFG ? CFG : null, done = $("#done");
    if (!f || !done || !cfg || !f.querySelector("button[type=submit]") || !f.querySelector("#cal") || !f.querySelector("#winlist") || !f.querySelector("#notes")) return;
    var live = !!cfg.WEB3FORMS_KEY, busy = false;
    var btn = f.querySelector("button[type=submit]"), idleLabel = live ? "Send My Request" : "Prepare My Request";
    btn.textContent = idleLabel;
    function el(id) { return f.querySelector("#" + id); }
    function esc(v) { return String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
    function pad(n) { return ("0" + n).slice(-2); }
    var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var DOW = [["Mo", "Monday"], ["Tu", "Tuesday"], ["We", "Wednesday"], ["Th", "Thursday"], ["Fr", "Friday"], ["Sa", "Saturday"], ["Su", "Sunday"]];
    var WINDOWS = [[9, 12], [12, 15], [15, 18], [18, 21]]; /* VEC hours 9:00 AM - 9:00 PM, Asia/Karachi (UTC+5); shown in the visitor's time zone */
    var NUM = { it: "393937805653", pk: "923442924459" };
    var now0 = new Date(), today = new Date(now0.getFullYear(), now0.getMonth(), now0.getDate()); /* the visitor's own date */
    var monthIdx = function (d) { return d.getFullYear() * 12 + d.getMonth(); };
    var maxIdx = monthIdx(today) + 12;
    var view = new Date(today.getFullYear(), today.getMonth(), 1), selected = "";
    function iso(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
    function parseIso(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function longDate(d) { return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); }
    function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
    function daysIn(y, m) { return new Date(y, m + 1, 0).getDate(); }

    /* ---------- country codes ---------- */
    var CC = "AF|Afghanistan|93;AL|Albania|355;DZ|Algeria|213;AS|American Samoa|1684;AD|Andorra|376;AO|Angola|244;AI|Anguilla|1264;AG|Antigua and Barbuda|1268;AR|Argentina|54;AM|Armenia|374;AW|Aruba|297;AU|Australia|61;AT|Austria|43;AZ|Azerbaijan|994;BS|Bahamas|1242;BH|Bahrain|973;BD|Bangladesh|880;BB|Barbados|1246;BY|Belarus|375;BE|Belgium|32;BZ|Belize|501;BJ|Benin|229;BM|Bermuda|1441;BT|Bhutan|975;BO|Bolivia|591;BA|Bosnia and Herzegovina|387;BW|Botswana|267;BR|Brazil|55;VG|British Virgin Islands|1284;BN|Brunei|673;BG|Bulgaria|359;BF|Burkina Faso|226;BI|Burundi|257;KH|Cambodia|855;CM|Cameroon|237;CA|Canada|1;CV|Cape Verde|238;KY|Cayman Islands|1345;CF|Central African Republic|236;TD|Chad|235;CL|Chile|56;CN|China|86;CO|Colombia|57;KM|Comoros|269;CG|Congo (Republic)|242;CD|Congo (DR)|243;CK|Cook Islands|682;CR|Costa Rica|506;CI|Côte d’Ivoire|225;HR|Croatia|385;CU|Cuba|53;CW|Curaçao|599;CY|Cyprus|357;CZ|Czech Republic|420;DK|Denmark|45;DJ|Djibouti|253;DM|Dominica|1767;DO|Dominican Republic|1809;EC|Ecuador|593;EG|Egypt|20;SV|El Salvador|503;GQ|Equatorial Guinea|240;ER|Eritrea|291;EE|Estonia|372;SZ|Eswatini|268;ET|Ethiopia|251;FK|Falkland Islands|500;FO|Faroe Islands|298;FJ|Fiji|679;FI|Finland|358;FR|France|33;GF|French Guiana|594;PF|French Polynesia|689;GA|Gabon|241;GM|Gambia|220;GE|Georgia|995;DE|Germany|49;GH|Ghana|233;GI|Gibraltar|350;GR|Greece|30;GL|Greenland|299;GD|Grenada|1473;GP|Guadeloupe|590;GU|Guam|1671;GT|Guatemala|502;GG|Guernsey|44;GN|Guinea|224;GW|Guinea-Bissau|245;GY|Guyana|592;HT|Haiti|509;HN|Honduras|504;HK|Hong Kong|852;HU|Hungary|36;IS|Iceland|354;IN|India|91;ID|Indonesia|62;IR|Iran|98;IQ|Iraq|964;IE|Ireland|353;IM|Isle of Man|44;IL|Israel|972;IT|Italy|39;JM|Jamaica|1876;JP|Japan|81;JE|Jersey|44;JO|Jordan|962;KZ|Kazakhstan|7;KE|Kenya|254;KI|Kiribati|686;XK|Kosovo|383;KW|Kuwait|965;KG|Kyrgyzstan|996;LA|Laos|856;LV|Latvia|371;LB|Lebanon|961;LS|Lesotho|266;LR|Liberia|231;LY|Libya|218;LI|Liechtenstein|423;LT|Lithuania|370;LU|Luxembourg|352;MO|Macau|853;MG|Madagascar|261;MW|Malawi|265;MY|Malaysia|60;MV|Maldives|960;ML|Mali|223;MT|Malta|356;MH|Marshall Islands|692;MQ|Martinique|596;MR|Mauritania|222;MU|Mauritius|230;YT|Mayotte|262;MX|Mexico|52;FM|Micronesia|691;MD|Moldova|373;MC|Monaco|377;MN|Mongolia|976;ME|Montenegro|382;MS|Montserrat|1664;MA|Morocco|212;MZ|Mozambique|258;MM|Myanmar|95;NA|Namibia|264;NR|Nauru|674;NP|Nepal|977;NL|Netherlands|31;NC|New Caledonia|687;NZ|New Zealand|64;NI|Nicaragua|505;NE|Niger|227;NG|Nigeria|234;NU|Niue|683;KP|North Korea|850;MK|North Macedonia|389;MP|Northern Mariana Islands|1670;NO|Norway|47;OM|Oman|968;PK|Pakistan|92;PW|Palau|680;PS|Palestine|970;PA|Panama|507;PG|Papua New Guinea|675;PY|Paraguay|595;PE|Peru|51;PH|Philippines|63;PL|Poland|48;PT|Portugal|351;PR|Puerto Rico|1787;QA|Qatar|974;RE|Réunion|262;RO|Romania|40;RU|Russia|7;RW|Rwanda|250;SH|Saint Helena|290;KN|Saint Kitts and Nevis|1869;LC|Saint Lucia|1758;PM|Saint Pierre and Miquelon|508;VC|Saint Vincent and the Grenadines|1784;WS|Samoa|685;SM|San Marino|378;ST|São Tomé and Príncipe|239;SA|Saudi Arabia|966;SN|Senegal|221;RS|Serbia|381;SC|Seychelles|248;SL|Sierra Leone|232;SG|Singapore|65;SX|Sint Maarten|1721;SK|Slovakia|421;SI|Slovenia|386;SB|Solomon Islands|677;SO|Somalia|252;ZA|South Africa|27;KR|South Korea|82;SS|South Sudan|211;ES|Spain|34;LK|Sri Lanka|94;SD|Sudan|249;SR|Suriname|597;SE|Sweden|46;CH|Switzerland|41;SY|Syria|963;TW|Taiwan|886;TJ|Tajikistan|992;TZ|Tanzania|255;TH|Thailand|66;TL|Timor-Leste|670;TG|Togo|228;TO|Tonga|676;TT|Trinidad and Tobago|1868;TN|Tunisia|216;TR|Turkey|90;TM|Turkmenistan|993;TC|Turks and Caicos Islands|1649;TV|Tuvalu|688;UG|Uganda|256;UA|Ukraine|380;AE|United Arab Emirates|971;GB|United Kingdom|44;US|United States|1;UY|Uruguay|598;VI|US Virgin Islands|1340;UZ|Uzbekistan|998;VU|Vanuatu|678;VA|Vatican City|379;VE|Venezuela|58;VN|Vietnam|84;WF|Wallis and Futuna|681;YE|Yemen|967;ZM|Zambia|260;ZW|Zimbabwe|263";
    var cc = el("cc");
    (function () {
      var list = CC.split(";").map(function (r) { var p = r.split("|"); return { iso: p[0], name: p[1], code: p[2] }; });
      list.sort(function (a, b) { return a.name.localeCompare(b.name); });
      cc.innerHTML = '<option value="">Code</option>' + list.map(function (c) { return '<option value="' + c.iso + '" data-iso="' + c.iso + '" data-code="' + c.code + '" title="' + c.name + '">' + c.name + " (+" + c.code + ")</option>"; }).join("");
    })();
    function ccShow() { var c = ccCode(), v = el("cc-val"); v.textContent = c ? "+" + c : "Code"; v.classList.toggle("empty", !c); }
    cc.addEventListener("change", ccShow);
    function setDefaultCC() {
      var lang = (navigator.languages && navigator.languages[0]) || navigator.language || "", m = lang.match(/[-_]([A-Za-z]{2})\b/);
      cc.value = "";
      if (m && cc.querySelector('option[value="' + m[1].toUpperCase() + '"]')) cc.value = m[1].toUpperCase();
      ccShow();
    }
    setDefaultCC();
    function ccCode() { var o = cc.options[cc.selectedIndex]; return o && o.dataset.code ? o.dataset.code : ""; }

    /* ---------- reference code ---------- */
    function makeRef() {
      var A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", n = new Date(), s = "", i, buf = new Uint32Array(5);
      if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(buf); else for (i = 0; i < 5; i++) buf[i] = Math.floor(Math.random() * 4294967296);
      for (i = 0; i < 5; i++) s += A.charAt(buf[i] % A.length);
      return "VEC-" + String(n.getFullYear()).slice(2) + pad(n.getMonth() + 1) + pad(n.getDate()) + "-" + s;
    }

    /* ---------- inline calendar ---------- */
    var cal = el("cal");
    function renderCal(focusIso) {
      var y = view.getFullYear(), m = view.getMonth();
      var startDow = (new Date(y, m, 1).getDay() + 6) % 7, days = daysIn(y, m);
      var canPrev = monthIdx(view) > monthIdx(today), canNext = monthIdx(view) < maxIdx;
      var focusable = focusIso || (selected && monthIdx(parseIso(selected)) === monthIdx(view) ? selected : (monthIdx(view) === monthIdx(today) ? iso(today) : iso(new Date(y, m, 1))));
      var h = '<div class="cal-head"><button type="button" class="cal-nav" data-nav="-1" aria-label="Previous month"' + (canPrev ? "" : " disabled") + '>&#8249;</button><div class="cal-title" id="cal-title" aria-live="polite">' + MONTHS[m] + " " + y + '</div><button type="button" class="cal-nav" data-nav="1" aria-label="Next month"' + (canNext ? "" : " disabled") + '>&#8250;</button></div>';
      h += '<table class="cal-grid" role="grid" aria-labelledby="cal-title"><thead><tr>' + DOW.map(function (d) { return '<th scope="col" abbr="' + d[1] + '">' + d[0] + "</th>"; }).join("") + "</tr></thead><tbody><tr>";
      var cell = 0, day, i;
      for (i = 0; i < startDow; i++) { h += '<td class="cal-pad" role="presentation"></td>'; cell++; }
      for (day = 1; day <= days; day++) {
        var d = new Date(y, m, day), id = iso(d), past = d < today, isSel = id === selected, isToday = d.getTime() === today.getTime();
        if (cell % 7 === 0 && cell > 0) h += "</tr><tr>";
        h += '<td role="gridcell" aria-selected="' + (isSel ? "true" : "false") + '"' + (past ? ' aria-disabled="true"' : "") + '><button type="button" class="cal-day' + (isToday ? " today" : "") + (isSel ? " sel" : "") + '" data-date="' + id + '" tabindex="' + (!past && id === focusable ? 0 : -1) + '"' + (past ? " disabled" : "") + (isToday ? ' aria-current="date"' : "") + ' aria-label="' + longDate(d) + (isToday ? ", today" : "") + '">' + day + "</button></td>";
        cell++;
      }
      while (cell % 7 !== 0) { h += '<td class="cal-pad" role="presentation"></td>'; cell++; }
      cal.innerHTML = h + "</tr></tbody></table>";
    }
    function focusDay(id) { var b = cal.querySelector('.cal-day[data-date="' + id + '"]'); if (b) b.focus(); }
    function gotoDate(t) {
      if (t < today || monthIdx(t) > maxIdx) return;
      view = new Date(t.getFullYear(), t.getMonth(), 1); renderCal(iso(t)); focusDay(iso(t));
    }
    function choose(id) {
      selected = id; el("bdate").value = id; el("e-date").textContent = ""; renderCal(id); renderWins(); pickText.textContent = longDate(parseIso(id)); pick.classList.add("has-value"); openCal(false); winBox.hidden = false; pick.focus();
    }
    cal.addEventListener("click", function (e) {
      var nv = e.target.closest(".cal-nav"), dy = e.target.closest(".cal-day");
      if (nv) {
        view = new Date(view.getFullYear(), view.getMonth() + (+nv.dataset.nav), 1); renderCal();
        var again = cal.querySelector('.cal-nav[data-nav="' + nv.dataset.nav + '"]'); (again && !again.disabled ? again : cal.querySelector(".cal-nav:not([disabled])")).focus();
      } else if (dy && !dy.disabled) choose(dy.dataset.date);
    });
    cal.addEventListener("keydown", function (e) {
      var b = e.target.closest(".cal-day"); if (!b) return;
      var d = parseIso(b.dataset.date), t = null, dow = (d.getDay() + 6) % 7;
      switch (e.key) {
        case "ArrowLeft": t = addDays(d, -1); break;
        case "ArrowRight": t = addDays(d, 1); break;
        case "ArrowUp": t = addDays(d, -7); break;
        case "ArrowDown": t = addDays(d, 7); break;
        case "Home": t = addDays(d, -dow); break;
        case "End": t = addDays(d, 6 - dow); break;
        case "PageUp": t = new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), daysIn(d.getFullYear(), d.getMonth() - 1))); break;
        case "PageDown": t = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), daysIn(d.getFullYear(), d.getMonth() + 1))); break;
        default: return;
      }
      e.preventDefault(); gotoDate(t);
    });

    /* ---------- time slots: VEC working hours (Asia/Karachi) shown in the visitor's own time zone ---------- */
    var TZ = (function () { try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; new Intl.DateTimeFormat("en-GB", { timeZone: z }); return z; } catch (err) { return "UTC"; } })();
    function parts(ms, tz, opts) { var o = {}; new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: tz }, opts)).formatToParts(new Date(ms)).forEach(function (p) { o[p.type] = p.value; }); return o; }
    function clock(ms, tz) { var o = parts(ms, tz, { hour: "numeric", minute: "2-digit", hour12: true }); return (+o.hour) + ":" + o.minute + " " + String(o.dayPeriod || "").toUpperCase(); }
    function localIso(ms) { var o = parts(ms, TZ, { year: "numeric", month: "2-digit", day: "2-digit" }); return o.year + "-" + o.month + "-" + o.day; }
    function slotsFor(id) {
      var base = parseIso(id), out = [], k;
      for (k = -1; k <= 1; k++) {
        var b = new Date(base.getFullYear(), base.getMonth(), base.getDate() + k);
        WINDOWS.forEach(function (w) {
          var s = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate(), w[0] - 5), e = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate(), w[1] - 5);
          if (localIso(s) === id) out.push({ s: s, e: e });
        });
      }
      return out.sort(function (x, y) { return x.s - y.s; });
    }
    function hm(ms) { var o = parts(ms, TZ, { hour: "numeric", minute: "2-digit", hourCycle: "h23" }); return { h: +o.hour % 24, m: +o.minute }; }
    function shortT(t) { return { txt: (t.h % 12 || 12) + (t.m ? ":" + pad(t.m) : ""), ap: t.h < 12 ? "AM" : "PM" }; }
    function shortLabel(s, e) { var a = shortT(hm(s)), b = shortT(hm(e)); return a.ap === b.ap ? a.txt + "–" + b.txt + " " + b.ap : a.txt + " " + a.ap + " – " + b.txt + " " + b.ap; }
    el("tzname").textContent = TZ.replace(/_/g, " ");
    function renderWins() {
      var box = el("winlist");
      if (!selected) { box.innerHTML = '<p class="hint">Select a date to see available times.</p>'; return; }
      var prevEl = f.querySelector("input[name=win]:checked"), prev = prevEl ? prevEl.dataset.s : "", h = "", free = 0;
      slotsFor(selected).forEach(function (sl, i) {
        var off = sl.s < Date.now() + 3600000, long = clock(sl.s, TZ) + " – " + clock(sl.e, TZ), label = long;
        if (!off) free++;
        h += '<label class="win' + (off ? " is-off" : "") + '"><input type="radio" name="win" value="w' + i + '" data-s="' + sl.s + '" data-e="' + sl.e + '" data-label="' + label + '" data-long="' + long + '"' + (off ? " disabled" : "") + (!off && prev === String(sl.s) ? " checked" : "") + "><span>" + label + "</span></label>";
      });
      box.innerHTML = h;
      if (free === 0) el("e-win").textContent = "No time slots remain on this date. Please choose another date."; else if (el("e-win").textContent.indexOf("No time slots") === 0) el("e-win").textContent = "";
    }
    renderCal(); renderWins();

    /* ---------- date, then time: each step opens when the previous is done ---------- */
    var pick = el("datePick"), pickText = el("datePickText"), winBox = f.querySelector(".when-win");
    function openCal(o) { cal.hidden = !o; pick.setAttribute("aria-expanded", o ? "true" : "false"); }
    pick.addEventListener("click", function () { openCal(cal.hidden); });
    cal.setAttribute("role", "group"); cal.setAttribute("aria-label", "Choose a date");
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !cal.hidden) { openCal(false); pick.focus(); } });

    /* ---------- notes counter ---------- */
    var notes = el("notes");
    function count() { el("notes-count").textContent = notes.value.length + " / 600"; }
    notes.addEventListener("input", count);

    /* ---------- validation ---------- */
    function setErr(id, msg, ctl) { el("e-" + id).textContent = msg; if (ctl) ctl.setAttribute("aria-invalid", msg ? "true" : "false"); }
    function val(id) { return el(id).value.trim(); }
    function validate() {
      var bad = null;
      function flag(ok, id, msg, ctl, focusEl) { setErr(id, ok ? "" : msg, ctl); if (!ok && !bad) bad = focusEl || ctl; }
      flag(!!val("name"), "name", "Please enter your full name.", el("name"));
      flag(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val("email")), "email", "Please enter a valid email address.", el("email"));
      var nat = val("phone").replace(/\D/g, "").replace(/^0+/, "");
      flag(!!ccCode() && /^[\d\s\-()]+$/.test(val("phone")) && nat.length >= 6 && nat.length <= 12, "phone", ccCode() ? "Please enter a valid phone number." : "Please choose your country code.", el("phone"), ccCode() ? el("phone") : cc);
      flag(!!val("country"), "country", "Please enter your country.", el("country"));
      flag(!!val("city"), "city", "Please enter your city.", el("city"));
      flag(!!f.querySelector("input[name=svc]:checked"), "svc", "Please select at least one service.", null, f.querySelector("input[name=svc]"));
      flag(!!val("dest"), "dest", "Please select a study destination.", el("dest"));
      flag(!!val("stage"), "stage", "Please select your current stage.", el("stage"));
      flag(!!f.querySelector("input[name=cm]:checked"), "cm", "Please choose how you would like to be contacted.", null, f.querySelector("input[name=cm]"));
      var dOk = !!selected && parseIso(selected) >= today;
      if (!dOk) openCal(true);
      flag(dOk, "date", selected ? "Please choose today’s date or a later date." : "Please choose a date for your consultation.", null, pick);
      flag(!!f.querySelector("input[name=win]:checked"), "win", "Please choose a time window.", null, f.querySelector("input[name=win]:not([disabled])"));
      return bad;
    }
    function clearFor(t) {
      var map = { name: "name", email: "email", phone: "phone", dest: "dest", stage: "stage" };
      if (map[t.id] && t.getAttribute("aria-invalid") === "true") { setErr(map[t.id], "", t); }
      if (t.id === "cc") setErr("phone", "", el("phone")); if (t.name === "svc") setErr("svc", ""); if (t.name === "cm") setErr("cm", ""); if (t.name === "win") setErr("win", "");
    }
    f.addEventListener("input", function (e) { clearFor(e.target); });
    f.addEventListener("change", function (e) { clearFor(e.target); });

    /* ---------- messages ---------- */
    function collect(ref) {
      var win = f.querySelector("input[name=win]:checked"), d = parseIso(selected), s = +win.dataset.s, e = +win.dataset.e, label = win.dataset.long, shortL = win.dataset.label;
      var vec = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(s)) + ", " + clock(s, "Asia/Karachi") + " – " + clock(e, "Asia/Karachi") + " (Asia/Karachi)";
      return {
        ref: ref, name: val("name"), email: val("email"), cc: ccCode(), phone: "+" + ccCode() + " " + val("phone").replace(/^0+/, "").trim(), country: val("country"), city: val("city"),
        services: [].slice.call(f.querySelectorAll("input[name=svc]:checked")).map(function (x) { return x.value; }),
        dest: val("dest"), stage: val("stage"), cm: f.querySelector("input[name=cm]:checked").value,
        date: selected, dateText: longDate(d), winText: label + " (" + TZ + ")", tz: TZ, vec: vec,
        when: longDate(d) + ", " + label + " (" + TZ + ")", whenShort: longDate(d) + ", " + shortL,
        notes: val("notes")
      };
    }
    function summary(d) {
      return "Hello VEC Consultants, I would like to request a free consultation.\nBooking reference: " + d.ref + "\nName: " + d.name + "\nEmail: " + d.email + "\nPhone / WhatsApp: " + d.phone + "\nCountry: " + d.country + "\nCity: " + d.city +
        "\nServices: " + d.services.join(", ") + "\nStudy destination: " + d.dest + "\nCurrent stage: " + d.stage + "\nPreferred contact method: " + d.cm +
        "\nPreferred date and time: " + d.when + "\nNotes: " + (d.notes || "None");
    }
    function waNumber(code) { return code === "92" ? NUM.pk : NUM.it; }
    function fallbackLinks(d) {
      var t = summary(d);
      return '<div class="row"><a class="btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + waNumber(d.cc) + "?text=" + encodeURIComponent(t) + '">Send via WhatsApp</a>' +
        '<a class="btn o" href="mailto:info@thevecconsultants.com?subject=' + encodeURIComponent("Free consultation request " + d.ref) + "&body=" + encodeURIComponent(t) + '">Send by Email</a></div>';
    }
    function confirmHtml(d) {
      var wa = "https://wa.me/" + waNumber(d.cc) + "?text=" + encodeURIComponent("Hello VEC Consultants, my name is " + d.name + " and my booking reference is " + d.ref + ". I would like to share documents for my consultation.");
      var mail = "mailto:info@thevecconsultants.com?subject=" + encodeURIComponent("Documents for booking " + d.ref) + "&body=" + encodeURIComponent("Name: " + d.name + "\nBooking reference: " + d.ref + "\n\nPlease find my documents attached.");
      return "<h3>Thank you for your booking request, " + esc(d.name) + ".</h3>" +
        '<p class="ref">Your booking reference is: <strong>' + d.ref + "</strong></p>" +
        "<p>Preferred date and time: " + esc(d.whenShort) + ".</p>" +
        "<p>We will contact you to confirm your appointment. No consultation is booked until it has been confirmed with you.</p>" +
        "<p>If you wish to share any documents relevant to your consultation, you may send them via WhatsApp quoting your reference number.</p>" +
        '<div class="row"><a class="btn" target="_blank" rel="noopener noreferrer" href="' + wa + '">Continue on WhatsApp</a><a class="btn o" href="' + mail + '">Send by Email</a></div>';
    }
    function show(html) { done.hidden = false; done.innerHTML = html; done.scrollIntoView({ block: "center" }); done.tabIndex = -1; done.focus(); }
    function resetAll() { f.reset(); setDefaultCC(); selected = ""; pickText.textContent = "Select a date"; pick.classList.remove("has-value"); openCal(false); winBox.hidden = true; view = new Date(today.getFullYear(), today.getMonth(), 1); renderCal(); renderWins(); count(); }

    /* ---------- submit ---------- */
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var bad = validate();
      if (bad) { bad.focus(); return; }
      if (el("botcheck").checked) return; /* spam trap */
      var d = collect(makeRef());
      el("h_booking_reference").value = d.ref; el("h_preferred_date").value = d.date; el("h_preferred_time_window").value = d.winText;
      el("h_preferred_consultation_time").value = d.when; el("h_study_destination").value = d.dest; el("h_contact_method").value = d.cm;
      if (!live) {
        show("<h3>Your request is ready to send</h3><p>Nothing has been sent yet and no consultation is booked. Please send the prepared message below, which includes your reference " + d.ref + "; we’ll respond to confirm a time.</p>" + fallbackLinks(d));
        return;
      }
      busy = true; btn.disabled = true; btn.setAttribute("aria-busy", "true"); btn.textContent = "Sending request…";
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          access_key: cfg.WEB3FORMS_KEY,
          subject: "New consultation request — " + d.ref + " — " + d.name,
          from_name: "VEC Consultants website",
          name: d.name, email: d.email, phone: d.phone, country: d.country, city: d.city,
          services_required: d.services.join(", "), current_stage: d.stage,
          booking_reference: d.ref, preferred_date: d.date, preferred_time_window: d.winText,
          preferred_consultation_time: d.when, study_destination: d.dest, contact_method: d.cm,
          visitor_time_zone: d.tz, vec_time_asia_karachi: d.vec,
          message: d.notes || "No additional notes provided."
        })
      }).then(function (r) {
        return r.json().then(function (j) { return r.ok && j.success; });
      }).then(function (ok) {
        if (!ok) throw new Error("not delivered");
        resetAll();
        show(confirmHtml(d));
      }).catch(function () {
        show("<h3>We couldn’t send your request automatically</h3><p>Nothing has been delivered. Please send your details using one of the options below.</p>" + fallbackLinks(d));
      }).then(function () {
        busy = false; btn.disabled = false; btn.removeAttribute("aria-busy"); btn.textContent = live ? "Send My Request" : "Prepare My Request";
      });
    });
  }
  (function () {
    var w = $("#wa"), pan = $("#waPanel"); if (!w) return;
    var last = window.scrollY, away = false;
    function set(v) { if (v !== away) { away = v; w.classList.toggle("wa-away", v); } }
    window.addEventListener("scroll", function () {
      var y = window.scrollY, d = y - last;
      if (Math.abs(d) < 8) return;
      last = y;
      if (pan && getComputedStyle(pan).display !== "none" && !pan.hidden) { set(false); return; }
      var nearTop = y < 240, nearEnd = document.documentElement.scrollHeight - (y + window.innerHeight) < 280;
      set(d > 0 && !nearTop && !nearEnd);
    }, { passive: true });
    w.addEventListener("focusin", function () { set(false); });
  })();
})();

/* services accordion (progressive enhancement) */
(function(){var d=document;d.documentElement.classList.add('js');
d.querySelectorAll('.pn .svc').forEach(function(s){var h=s.querySelector('h3');if(!h)return;
var b=d.createElement('button');b.type='button';b.className='svc-toggle';while(h.firstChild)b.appendChild(h.firstChild);h.appendChild(b);b.setAttribute('aria-expanded','false');
function t(){var o=s.classList.toggle('open');b.setAttribute('aria-expanded',o)}
h.addEventListener('click',t)})})();
