/* Reels a person posted, and what they earn. Preview only: everything stays in this browser until there is a real backend.
   The rates and rules come from the Earn Kinscoins page in the Kinsppl app. */
(function () {
  var STEP = 1000, COINS = 50, PER_DOLLAR = 10, REVIEW = "2 to 3 business days", KEY = "kinship_reels_v1";
  var EXAMPLES = [
    { id: "e1", status: "approved", views: 5400, at: "2026-11-02" },
    { id: "e2", status: "approved", views: 2300, at: "2026-11-09" },
    { id: "e3", status: "review", views: 0, at: "2026-11-14" }
  ];
  var ART = ["#3a2a8a,#0b0a2e", "#0f5a56,#031a1d", "#7a2a4d,#1d0b16"];
  var COIN = document.getElementById("coin").innerHTML;
  var $ = function (id) { return document.getElementById(id); };
  var num = function (n) { return n.toLocaleString("en-CA"); };
  var plural = function (n, w) { return num(n) + " " + w + (n === 1 ? "" : "s"); };
  var cad = function (coins) { return "$" + (coins / PER_DOLLAR).toFixed(2); };
  var day = function (d) { return new Date(d + "T12:00:00").toLocaleDateString("en-CA", { month: "short", day: "numeric" }); };
  var earned = function (r) { return r.status === "approved" ? Math.floor(r.views / STEP) * COINS : 0; };
  var toNext = function (r) { return STEP - (r.views % STEP); };
  var reels = EXAMPLES, open = null;
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(saved)) reels = saved; } catch (e) { /* blocked: show the examples */ }
  function save(next) { reels = next; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (e) { /* kept for this visit */ } paint(); }

  function parse(text) {
    var m = text.trim().match(/^(?:https?:\/\/)?(?:www\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(reels?|p)\/([A-Za-z0-9_-]+)/i);
    return m ? { kind: m[1].toLowerCase() === "p" ? "p" : "reel", code: m[2] } : null;
  }

  function paint() {
    var ok = reels.filter(function (r) { return r.status === "approved"; });
    var waiting = reels.length - ok.length;
    var views = ok.reduce(function (s, r) { return s + r.views; }, 0);
    var coins = ok.reduce(function (s, r) { return s + earned(r); }, 0);
    $("stats").innerHTML = [
      ["Total views", num(views), ok.length + " approved, " + waiting + " in review"],
      ["Kinscoins earned", num(coins), COINS + " per " + num(STEP) + " views"],
      ["Ready to use", num(coins), "None used yet"],
      ["Worth", cad(coins), "Off an experience"]
    ].map(function (s) { return "<div><dt>" + s[0] + "</dt><dd>" + s[1] + "</dd><p>" + s[2] + "</p></div>"; }).join("");

    Array.prototype.forEach.call(document.querySelectorAll(".reel"), function (n) { n.remove(); });
    reels.forEach(function (r, i) {
      var b = document.createElement("button"), good = r.status === "approved";
      b.type = "button"; b.className = "reel"; b.style.background = "linear-gradient(160deg," + ART[i % 3] + ")";
      b.setAttribute("aria-label", "Open reel " + (i + 1) + (good ? ", " + num(r.views) + " views" : ", in review"));
      b.innerHTML = '<span class="hd"><span class="day">' + day(r.at) + '</span><span class="chip">' + (good ? "Approved" : "In review") + '</span></span><span class="play" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.500v15l12.500-7.500z"/></svg></span><span class="ft">' +
        (good ? '<span><span class="v">' + num(r.views) + '</span>views</span><span class="chip">' + COIN + "+" + num(earned(r)) + "</span>" : "Reviews take " + REVIEW + ".") + "</span>";
      b.onclick = function () { show(r, i); };
      $("gal").appendChild(b);
    });

    var top = Math.max.apply(null, [1].concat(ok.map(function (r) { return r.views; })));
    var near = ok.slice().sort(function (a, b) { return toNext(a) - toNext(b); })[0];
    $("value").innerHTML = ok.length ? "<h2>From views to value</h2><div class='card val'>" + ok.map(function (r) {
      return "<div class='vr'><p class='vt'><b>Reel " + (reels.indexOf(r) + 1) + "</b><span class='mut'>" + num(r.views) + " views = <b>" + plural(earned(r), "Kinscoin") + "</b></span></p><div class='vb'><i style='width:" + Math.max(2, r.views / top * 100) + "%'></i></div></div>";
    }).join("") + "<div class='tot'><p><b>" + plural(coins, "Kinscoin") + " = " + cad(coins) + " off</b></p><p class='mut'>" + num(toNext(near)) + " more views on Reel " + (reels.indexOf(near) + 1) + " earns " + COINS + " more.</p><p><a class='plain' href='https://coin.kinsppl.com/'>See your Kinscoins</a></p></div></div>" : "";
  }

  function show(r, i) {
    open = r; $("st").textContent = "Reel " + (i + 1);
    var body = $("sb"); body.innerHTML = "";
    if (r.code) {
      var f = document.createElement("iframe"); f.title = "Your reel"; f.allowFullscreen = true;
      f.src = "https://www.instagram.com/" + (r.kind === "p" ? "p" : "reel") + "/" + encodeURIComponent(r.code) + "/embed"; body.appendChild(f);
    }
    var p = document.createElement("p");
    p.textContent = r.status === "approved" ? num(r.views) + " views = " + plural(earned(r), "Kinscoin") + " = " + cad(earned(r)) + " off" :
      r.code ? "Saved in this browser only. When reviews open, they take " + REVIEW + "." : "In review. Views count once it is approved.";
    body.appendChild(p);
    if (!r.code) { var q = document.createElement("p"); q.className = "mut small"; q.textContent = "This is an example reel."; body.appendChild(q); }
    $("sheet").showModal(); $("sheet").focus({ preventScroll: true }); document.body.style.overflow = "hidden";
  }
  $("sheet").addEventListener("close", function () { $("sb").innerHTML = ""; document.body.style.overflow = ""; });
  $("sheet").addEventListener("click", function (e) { if (e.target === $("sheet")) { var b = $("sheet").getBoundingClientRect(); if (e.clientY < b.top || e.clientY > b.bottom || e.clientX < b.left || e.clientX > b.right) $("sheet").close(); } });
  $("cl").onclick = function () { $("sheet").close(); };
  $("rm").onclick = function () { save(reels.filter(function (r) { return r !== open; })); $("sheet").close(); };

  function say(text, bad) { $("msg").textContent = text; $("msg").className = "small " + (bad ? "bad" : "mut"); $("msg").hidden = !text; }
  $("url").oninput = function () { say(""); };
  $("add").onsubmit = function (e) {
    e.preventDefault();
    var link = parse($("url").value);
    if (!link) return say("That is not an Instagram reel link.", true);
    if (reels.some(function (r) { return r.code === link.code; })) return say("You already added that reel.", true);
    var now = new Date(), two = function (n) { return (n < 10 ? "0" : "") + n; };
    save(reels.concat({ id: "r" + now.getTime(), kind: link.kind, code: link.code, status: "review", views: 0, at: now.getFullYear() + "-" + two(now.getMonth() + 1) + "-" + two(now.getDate()) }));
    $("url").value = ""; say("Saved in this browser.");
  };
  paint();
})();
