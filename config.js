window.SITE = {
  nome: "Elisa Delamata Advocacia",

  whatsapp: {
    numero: "5511987359672",
    mensagem: "Olá, Elisa. Gostaria de agendar uma conversa sobre uma operação imobiliária.",
  },

  contato: {
    email: "contato@elisadelamata.com",
    // Opcional: chave do Web3Forms (https://web3forms.com). Se vazio, usa FormSubmit.
    web3formsChave: "",
    assunto: "Novo contato pelo site Elisa Delamata Advocacia",
    sucesso: "Mensagem recebida. Retorno pelo e-mail ou pelo WhatsApp informado.",
    falha: "Não foi possível enviar agora. Escreva para contato@elisadelamata.com ou chame no WhatsApp.",
  },

  // Um filme por capítulo. total = quantidade de quadros de cada pasta.
  filmes: {
    abertura: { total: 160, desktop: "assets/frames/desktop/f_{n}.webp", mobile: "assets/frames/mobile/f_{n}.webp" },
    portfolio: { total: 120, desktop: "assets/frames/portfolio/desktop/f_{n}.webp", mobile: "assets/frames/portfolio/mobile/f_{n}.webp" },
    areas: { total: 150, desktop: "assets/frames/areas/desktop/f_{n}.webp", mobile: "assets/frames/areas/mobile/f_{n}.webp" },
    escritorio: { total: 150, desktop: "assets/frames/escritorio/desktop/f_{n}.webp", mobile: "assets/frames/escritorio/mobile/f_{n}.webp" },
  },
  // Compatibilidade com a verificação do pacote (aponta para o primeiro filme)
  frames: { total: 160, desktop: "assets/frames/desktop/f_{n}.webp", mobile: "assets/frames/mobile/f_{n}.webp" },
};
