import type { DetailKind, SectionType, TemplateId } from "@/domain/types";

interface SectionTexts {
  title: string;
  description: string;
  newItem: string;
  fields: Record<string, string>;
}

/**
 * Todos os textos da interface ficam aqui, separados do código.
 * Para traduzir o site, crie outro arquivo com a mesma forma (ex.: en.ts).
 */
export const ptBR = {
  brand: { name: "Currículo Direto", tagline: "sem enrolação, passa no ATS" },

  common: {
    loading: "Carregando…", cancel: "Cancelar", confirm: "Confirmar", delete: "Excluir", back: "Voltar",
    save: "Salvar", close: "Fechar", edit: "Editar", duplicate: "Duplicar", rename: "Renomear", copy: "Copiar",
    optional: "opcional", present: "Atual", untitled: "Currículo sem nome", copySuffix: "(cópia)", yes: "Sim", no: "Não",
    unavailable: "Serviço temporariamente indisponível. Tente novamente em alguns minutos.",
    genericError: "Algo deu errado. Tente de novo.",
  },

  nav: {
    resume: "Currículo", cover: "Carta de apresentação", jobs: "Vagas", soon: "Em breve",
    account: "Minha conta", signOut: "Sair", menu: "Menu", openMenu: "Abrir menu", closeMenu: "Fechar menu",
  },

  home: {
    navBuilder: "Criador de currículos", navTemplates: "Modelos", navHow: "Como funciona", navAbout: "Sobre",
    login: "Entrar", start: "Começar agora",
    badge: "Grátis, sem pegadinha",
    title1: "Seu currículo,", title2: "sem enrolação.",
    lead: "Escolha um modelo, preencha seus dados e veja o currículo mudando na hora. Baixe em PDF com texto selecionável, pensado pra ser lido por recrutadores e por sistemas de ATS.",
    cta: "Começar grátis", ctaNote: "Sem cartão de crédito. Só sua conta Google ou e-mail.",
    howTitle: "Do zero ao PDF em três passos.",
    steps: [
      { n: "01", title: "Escolha um modelo", text: "Modelos simples, modernos e criativos. Dá pra trocar depois sem perder nada." },
      { n: "02", title: "Preencha seus dados", text: "Experiência, formação, cursos e o que mais quiser. A folha atualiza enquanto você digita." },
      { n: "03", title: "Baixe em PDF", text: "PDF igual ao que você viu na tela, com texto selecionável, pronto pra enviar." },
    ],
    featuresTitle: "Tudo que você precisa, sem enfeite demais.",
    features: [
      { title: "Pronto pro ATS", text: "Texto real no PDF, não imagem, e modelos pensados pra triagem automática." },
      { title: "Vários currículos", text: "Um por vaga, cada um com o seu nome. Duplique e ajuste em segundos." },
      { title: "Salvo na nuvem", text: "Entre com sua conta e continue de onde parou, em qualquer aparelho." },
      { title: "Sempre gratuito", text: "Sem plano pago, sem mensalidade, pra qualquer pessoa usar." },
    ],
    aboutTag: "Sobre o criador",
    aboutTitle: "Feito por um estudante, não por uma empresa.",
    aboutQuote: "Criei o Currículo Direto pra unir duas coisas: colocar em prática o que venho aprendendo na faculdade e ajudar quem trava exatamente onde eu já travei — no filtro automático antes de chegar a um recrutador de verdade.",
    aboutP: [
      "Sou estudante de Análise e Desenvolvimento de Sistemas, e o Currículo Direto nasceu como um projeto pra pôr em prática o que eu vinha estudando, do zero, com login, banco de dados e tudo o que um site de verdade precisa.",
      "Mas o motivo não foi só técnico. Currículo bom que nunca chega a ser lido por causa de formatação errada é um problema real, e eu não queria construir só mais um gerador bonito. Queria um que realmente ajudasse.",
      "Por isso o site é gratuito pra todo mundo, sem pegadinha nem plano pago escondido. A ideia é que qualquer pessoa consiga sair daqui com um currículo profissional, inclusive quem nunca fez um e não sabe por onde começar.",
    ],
    aboutName: "Moisés Assunção — Criador",
    finalTitle: "Bora colocar seu currículo no ar?", finalText: "Leva poucos minutos pra ter um currículo pronto.", finalCta: "Começar grátis",
    footer: "Feito pra passar pelo ATS e impressionar quem lê depois.",
    exampleAlt: "Exemplo de currículo feito no Currículo Direto",
  },

  login: {
    title: "Entrar", titleSignUp: "Criar conta", google: "Continuar com Google", email: "Entrar com e-mail",
    emailLabel: "E-mail", passwordLabel: "Senha", submitSignIn: "Entrar", submitSignUp: "Criar conta",
    noAccount: "Não tem conta?", signUp: "Cadastre-se", haveAccount: "Já tem conta?", signIn: "Entrar",
    forgot: "Esqueci minha senha", resetSent: "Enviamos um link de recuperação para o seu e-mail.",
    resetNeedsEmail: "Digite seu e-mail acima para receber o link.",
    backToProviders: "Outras opções de entrada",
    errors: {
      "auth/invalid-credential": "E-mail ou senha incorretos.",
      "auth/invalid-email": "Esse e-mail não parece válido.",
      "auth/email-already-in-use": "Já existe uma conta com esse e-mail.",
      "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
      "auth/too-many-requests": "Muitas tentativas. Aguarde um pouco e tente de novo.",
      "auth/popup-closed-by-user": "A janela de login foi fechada antes de terminar.",
      "auth/unauthorized-domain": "Este endereço não está autorizado no Firebase. Veja o README.",
      "auth/operation-not-allowed": "Esse tipo de login não está ativado no Firebase. Veja o README.",
      default: "Não foi possível entrar. Tente de novo.",
    } as Record<string, string>,
  },

  resumes: {
    title: "Meus currículos", subtitle: "Cada currículo é salvo automaticamente. Crie um por vaga, se quiser.",
    newCard: "Novo currículo", edited: "editado", ago: "há", justNow: "agora mesmo",
    minute: "minuto", minutes: "minutos", hour: "hora", hours: "horas", day: "dia", days: "dias",
    format: "A4", empty: "Você ainda não tem currículos. Que tal criar o primeiro?",
    deleteTitle: "Excluir currículo?", deleteText: "Essa ação não pode ser desfeita.",
    renamePrompt: "Novo nome do currículo", copyOf: "Nome da cópia",
    importing: "Trazendo seus currículos do site antigo…",
    migrated: "Seus currículos do site antigo foram trazidos pra cá. Os originais continuam intactos.",
  },

  gallery: {
    title: "Comece a criar seu currículo", subtitle: "Escolha um design. Você pode personalizar ou trocar depois.",
    filterAll: "Todos os modelos", filterSimple: "Simples", filterModern: "Modernos", filterCreative: "Criativos",
    importExisting: "Importar currículo existente", importSoon: "Em breve",
    use: "Usar este modelo", atsWarn: "Foto ou colunas: alguns sistemas de ATS leem pior.",
    namePrompt: "Nome do currículo", defaultName: "Meu currículo", noResults: "Nenhum modelo nessa categoria ainda.",
  },

  editor: {
    overview: "Visão geral", tabContent: "Conteúdo", tabCustomize: "Personalizar", tabAI: "Ferramentas de IA",
    download: "Baixar", downloading: "Gerando PDF…", downloadError: "Não foi possível gerar o PDF.",
    saving: "Salvando…", saved: "Salvo", saveError: "Não foi possível salvar. Tentando de novo…",
    preview: "Visualizar", keepEditing: "Continuar editando", notFound: "Currículo não encontrado.",
    placeholderNotice: "Exemplo de como o modelo fica. Comece a preencher pra ver o seu currículo.",
    soonTitle: "Em breve", soonText: "A edição do conteúdo chega no próximo marco. Por enquanto você já vê e baixa o seu currículo.",
    zoomHint: "Clique na folha para ampliar",
  },

  sections: {
    summary: { title: "Resumo", description: "Um parágrafo sobre você", newItem: "Resumo", fields: { text: "Texto" } },
    experience: {
      title: "Experiência profissional", description: "Cargos, empresas e estágios", newItem: "Nova experiência",
      fields: { title: "Cargo", subtitle: "Empresa", location: "Cidade", start: "Início", end: "Fim", current: "Trabalho atual", description: "Descrição" },
    },
    education: {
      title: "Formação", description: "Cursos superiores e escolas", newItem: "Nova formação",
      fields: { title: "Curso", subtitle: "Instituição", location: "Cidade", start: "Início", end: "Fim", description: "Descrição" },
    },
    skills: { title: "Habilidades", description: "Técnicas e comportamentais", newItem: "Nova habilidade", fields: { title: "Habilidade", level: "Nível (opcional)" } },
    languages: { title: "Idiomas", description: "Idiomas e proficiência", newItem: "Novo idioma", fields: { title: "Idioma", level: "Nível" } },
    certificates: {
      title: "Certificados", description: "Certificações e licenças", newItem: "Novo certificado",
      fields: { title: "Nome", subtitle: "Emissor", date: "Data", link: "Link" },
    },
    interests: { title: "Interesses", description: "Interesses pessoais relevantes", newItem: "Novo interesse", fields: { title: "Interesse", description: "Detalhe" } },
    projects: {
      title: "Projetos", description: "Projetos, seu papel e impacto", newItem: "Novo projeto",
      fields: { title: "Título", subtitle: "Seu papel", start: "Início", end: "Fim", description: "Descrição", link: "Link" },
    },
    courses: {
      title: "Cursos", description: "Cursos e treinamentos concluídos", newItem: "Novo curso",
      fields: { title: "Nome", subtitle: "Instituição", date: "Data", workload: "Carga horária", description: "Descrição" },
    },
    awards: {
      title: "Prêmios", description: "Reconhecimentos recebidos", newItem: "Novo prêmio",
      fields: { title: "Título", subtitle: "Concedente", date: "Data", description: "Descrição" },
    },
    organizations: {
      title: "Organizações", description: "Associações e voluntariado", newItem: "Nova organização",
      fields: { title: "Organização", subtitle: "Papel", start: "Início", end: "Fim", description: "Descrição" },
    },
    publications: {
      title: "Publicações", description: "Artigos e livros", newItem: "Nova publicação",
      fields: { title: "Título", subtitle: "Veículo", date: "Data", link: "Link" },
    },
    references: {
      title: "Referências", description: "Contatos profissionais", newItem: "Nova referência",
      fields: { title: "Nome", subtitle: "Cargo", company: "Empresa", email: "E-mail", phone: "Telefone" },
    },
    declaration: {
      title: "Declaração", description: "Texto e assinatura", newItem: "Declaração",
      fields: { text: "Texto", location: "Local", date: "Data", signature: "Assinatura" },
    },
    custom: {
      title: "Personalizado", description: "Qualquer outro conteúdo", newItem: "Novo item",
      fields: { title: "Título", subtitle: "Subtítulo", start: "Início", end: "Fim", description: "Descrição" },
    },
  } satisfies Record<SectionType, SectionTexts>,

  details: {
    linkedin: "LinkedIn", website: "Site", nationality: "Nacionalidade", birthdate: "Data de nascimento",
    availability: "Disponibilidade", cnh: "CNH", visa: "Visto",
  } satisfies Record<DetailKind, string>,

  levels: ["Básico", "Básico-intermediário", "Intermediário", "Avançado", "Fluente"],

  categories: { simple: "Simples", modern: "Modernos", creative: "Criativos" },

  templates: {
    classic: { name: "Clássico", description: "Uma coluna, nome centralizado, títulos com linha divisória. O mais seguro para ATS." },
    sidebar: { name: "Barra lateral", description: "Coluna escura com foto, contatos e idiomas; experiência e formação à direita." },
    "header-photo": { name: "Cabeçalho com foto", description: "Faixa no topo com foto redonda; datas e local na coluna da esquerda." },
  } satisfies Record<TemplateId, { name: string; description: string }>,

  placeholder: {
    name: "Preencha seu nome aqui", title: "Preencha o cargo desejado aqui",
    summary: "Preencha aqui um resumo curto sobre sua trajetória, seus pontos fortes e o que você busca profissionalmente.",
  },
} as const;

export type Texts = typeof ptBR;
