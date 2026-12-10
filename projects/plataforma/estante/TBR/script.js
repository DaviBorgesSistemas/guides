(function () {
  var KEY = "frasco-leitura-v1";
  var SEED = [
    ["2001: Uma Odisseia no Espaço", "Arthur C. Clarke", "Kindle"],
    ["Artemis", "Andy Weir", "Kindle"],
    ["Blade Runner", "Philip K. Dick", "Kindle"],
    ["A Cantiga dos Pássaros e das Serpentes", "Suzanne Collins", "Kindle"],
    ["Competente o Suficiente", "", "Kindle"],
    ["The Complete Sherlock Holmes", "Arthur Conan Doyle", "Kindle"],
    ["Coração de Aço", "Brandon Sanderson", "Kindle"],
    ["Count Zero", "William Gibson", "Kindle"],
    ["Devoradores de Estrelas", "Andy Weir", "Kindle"],
    ["Drácula", "Bram Stoker", "Kindle"],
    ["Em Chamas", "Suzanne Collins", "Kindle"],
    ["O Enigma de Andrômeda", "Michael Crichton", "Kindle"],
    ["A Esperança", "Suzanne Collins", "Kindle"],
    ["Este Mundo Tenebroso, Parte 2", "Frank Peretti", "Kindle"],
    ["O Físico", "Noah Gordon", "Kindle"],
    ["Flores para Algernon", "Daniel Keyes", "Kindle"],
    ["Forrest Gump", "Winston Groom", "Kindle"],
    ["A Ilha Misteriosa", "Júlio Verne", "Kindle"],
    ["Jerusalém (Operação Cavalo de Troia 1)", "J. J. Benítez", "Kindle"],
    ["O Jesus que as mulheres viram", "Rebecca McLaughlin", "Kindle"],
    ["Jogos Vorazes", "Suzanne Collins", "Kindle"],
    ["Kalevala", "Elias Lönnrot", "Kindle"],
    ["Laranja Mecânica", "Anthony Burgess", "Kindle"],
    ["The Horse and His Boy", "C. S. Lewis", "Kindle"],
    ["The Last Battle", "C. S. Lewis", "Kindle"],
    ["The Lion, the Witch and the Wardrobe", "C. S. Lewis", "Kindle"],
    ["The Magician's Nephew", "C. S. Lewis", "Kindle"],
    ["Prince Caspian", "C. S. Lewis", "Kindle"],
    ["The Silver Chair", "C. S. Lewis", "Kindle"],
    ["The Voyage of the Dawn Treader", "C. S. Lewis", "Kindle"],
    ["A Mão Esquerda da Escuridão", "Ursula K. Le Guin", "Kindle"],
    ["Matéria Escura", "Blake Crouch", "Kindle"],
    ["Mona Lisa Overdrive", "William Gibson", "Kindle"],
    ["Neuromancer", "William Gibson", "Kindle"],
    ["Nós", "Ievguêni Zamiátin", "Kindle"],
    ["O Vermelho e o Negro", "Stendhal", "Kindle"],
    ["O Planeta dos Macacos", "Pierre Boulle", "Kindle"],
    ["A Revolta de Atlas", "Ayn Rand", "Kindle"],
    ["Robinson Crusoé (Edição Comentada e Ilustrada)", "Daniel Defoe", "Kindle"],
    ["Ruídos de Outro Mundo", "Christopher Paolini", "Kindle"],
    ["Seus recortes", "", "Kindle"],
    ["Tin Whistle", "", "Kindle"],
    ["O Último Papa", "Malachi Martin", "Kindle"],
    ["Wayne de Gotham", "Tracy Hickman", "Kindle"]
  ];
  var SCOPE_NAME = { all: "tudo", TBR: "TBR", Kindle: "Kindle", Meu: "adicionados" };

  var state = { books: [], scope: "all", lastId: null, v: 2 };
  var busy = false, slipCount = -1;

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var s = JSON.parse(raw); if (s && s.books) {
        var seen = {};
        s.books = s.books.filter(function (b) {
          if (b.src === "TBR") return false;
          var k = b.title.trim().toLowerCase();
          if (seen[k]) return false;
          seen[k] = true; return true;
        });
        s.scope = "all";
        if (!s.v || s.v < 2) {
          s.books.push({ id: "m-recortes", title: "Seus recortes", author: "", src: "Kindle", read: false });
          s.v = 2;
        }
        state = s; return;
      } }
    } catch (e) {}
    state.books = SEED.map(function (b, i) { return { id: "s" + i, title: b[0], author: b[1], src: b[2], read: false }; });
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  var $ = function (id) { return document.getElementById(id); };
  function inScope(b) { return state.scope === "all" || b.src === state.scope; }
  function pool() { return state.books.filter(function (b) { return !b.read && inScope(b); }); }

  function renderJar() {
    var n = pool().length, g = $("slips"), shown = Math.min(n, 30), out = "";
    var colors = ["var(--slip1)", "var(--slip2)", "var(--slip3)", "var(--slip4)", "var(--slip5)"];
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < shown; i++) {
      var row = Math.floor(i / 5), col = i % 5;
      var x = 46 + col * 30 + (rnd() * 12 - 6), y = 238 - row * 14 + (rnd() * 6 - 3), r = rnd() * 56 - 28;
      out += '<rect x="' + (x - 22).toFixed(1) + '" y="' + y.toFixed(1) + '" width="46" height="12" rx="2" fill="' + colors[i % 5] +
             '" stroke="var(--glass-edge)" stroke-width="1" class="slip" style="transform:rotate(' + r.toFixed(0) + 'deg)"/>';
    }
    if (shown !== slipCount) { g.innerHTML = out; slipCount = shown; }
    $("count").textContent = n === 0 ? "Frasco vazio. Adicione livros ou desmarque algum lido."
      : n + (n === 1 ? " livro" : " livros") + " no frasco";
    $("draw").disabled = n === 0 || busy;
    var total = state.books.length, read = state.books.filter(function (b) { return b.read; }).length;
    $("totals").textContent = read + " de " + total + " lidos";
  }

  function renderList() {
    var ul = $("list");
    var items = state.books.filter(inScope).slice().sort(function (a, b) { return (a.read ? 1 : 0) - (b.read ? 1 : 0); });
    if (!items.length) { ul.innerHTML = '<li class="empty">Nenhum livro aqui ainda.</li>'; return; }
    ul.innerHTML = "";
    items.forEach(function (b) {
      var li = document.createElement("li");
      if (b.read) li.className = "done";
      var cb = document.createElement("input");
      cb.type = "checkbox"; cb.className = "tick"; cb.checked = b.read; cb.id = "chk-" + b.id;
      cb.setAttribute("aria-label", "Marcar " + b.title + " como lido");
      cb.addEventListener("change", function () { b.read = cb.checked; save(); render(); });
      var meta = document.createElement("div"); meta.className = "meta";
      var t = document.createElement("div"); t.className = "t"; t.textContent = b.title;
      meta.appendChild(t);
      if (b.author) { var a = document.createElement("div"); a.className = "a"; a.textContent = b.author; meta.appendChild(a); }
      var tag = document.createElement("span"); tag.className = "tag"; tag.textContent = b.src === "Meu" ? "Meu" : b.src;
      var del = document.createElement("button");
      del.className = "icon-btn"; del.type = "button"; del.textContent = "✕"; del.setAttribute("aria-label", "Remover " + b.title);
      del.addEventListener("click", function () {
        state.books = state.books.filter(function (x) { return x.id !== b.id; }); save(); render();
      });
      li.appendChild(cb); li.appendChild(meta); li.appendChild(tag); li.appendChild(del);
      ul.appendChild(li);
    });
  }

  function render() { renderJar(); renderList(); }

  function showPick(b, rolling) {
    var el = $("pick");
    el.hidden = false;
    el.className = "pick " + (rolling ? "rolling" : "landed");
    el.innerHTML = "";
    var eb = document.createElement("div"); eb.className = "eyebrow"; eb.textContent = rolling ? "Sorteando…" : "Sua próxima leitura";
    var ti = document.createElement("div"); ti.className = "title"; ti.textContent = b.title;
    el.appendChild(eb); el.appendChild(ti);
    if (b.author && !rolling) { var au = document.createElement("div"); au.className = "author"; au.textContent = b.author; el.appendChild(au); }
    if (!rolling) {
      var ac = document.createElement("div"); ac.className = "actions";
      var again = document.createElement("button"); again.className = "btn ghost"; again.type = "button"; again.textContent = "Sortear de novo";
      again.addEventListener("click", draw);
      var done = document.createElement("button"); done.className = "btn ghost"; done.type = "button"; done.textContent = "Já li este";
      done.addEventListener("click", function () { b.read = true; save(); el.hidden = true; render(); });
      var rem = document.createElement("button"); rem.className = "btn ghost"; rem.type = "button"; rem.textContent = "Retirar livro";
      rem.addEventListener("click", function () { askRemove(b); });
      ac.appendChild(again); ac.appendChild(done); ac.appendChild(rem); el.appendChild(ac);
    }
  }

  var pendingRemove = null, lastFocus = null;
  function askRemove(b) {
    pendingRemove = b; lastFocus = document.activeElement;
    $("cText").textContent = "“" + b.title + "” sai do frasco e da estante.";
    $("confirm").hidden = false; $("cCancel").focus();
  }
  function closeConfirm() {
    $("confirm").hidden = true; pendingRemove = null;
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  function shuffleSlips(settle) {
    var els = document.querySelectorAll("#slips .slip");
    for (var i = 0; i < els.length; i++) {
      var dx, dy, rot;
      if (settle) {
        dx = Math.random() * 28 - 14; dy = -Math.random() * 6; rot = Math.random() * 80 - 40;
      } else {
        dx = Math.random() * 70 - 35; dy = -Math.random() * 90; rot = Math.random() * 200 - 100;
      }
      els[i].style.transform = "translate(" + dx.toFixed(0) + "px," + dy.toFixed(0) + "px) rotate(" + rot.toFixed(0) + "deg)";
    }
  }

  function draw() {
    if (busy) return;
    var p = pool(); if (!p.length) return;
    var cands = p.length > 1 ? p.filter(function (b) { return b.id !== state.lastId; }) : p;
    var chosen = cands[Math.floor(Math.random() * cands.length)];
    busy = true; $("draw").disabled = true;
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var jar = $("jarGroup");
    jar.classList.remove("shaking"); void jar.getBoundingClientRect(); jar.classList.add("shaking");
    var ticks = 0, timer = setInterval(function () {
      showPick(p[Math.floor(Math.random() * p.length)], true); ticks++;
      shuffleSlips(false);
    }, 90);
    setTimeout(function () {
      clearInterval(timer); jar.classList.remove("shaking"); shuffleSlips(true);
      state.lastId = chosen.id; save(); busy = false;
      showPick(chosen, false); renderJar();
      $("pick").scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" });
    }, reduce ? 50 : 1100);
  }

  $("draw").addEventListener("click", draw);
  function bindToggle(btnId, panelId, openText, closeText, focusId) {
    var btn = $(btnId), panel = $(panelId);
    btn.addEventListener("click", function () {
      var show = panel.hidden;
      panel.hidden = !show;
      panel.classList.toggle("enter", show);
      btn.setAttribute("aria-expanded", show ? "true" : "false");
      btn.textContent = show ? closeText : openText;
      if (show) {
        if (focusId) $(focusId).focus();
        else panel.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
  bindToggle("toggleShelf", "shelf", "Ver estante", "Esconder estante", null);
  bindToggle("toggleAdd", "addForm", "Adicionar livro", "Fechar", "newTitle");
  $("cCancel").addEventListener("click", closeConfirm);
  $("confirm").addEventListener("click", function (e) { if (e.target === $("confirm")) closeConfirm(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("confirm").hidden) closeConfirm(); });
  $("cOk").addEventListener("click", function () {
    var b = pendingRemove; if (!b) return;
    state.books = state.books.filter(function (x) { return x.id !== b.id; });
    if (state.lastId === b.id) state.lastId = null;
    save(); $("pick").hidden = true; lastFocus = null; closeConfirm(); render();
  });
  document.querySelectorAll(".chip").forEach(function (c) {
    c.addEventListener("click", function () {
      state.scope = c.getAttribute("data-scope"); save();
      document.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === c ? "true" : "false"); });
      $("pick").hidden = true; render();
    });
  });
  $("addForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var t = $("newTitle").value.trim(); if (!t) return;
    var key = t.toLowerCase();
    if (state.books.some(function (b) { return b.title.trim().toLowerCase() === key; })) {
      $("newTitle").setCustomValidity("Este livro já está na lista.");
      $("newTitle").reportValidity();
      return;
    }
    state.books.unshift({ id: "u" + Date.now(), title: t, author: $("newAuthor").value.trim(), src: "Meu", read: false });
    $("newTitle").value = ""; $("newAuthor").value = ""; save(); render();
  });

  $("newTitle").addEventListener("input", function () { this.setCustomValidity(""); });
  load();
  document.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-scope") === state.scope ? "true" : "false"); });
  render();
})();
