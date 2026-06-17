# Testes

## Instalar browsers do Playwright

```bash
npx playwright install
```

## Variaveis para testes autenticados

Crie uma conta de teste no Supabase e defina:

```bash
$env:E2E_EMAIL="teste@example.com"
$env:E2E_PASSWORD="senha-segura"
```

No Linux/macOS:

```bash
export E2E_EMAIL="teste@example.com"
export E2E_PASSWORD="senha-segura"
```

## Rodar testes

```bash
npm run test:e2e
```

## Cobertura E2E

- Landing, login e cadastro.
- Login autenticado.
- Criacao de post.
- Curtida.
- Comentario.
- Salvar post.
- Compartilhar.
- Perfil.
- Comunidades.
- Mensagens.
- Planner.
- Flashcards.
- Tema escuro.

