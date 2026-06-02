# 📚 Cadastro de Cursos Online

Sistema completo para gerenciamento e acompanhamento de cursos online. Permite cadastrar cursos, acompanhar progresso e visualizar estatísticas de estudo com autenticação via Supabase.

---

## 🚀 Tecnologias

- **React 19** + **Vite** + **TypeScript**
- **Tailwind CSS** — estilização utilitária
- **shadcn/ui** + **Radix UI** — componentes acessíveis
- **React Router DOM** — roteamento
- **React Hook Form** + **Zod** — formulários e validação
- **Supabase** — backend, autenticação e banco de dados PostgreSQL
- **Sonner** — notificações toast

---

## 📋 Funcionalidades

- ✅ Cadastro e login de usuários (Supabase Auth)
- ✅ Recuperação de senha por e-mail
- ✅ Dashboard com estatísticas e progresso geral
- ✅ CRUD completo de cursos
- ✅ Atualização de progresso (0–100%)
- ✅ Busca por nome, plataforma e categoria
- ✅ Filtros por status, plataforma e categoria
- ✅ Modais de confirmação para exclusão
- ✅ Toast de sucesso e erro
- ✅ Skeleton loading
- ✅ Empty states
- ✅ Interface responsiva
- ✅ Row Level Security no banco de dados

---

## ⚙️ Instalação

### 1. Clone e instale as dependências

```bash
git clone <repo-url>
cd cadastro-cursos-online
npm install
```

### 2. Configure as variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas credenciais do Supabase:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-aqui
```

### 3. Configure o Supabase

#### 3.1 Crie um projeto no Supabase

1. Acesse [supabase.com](https://supabase.com)
2. Clique em **New Project**
3. Preencha o nome e senha do banco
4. Aguarde a criação do projeto

#### 3.2 Obtenha as credenciais

No painel do seu projeto Supabase:
- Acesse **Settings > API**
- Copie a **Project URL** → use como `VITE_SUPABASE_URL`
- Copie a **anon public** key → use como `VITE_SUPABASE_ANON_KEY`

#### 3.3 Execute o script SQL

No painel do Supabase, vá em **SQL Editor** e execute o conteúdo do arquivo:

```
supabase/schema.sql
```

Isso irá criar:
- A tabela `courses` com todos os campos necessários
- Índices de performance
- Trigger de atualização automática do `updated_at`
- Row Level Security (RLS) habilitado
- Políticas de segurança para SELECT, INSERT, UPDATE e DELETE

#### 3.4 Configure a autenticação (opcional)

No painel do Supabase, vá em **Authentication > Providers** e certifique-se que **Email** está habilitado.

Para desabilitar a confirmação de e-mail em desenvolvimento:
- Vá em **Authentication > Settings**
- Desmarque **Enable email confirmations**

---

## ▶️ Executando o projeto

```bash
npm run dev
```

Acesse: [http://localhost:5173](http://localhost:5173)

### Build para produção

```bash
npm run build
```

---

## 🗄️ Script SQL completo

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- TABLE: courses
CREATE TABLE IF NOT EXISTS public.courses (
  id                uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title             varchar(255) NOT NULL,
  platform          varchar(100) NOT NULL,
  category          varchar(100) NOT NULL,
  instructor        varchar(255) NOT NULL,
  workload          integer NOT NULL DEFAULT 0 CHECK (workload >= 0),
  course_url        text,
  start_date        date,
  expected_end_date date,
  status            varchar(30) NOT NULL DEFAULT 'not_started'
                    CHECK (status IN ('not_started', 'in_progress', 'completed', 'paused')),
  progress          integer NOT NULL DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_courses_user_id ON public.courses(user_id);
CREATE INDEX IF NOT EXISTS idx_courses_status ON public.courses(status);
CREATE INDEX IF NOT EXISTS idx_courses_created_at ON public.courses(created_at DESC);

-- TRIGGER: auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS set_courses_updated_at ON public.courses;
CREATE TRIGGER set_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ROW LEVEL SECURITY
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own courses"
  ON public.courses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own courses"
  ON public.courses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own courses"
  ON public.courses FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own courses"
  ON public.courses FOR DELETE
  USING (auth.uid() = user_id);

-- Permissions
GRANT ALL ON public.courses TO authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;
```

---

## 📁 Estrutura do projeto

```
src/
├── components/
│   ├── ui/               # Componentes base (Button, Input, Card, etc.)
│   ├── CourseForm.tsx    # Formulário de curso
│   ├── Layout.tsx        # Layout principal com sidebar
│   └── ProtectedRoute.tsx
├── contexts/
│   └── AuthContext.tsx   # Contexto de autenticação
├── hooks/
│   └── useCourses.ts     # Hook para CRUD de cursos
├── pages/
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ForgotPasswordPage.tsx
│   ├── DashboardPage.tsx
│   ├── CoursesPage.tsx
│   └── CourseDetailPage.tsx
├── types/
│   └── index.ts          # Tipos TypeScript
├── lib/
│   └── supabase.ts       # Cliente Supabase
└── App.tsx               # Roteamento principal
```

---

## 🔒 Segurança

- Todas as rotas protegidas requerem autenticação
- Row Level Security garante isolamento total por usuário
- Nenhuma credencial hardcoded no código
- Variáveis de ambiente via `.env`

---

## 📝 Status dos cursos

| Status | Descrição |
|--------|-----------|
| `not_started` | Não Iniciado |
| `in_progress` | Em Andamento |
| `completed` | Concluído |
| `paused` | Pausado |
