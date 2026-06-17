import {
  Award,
  BookOpen,
  Brain,
  CalendarCheck,
  FileText,
  Flame,
  GraduationCap,
  MessageCircle,
  PenLine,
  Sparkles,
  Users,
  Zap
} from "lucide-react";

export const currentStudent = {
  id: "ana-beatriz",
  name: "Ana Beatriz",
  handle: "@anab.estudos",
  grade: "2 ano EM",
  school: "E.E. Carlos Gomes",
  goal: "ENEM, biologia e redacao",
  location: "Campinas, SP",
  avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=240&q=80",
  cover: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1200&q=80",
  progress: 72,
  streak: 11,
  followers: 842,
  following: 316,
  likesReceived: 12840,
  materials: 38,
  communities: 8,
  bio: "Estudante focada em ENEM, biologia e redacao. Compartilho resumos, repertorios e listas que ajudam a manter constancia sem transformar estudo em caos.",
  achievements: ["Sequencia de 11 dias", "Top 3 da semana", "38 materiais publicados", "Resposta util em redacao"]
};

export const posts = [
  {
    id: "quimica-organica",
    author: {
      id: "livia-santos",
      name: "Livia Santos",
      grade: "3 ano EM",
      school: "Colegio Estadual Paulo Freire",
      goal: "ENEM 2026",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80"
    },
    kind: "Mapa mental",
    subject: "Quimica",
    text: "Montei um resumo visual de funcoes organicas com exemplos que sempre aparecem em simulados. Deixei no final uma lista de pegadinhas.",
    material: {
      id: "quimica-organica-sem-decorar",
      title: "Quimica organica sem decorar tudo",
      description: "PDF com mapas mentais, exemplos comentados e revisao rapida para simulados.",
      fileInfo: "PDF - 18 paginas - 7 min",
      fileName: "quimica-organica-funcoes.pdf",
      fileSize: "4,8 MB",
      theme: "from-blue-600 to-emerald-600"
    },
    likes: 1200,
    comments: 184,
    saves: 692,
    shares: 128,
    time: "18 min"
  },
  {
    id: "porcentagem-cotidiano",
    author: {
      id: "pedro-almeida",
      name: "Pedro Almeida",
      grade: "9 ano EF",
      school: "EMEF Monteiro Lobato",
      goal: "Olimpiadas de matematica",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80"
    },
    kind: "Lista comentada",
    subject: "Matematica",
    text: "Usei essa sequencia para revisar porcentagem e regra de tres antes da prova. Tem questoes com resolucao comentada e nivel progressivo.",
    material: {
      id: "porcentagem-aplicada",
      title: "Porcentagem aplicada no cotidiano",
      description: "Lista com 34 questoes progressivas e gabarito comentado.",
      fileInfo: "Exercicios - 34 questoes",
      fileName: "porcentagem-regra-de-tres-lista.pdf",
      fileSize: "2,1 MB",
      theme: "from-slate-950 to-blue-600"
    },
    likes: 843,
    comments: 97,
    saves: 411,
    shares: 74,
    time: "42 min"
  },
  {
    id: "repertorios-enem",
    author: {
      id: "marina-rocha",
      name: "Marina Rocha",
      grade: "Curso tecnico",
      school: "ETEC Zona Sul",
      goal: "Redacao e repertorio",
      avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=240&q=80"
    },
    kind: "Caderno ENEM",
    subject: "Redacao",
    text: "Organizei repertorios coringa para educacao, tecnologia e meio ambiente. Cada um ja vem com tese possivel e conexao com competencia 2.",
    material: {
      id: "repertorios-coringa",
      title: "Repertorios prontos para conectar ideias",
      description: "Colecao de referencias, eixos tematicos e teses para redacao.",
      fileInfo: "Colecao - 24 referencias",
      fileName: "repertorios-enem-eixos-tematicos.pdf",
      fileSize: "6,4 MB",
      theme: "from-rose-600 to-amber-600"
    },
    likes: 2400,
    comments: 306,
    saves: 1800,
    shares: 352,
    time: "1 h"
  }
];

export const communities = [
  {
    id: "enem-sem-surto",
    name: "ENEM sem surto",
    initials: "EN",
    category: "ENEM",
    description: "Rotina, simulados e revisoes coletivas para chegar mais confiante na prova.",
    members: 42000,
    online: 1324,
    accent: "text-blue-600 bg-blue-50",
    cover: "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
    joined: true,
    channels: ["#avisos", "#duvidas-redacao", "#simulados", "#repertorios"],
    files: ["Calendario de simulados ENEM.pdf", "Checklist da prova.pdf", "Repertorios por eixo.pdf"],
    chat: [
      { author: "Marina", text: "Abri uma thread para repertorios de tecnologia.", time: "10:12" },
      { author: "Livia", text: "Vou mandar meu resumo de quimica no canal de simulados.", time: "10:18" },
      { author: "Ana", text: "Alguem tem modelo de conclusao para cidadania?", time: "10:25" }
    ]
  },
  {
    id: "matematica-do-zero",
    name: "Matematica do zero",
    initials: "MT",
    category: "Matematica",
    description: "Da base ate questoes de vestibular, com plantao diario de duvidas.",
    members: 31000,
    online: 842,
    accent: "text-emerald-700 bg-emerald-50",
    cover: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1200&q=80",
    joined: false,
    channels: ["#algebra", "#geometria", "#exercicios", "#monitoria"],
    files: ["Lista porcentagem comentada.pdf", "Geometria plana - mapas.pdf"],
    chat: [
      { author: "Pedro", text: "Plantao de regra de tres comecou.", time: "15:30" },
      { author: "Monitor Joao", text: "Mandem foto da questao no canal exercicios.", time: "15:33" }
    ]
  },
  {
    id: "redacao-900",
    name: "Redacao nota 900+",
    initials: "RD",
    category: "Redacao",
    description: "Correcoes coletivas, repertorios e modelos por eixo tematico.",
    members: 27000,
    online: 612,
    accent: "text-amber-700 bg-amber-50",
    cover: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1200&q=80",
    joined: true,
    channels: ["#correcoes", "#competencia-2", "#teses", "#temas-da-semana"],
    files: ["Modelo redacao nota 960.pdf", "Eixos tematicos 2026.pdf"],
    chat: [
      { author: "Marina", text: "Tema da semana: educacao midiática.", time: "19:40" },
      { author: "Ana", text: "Compartilhei repertorios de tecnologia no feed.", time: "19:48" }
    ]
  },
  {
    id: "tecnico-info",
    name: "Tecnico em Informatica",
    initials: "TC",
    category: "Curso tecnico",
    description: "Projetos, logica, banco de dados e preparacao para estagio.",
    members: 12000,
    online: 219,
    accent: "text-rose-700 bg-rose-50",
    cover: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80",
    joined: false,
    channels: ["#javascript", "#banco-de-dados", "#projetos", "#carreira"],
    files: ["Projeto CRUD React.pdf", "Resumo SQL tecnico.pdf"],
    chat: [
      { author: "Rafa", text: "Alguem revisa meu diagrama ER?", time: "21:02" },
      { author: "Bia", text: "Mandei um exemplo de normalizacao em arquivos.", time: "21:05" }
    ]
  }
];

export const plannerTasks = [
  { id: 1, time: "08:00", title: "Revisar biologia celular", subject: "Biologia", status: "Concluida", material: "Resumo de organelas", type: "Tarefa" },
  { id: 2, time: "15:30", title: "Lista de porcentagem", subject: "Matematica", status: "Em andamento", material: "34 questoes progressivas", type: "Tarefa" },
  { id: 3, time: "19:00", title: "Repertorios de tecnologia", subject: "Redacao", status: "Pendente", material: "Caderno ENEM", type: "Revisao" }
];

export const studyReviews = [
  { id: 1, title: "Funcoes organicas", subject: "Quimica", date: "Hoje", interval: "D+7", status: "Agendada" },
  { id: 2, title: "Competencia 2", subject: "Redacao", date: "Amanha", interval: "D+3", status: "Agendada" },
  { id: 3, title: "Porcentagem", subject: "Matematica", date: "Sexta", interval: "D+14", status: "Reagendada" }
];

export const exams = [
  { id: 1, title: "Simulado ENEM - Linguagens", subject: "ENEM", date: "15 Jun", time: "08:00", location: "Online" },
  { id: 2, title: "Prova bimestral de Biologia", subject: "Biologia", date: "19 Jun", time: "10:00", location: currentStudent.school },
  { id: 3, title: "Lista avaliativa de Matematica", subject: "Matematica", date: "22 Jun", time: "14:00", location: "Sala 2" }
];

export const studyGoals = [
  { id: 1, title: "Concluir 5 listas de matematica", subject: "Matematica", current: 3, target: 5, unit: "listas" },
  { id: 2, title: "Revisar 80 flashcards", subject: "Biologia", current: 54, target: 80, unit: "cards" },
  { id: 3, title: "Escrever 2 redacoes", subject: "Redacao", current: 1, target: 2, unit: "redacoes" }
];

export const flashcardDecks = [
  { id: "bio", title: "Biologia celular", cards: 48, due: 12, progress: 64, icon: Brain, shared: true, favorites: 8, subject: "Biologia" },
  { id: "redacao", title: "Repertorios ENEM", cards: 36, due: 9, progress: 78, icon: PenLine, shared: false, favorites: 14, subject: "Redacao" },
  { id: "mat", title: "Matematica basica", cards: 52, due: 18, progress: 41, icon: Zap, shared: true, favorites: 6, subject: "Matematica" }
];

export const sampleFlashcards = [
  { id: 1, front: "Qual organela produz ATP na celula?", back: "Mitocondria.", deck: "Biologia celular", favorite: true },
  { id: 2, front: "O que e repertorio sociocultural?", back: "Referencia externa usada para sustentar a argumentacao.", deck: "Repertorios ENEM", favorite: false },
  { id: 3, front: "Como calcular 20% de 150?", back: "150 x 0,2 = 30.", deck: "Matematica basica", favorite: true }
];

export const ranking = [
  { id: "marina-rocha", name: "Marina Rocha", score: 4820, badge: "Repertorio mestre", avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=180&q=80" },
  { id: "livia-santos", name: "Livia Santos", score: 4510, badge: "Mapas mentais", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=180&q=80" },
  { id: "ana-beatriz", name: "Ana Beatriz", score: 3980, badge: "Sequencia de 11 dias", avatar: currentStudent.avatar },
  { id: "pedro-almeida", name: "Pedro Almeida", score: 3725, badge: "Resolvedor", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=180&q=80" }
];

export const messages = [
  { id: 1, name: "Grupo ENEM sem surto", preview: "Hoje tem revisao de competencia 2 as 20h.", time: "Agora", unread: 4 },
  { id: 2, name: "Livia Santos", preview: "Te mandei o mapa mental atualizado.", time: "12 min", unread: 1 },
  { id: 3, name: "Matematica do zero", preview: "Plantao de regra de tres aberto.", time: "1 h", unread: 0 }
];

export const notifications = [
  { id: 1, icon: MessageCircle, title: "Marina comentou no seu repertorio", text: "Boa conexao com cidadania digital.", time: "5 min", unread: true },
  { id: 2, icon: Users, title: "Voce entrou em ENEM sem surto", text: "Leia as regras e escolha seus canais.", time: "22 min", unread: true },
  { id: 3, icon: CalendarCheck, title: "Tarefa chegando", text: "Lista de porcentagem comeca as 15:30.", time: "1 h", unread: false },
  { id: 4, icon: Award, title: "Nova conquista", text: "Sequencia de 11 dias de estudo.", time: "Ontem", unread: false }
];

export const quickActions = [
  { icon: BookOpen, title: "Plano da semana", meta: "5 trilhas ativas", to: "/planner" },
  { icon: FileText, title: "Materiais salvos", meta: "128 arquivos", to: "/materiais" },
  { icon: Users, title: "Grupos de estudo", meta: "8 comunidades", to: "/comunidades" },
  { icon: Sparkles, title: "Flashcards", meta: "39 revisoes hoje", to: "/flashcards" },
  { icon: Flame, title: "Ranking", meta: "3 lugar semanal", to: "/ranking" },
  { icon: GraduationCap, title: "Meu perfil", meta: "38 materiais", to: "/perfil/ana-beatriz" }
];
