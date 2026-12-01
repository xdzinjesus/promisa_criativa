export const portfolioLayouts = { grid: 'Grade · vários projetos', single: 'Um por vez · tela inteira' };

// Textos da página inicial que o painel edita. O valor inicial é igual ao texto do site.
export const homepageFields = {
  projects: {
    eyebrow: ["Rótulo", "Projetos reais", 40, "text"],
    title: ["Título", "Em cartaz: portfólio digital", 100, "text"],
    hint: ["Instrução do portfólio", "Selecione um projeto para abrir.", 90, "text"],
    instagram: ["Texto do botão do Instagram", "Ver no Instagram", 45, "text"],
    instagramLink: ["Link do botão do Instagram", "https://www.instagram.com/promisa_criativa/", 250, "link"],
  },
  path: {
    eyebrow: ["Rótulo", "Caminho 01", 45, "text"],
    title: ["Título", "O site", 60, "text"],
    lead: ["Frase de apoio", "Um site sob medida que trabalha por você.", 100, "text"],
    textStart: ["Texto antes do destaque", "Para quem quer", 100, "text"],
    highlight: ["Trecho em destaque", "vender mais", 70, "text"],
    textEnd: ["Texto depois do destaque", ", não só aparecer. Um site moderno e rápido, com botão de WhatsApp e tudo pronto para aparecer no Google. De 1 a 10 páginas, do jeito que o seu negócio precisa.", 420, "text"],
    note1Title: ["Item 1 · Título", "Movimento de cinema", 45, "text"],
    note1Description: ["Item 1 · Descrição", "Scroll, loop e interação em cada seção.", 100, "text"],
    note2Title: ["Item 2 · Título", "WhatsApp em 1 toque", 45, "text"],
    note2Description: ["Item 2 · Descrição", "O cliente chama sem procurar o botão.", 100, "text"],
    note3Title: ["Item 3 · Título", "Celular primeiro", 45, "text"],
    note3Description: ["Item 3 · Descrição", "Pensado do celular ao monitor gigante.", 100, "text"],
    button: ["Texto do botão", "Ver os planos de site", 45, "text"],
    buttonLink: ["Link do botão", "#planos", 250, "link"],
  },
};

// Campo que pode ficar vazio.
export const optionalHomepageFields = new Set(['textEnd']);
