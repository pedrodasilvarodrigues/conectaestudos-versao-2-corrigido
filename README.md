# ConectaEstudos

ConectaEstudos e uma rede social educacional para estudantes compartilharem materiais, participarem de comunidades, conversarem, organizarem estudos e revisarem com flashcards.

## Stack

- React
- Vite
- React Router
- Tailwind CSS
- Lucide React
- Supabase Auth
- Supabase Database
- Supabase Storage
- Supabase Realtime
- Playwright

## Funcionalidades

- Autenticacao com Supabase Auth.
- Rotas protegidas e sessao persistente.
- Feed social com publicacoes reais.
- Upload real para imagens, videos e PDFs.
- Curtidas, comentarios, salvos e compartilhamentos persistentes.
- Perfis de estudantes com edicao e upload de avatar.
- Comunidades com criacao, entrada, saida, feed e chat.
- Mensagens privadas e mensagens de comunidades preparadas para realtime.
- Notificacoes automaticas por triggers no banco.
- Planner com tarefas reais.
- Flashcards com decks e cards reais.
- Tema claro/escuro persistente.
- RLS e policies no Supabase.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run preview
npm run test:e2e
```

## Variaveis de ambiente

Copie `.env.example` para `.env` e ajuste se necessario.

```env
VITE_SUPABASE_URL=https://mmbasvwyxjjrgasgskxz.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=...
```

