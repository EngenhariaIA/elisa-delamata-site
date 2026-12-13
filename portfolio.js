/* Portfólio: filtros, lista que abre a ficha e linha do tempo. Sem JavaScript, todas as fichas ficam visíveis. */
(() => {
  const S = window.SITE || {};
  const fichas = document.querySelector(".port-fichas");
  const botoes = [...document.querySelectorAll(".obra-botao")];
  const obras = [...document.querySelectorAll(".obra")];
  const marcos = [...document.querySelectorAll(".marco")];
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
    marcos.forEach((m) => m.classList.toggle("ativa", m.dataset.obra === id));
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
    marcos.forEach((m) => m.addEventListener("click", () => { filtrar("todas"); abrir(m.dataset.obra, true); }));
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

  // WhatsApp
  if (S.whatsapp) {
    const num = String(S.whatsapp.numero || "").replace(/\D/g, "");
    const msg = "Olá, Elisa. Vi o portfólio de Built-to-Suit e gostaria de agendar uma conversa.";
    const url = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
    document.querySelectorAll("[data-whats]").forEach((a) => { a.href = url; a.target = "_blank"; a.rel = "noopener"; });
  }

})();
