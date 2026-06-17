# Supabase Setup

Projeto usado:

```text
teste-de-markenting
mmbasvwyxjjrgasgskxz
```

## Recursos configurados

- Supabase Auth.
- Banco PostgreSQL.
- Storage.
- RLS.
- Policies.
- Triggers de notificacao.
- Views de leitura:
  - `social_feed`
  - `community_overview`
  - `student_profile_overview`
  - `study_dashboard`

## Buckets

- `avatars`
- `post-images`
- `post-videos`
- `materials`
- `community-covers`

Observacao: o bucket legado `product-assets` foi identificado, mas a ferramenta bloqueou remocao direta por SQL. Remova pelo Dashboard ou Storage API se nao estiver em uso.

## Migrations aplicadas

- `reset_public_and_create_conectaestudos_schema`
- `enhance_social_feed_system`
- `enhance_community_system`
- `enhance_student_profiles`
- `enhance_study_system`
- `enable_rls_storage_and_core_policies`
- `auth_profile_theme_bootstrap`
- `production_hardening_notifications_views_v2`
- `planner_task_optional_plan_for_quick_tasks`

## RLS

RLS foi ativado nas tabelas principais. Policies cobrem:

- Leitura publica de posts publicados.
- Escrita apenas pelo autor.
- Comentarios por usuario autenticado.
- Likes/salvos/follows do proprio usuario.
- Comunidades por visibilidade/membro.
- Planner e flashcards privados por dono.
- Mensagens privadas por participante.
- Chat de comunidade por membro.
- Storage com buckets separados por finalidade.

