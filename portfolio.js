/* Portfólio: filtros, lista que abre a ficha e linha do tempo. Sem JavaScript, todas as fichas ficam visíveis. */
(() => {
  const S = window.SITE || {};
  const fichas = document.querySelector(".port-fichas");
  const botoes = [...document.querySelectorAll(".obra-botao")];
  const obras = [...document.querySelectorAll(".obra")];
  const filtros = [...document.querySelectorAll(".filtro")];
  const largo = matchMedia("(min-width: 901px)");

  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Vídeo da ficha: toca sem som quando a obra abre, pausa quando sai
  function videos(id) {
    obras.forEach((o) => {
      const v = o.querySelector("video");
      if (!v) return;
      if (o.dataset.obra === id && largo.matches && !reduzir) { v.preload = "auto"; v.play().catch(() => {}); }
      else v.pause();
    });
  }

  // Troca entre os vídeos da mesma ficha (ex.: DUX, obra e pronta)
  document.querySelectorAll(".obra-video-troca").forEach((g) => {
    const fig = g.closest(".obra-video"), v = fig.querySelector("video"), leg = fig.querySelector("figcaption");
    g.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      v.src = b.dataset.src; v.poster = b.dataset.poster;
      v.setAttribute("aria-label", b.dataset.alt); leg.textContent = b.dataset.legenda;
      v.play().catch(() => {});
    }));
  });

  function abrir(id, rolar) {
    obras.forEach((o) => o.classList.toggle("ativa", o.dataset.obra === id));
    videos(id);
    botoes.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.obra === id)));
    if (rolar) {
      const alvo = largo.matches ? document.querySelector(".port-explorar") : document.getElementById("obra-" + id);
      alvo && alvo.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    }
  }

  function filtrar(f) {
    filtros.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filtro === f)));
    const passa = (el) => f === "todas" || el.dataset.tipo === f || el.dataset.situacao === f;
    botoes.forEach((b) => { b.parentElement.hidden = !passa(b.parentElement); });
    obras.forEach((o) => { o.hidden = !passa(o); });
    const atual = obras.find((o) => o.classList.contains("ativa"));
    if (!atual || atual.hidden) { const prim = obras.find((o) => !o.hidden); prim && abrir(prim.dataset.obra); }
  }

  if (fichas) {
    fichas.classList.add("interativo");
    const inicial = (location.hash.match(/^#obra-(.+)$/) || [])[1];
    abrir(obras.some((o) => o.dataset.obra === inicial) ? inicial : obras[0].dataset.obra);
    botoes.forEach((b) => b.addEventListener("click", () => abrir(b.dataset.obra)));
    // card da linha do tempo abre a ficha correspondente
    document.querySelectorAll(".tempo-obra").forEach((a) => a.addEventListener("click", (e) => {
      e.preventDefault(); filtrar("todas"); abrir(a.dataset.obra, true);
      history.replaceState(null, "", "#obra-" + a.dataset.obra);
    }));
    filtros.forEach((b) => b.addEventListener("click", () => filtrar(b.dataset.filtro)));
    // setas para percorrer a lista
    document.querySelector(".port-lista")?.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      const vis = botoes.filter((b) => !b.parentElement.hidden);
      const i = vis.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const prox = vis[(i + (e.key === "ArrowDown" ? 1 : -1) + vis.length) % vis.length];
      prox.focus(); abrir(prox.dataset.obra);
    });
  }

  // Linha do tempo: clicar no ano mostra as obras daquele ano
  const tempo = document.querySelector(".tempo");
  if (tempo) {
    const anos = [...tempo.querySelectorAll(".tempo-ano")];
    const paineis = [...tempo.querySelectorAll(".tempo-painel")];
    const cheio = tempo.querySelector(".tempo-trilho-cheio");
    const passos = [...tempo.querySelectorAll(".tempo-passo")];
    const fmt = (n) => Math.round(n).toLocaleString("pt-BR");
    let atual = -1, visto = false;

    paineis.forEach((p) => p.querySelectorAll(".tempo-obra-item").forEach((li, i) => li.style.setProperty("--i", i)));

    function contar(p) {
      p.querySelectorAll("[data-m2]").forEach((el) => {
        const alvo = +el.dataset.m2;
        if (reduzir) { el.textContent = fmt(alvo); return; }
        const t0 = performance.now(), dur = 900;
        const passo = (t) => {
          const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          el.textContent = fmt(alvo * e);
          if (k < 1) requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      });
    }

    function ir(i, foco) {
      i = Math.max(0, Math.min(anos.length - 1, i));
      const dir = i < atual ? "vai-esq" : "vai-dir";
      atual = i;
      anos.forEach((b, k) => { b.setAttribute("aria-pressed", String(k === i)); b.classList.toggle("passou", k < i); });
      cheio && cheio.style.setProperty("--cheio", visto ? anos[i].dataset.x + "%" : "0%");
      paineis.forEach((p, k) => {
        p.classList.remove("ativa", "vai-esq", "vai-dir");
        if (k === i) { void p.offsetWidth; p.classList.add("ativa", dir); contar(p); }
      });
      passos[0].disabled = i === 0; passos[1].disabled = i === anos.length - 1;
      if (foco) anos[i].focus();
      const tr = tempo.querySelector(".tempo-trilho"), li = anos[i].parentElement;
      if (tr.scrollWidth > tr.clientWidth) tr.scrollTo({ left: li.offsetLeft - (tr.clientWidth - li.offsetWidth) / 2, behavior: reduzir ? "auto" : "smooth" });
    }

    tempo.classList.add("interativo");
    anos.forEach((b, k) => b.addEventListener("click", () => ir(k)));
    passos.forEach((b) => b.addEventListener("click", () => ir(atual + +b.dataset.passo)));
    tempo.querySelector(".tempo-anos").addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); ir(atual + 1, true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); ir(atual - 1, true); }
    });
    // a régua se preenche quando a seção entra na tela
    new IntersectionObserver((ents, obs) => {
      if (!ents[0].isIntersecting) return;
      visto = true; obs.disconnect();
      cheio && cheio.style.setProperty("--cheio", anos[atual].dataset.x + "%");
      contar(paineis[atual]);
    }, { threshold: 0.35 }).observe(tempo);
    ir(0);
  }

  // WhatsApp
  if (S.whatsapp) {
    const num = String(S.whatsapp.numero || "").replace(/\D/g, "");
    const msg = "Olá, Elisa. Vi o portfólio de Built-to-Suit e gostaria de agendar uma conversa.";
    const url = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    document.querySelectorAll("[data-whats]").forEach((a) => { a.href = url; a.target = "_blank"; a.rel = "noopener"; });
  }

})();
