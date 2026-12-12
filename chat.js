/* Chat guiado: perguntas prontas com respostas do briefing. Não dá parecer jurídico;
   encaminha para o WhatsApp ou o e-mail do escritório. Textos em um lugar só (ROTEIRO). */
(() => {
  const S = window.SITE || {};
  const chat = document.getElementById("chat");
  const abrir = document.querySelector(".chat-abrir");
  if (!chat || !abrir) return;

  const corpo = chat.querySelector(".chat-corpo");
  const opcoes = chat.querySelector(".chat-opcoes");
  const fechar = chat.querySelector(".chat-fechar");
  const num = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
  const whats = (txt) => `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
  const email = (S.contato && S.contato.email) || "";

  const ROTEIRO = {
    inicio: {
      msg: ["Olá. Aqui você tira dúvidas rápidas sobre o trabalho do escritório.", "Qual é o seu caso?"],
      op: [
        ["Recebi uma proposta de Built-to-Suit", "bts"],
        ["Vou comprar, vender ou permutar um imóvel", "contrato"],
        ["Quero organizar imóveis em uma holding", "holding"],
        ["A obra terminou e falta regularizar", "obra"],
        ["Reforma Tributária e aluguel", "reforma"],
        ["Como funciona o atendimento", "atendimento"],
      ],
    },
    bts: {
      msg: ["O Built-to-Suit é o centro do trabalho do escritório: são dez locações corporativas sob medida, entre data centers e galpões industriais, nove entregues e uma em obra.",
        "Atendo o dono do terreno, o ocupante e o investidor, do imóvel regular e do contrato BTS até a averbação da construção e o registro da locação na matrícula."],
      assunto: "uma proposta de Built-to-Suit",
    },
    contrato: {
      msg: ["Antes de assinar, faço a leitura de risco cláusula a cláusula, com redação alternativa para negociar.",
        "O custo tributário de cada caminho (ITBI, ganho de capital) entra na conversa antes da assinatura."],
      assunto: "um contrato de compra, venda ou permuta",
    },
    holding: {
      msg: ["Levar imóveis para uma holding ou SPE pode ter imunidade de ITBI, mas depende da atividade da empresa (Temas 796 e 1.348 do STF).",
        "A conta vem antes da transferência, junto com a sucessão e o custo de manter a estrutura."],
      assunto: "levar imóveis para uma holding",
    },
    obra: {
      msg: ["Depois da obra vêm a Receita Federal (CNO, aferição e CND), a averbação da construção e o registro do contrato na matrícula.",
        "O escritório acompanha cada etapa perante a prefeitura e os cartórios."],
      assunto: "a regularização de uma obra",
    },
    reforma: {
      msg: ["Com o IBS e a CBS, o custo da locação e da venda de imóveis muda.",
        "Analiso o reflexo no preço e nas cláusulas do contrato, antes de renovar ou assinar."],
      assunto: "o efeito da Reforma Tributária no aluguel",
    },
    atendimento: {
      msg: ["O atendimento é presencial ou on-line.",
        "O trabalho é consultivo e preventivo: o ideal é conversar antes da assinatura. Cada caso é avaliado em conversa, sem resposta pronta."],
      assunto: "uma operação imobiliária",
    },
  };

  const falar = (texto, quem) => {
    const p = document.createElement("p");
    p.className = `chat-msg chat-msg--${quem}`;
    p.textContent = texto;
    corpo.appendChild(p);
    corpo.scrollTop = corpo.scrollHeight;
  };

  const botao = (rotulo, aoClicar, acao) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chat-opcao" + (acao ? " chat-opcao--acao" : "");
    b.textContent = rotulo;
    b.addEventListener("click", aoClicar);
    return b;
  };

  const link = (rotulo, href, acao) => {
    const a = document.createElement("a");
    a.className = "chat-opcao" + (acao ? " chat-opcao--acao" : "");
    a.textContent = rotulo;
    a.href = href;
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  };

  const mostrar = (chave) => {
    const passo = ROTEIRO[chave];
    passo.msg.forEach((m) => falar(m, "escritorio"));
    opcoes.replaceChildren();
    if (passo.op) {
      passo.op.forEach(([rotulo, prox]) => opcoes.appendChild(botao(rotulo, () => { falar(rotulo, "visitante"); mostrar(prox); })));
    } else {
      const texto = `Olá, Elisa. Gostaria de agendar uma conversa sobre ${passo.assunto}.`;
      opcoes.appendChild(link("Agendar pelo WhatsApp", whats(texto), true));
      if (email) opcoes.appendChild(link("Enviar e-mail", `mailto:${email}?subject=${encodeURIComponent("Contato pelo site: " + passo.assunto)}`));
      opcoes.appendChild(botao("Outra dúvida", () => { falar("Outra dúvida", "visitante"); mostrar("inicio"); }));
    }
    const primeiro = opcoes.querySelector("button, a");
    if (primeiro && chat.contains(document.activeElement)) primeiro.focus();
  };

  let iniciado = false, gatilho = null;
  const abrirChat = (ev) => {
    gatilho = ev && ev.currentTarget;
    chat.hidden = false;
    abrir.setAttribute("aria-expanded", "true");
    abrir.classList.remove("visivel");
    if (!iniciado) { iniciado = true; mostrar("inicio"); }
    (opcoes.querySelector("button, a") || fechar).focus();
  };
  const fecharChat = () => {
    chat.hidden = true;
    abrir.setAttribute("aria-expanded", "false");
    atualizar();
    (gatilho || abrir).focus();
  };

  document.querySelectorAll("[data-abrir-chat]").forEach((b) => b.addEventListener("click", abrirChat));
  fechar.addEventListener("click", fecharChat);
  chat.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharChat(); });

  // O botão aparece depois da primeira tela e some sobre o formulário, para não cobrir o "Enviar"
  const form = document.querySelector(".form");
  let formNaTela = false;
  // No celular o botão também some dentro dos filmes, onde os textos e botões ocupam a base da tela
  const celular = matchMedia("(max-width: 760px)");
  const cines = [...document.querySelectorAll(".cine")];
  const dentroDeFilme = () => cines.some((c) => { const r = c.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; });
  const atualizar = () => {
    abrir.classList.toggle("visivel", chat.hidden && scrollY > innerHeight * 0.6 && !formNaTela && !(celular.matches && dentroDeFilme()));
  };
  if (form && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { formNaTela = e.isIntersecting; atualizar(); }).observe(form);
  addEventListener("scroll", atualizar, { passive: true });
  atualizar();
})();
