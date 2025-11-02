# 🚀 Guia Rápido - Como Rodar o Bot

## Passo 1: Instalar Dependências ✅

```bash
npm install
```

**Status:** ✅ Já instalado!

## Passo 2: Configurar API Keys

### 2.1 Criar arquivo `.env`

Copie o arquivo `env.example` para `.env`:

**Windows (PowerShell):**

```powershell
Copy-Item env.example .env
```

**Ou manualmente:**

- Crie um arquivo chamado `.env` na raiz do projeto
- Copie o conteúdo de `env.example` para `.env`

### 2.2 Preencher suas API Keys

Abra o arquivo `.env` e preencha com suas chaves reais:

```bash
# Escolha uma opção (recomendado: Gemini se tiver plano Pro)
GEMINI_API_KEY=SUA_CHAVE_GEMINI_AQUI
AI_PROVIDER=gemini

# OU use OpenAI
# OPENAI_API_KEY=sua_chave_openai
# AI_PROVIDER=openai

# APIs obrigatórias
WAVESPEED_API_KEY=sua_chave_wavespeed
FAL_AI_API_KEY=sua_chave_fal_ai
BLOTATO_API_KEY=sua_chave_blotato

# Opcional: Agendar execuções (padrão: todo dia às 9h)
CRON_SCHEDULE=0 9 * * *
```

### 2.3 Onde obter as API Keys?

- **Gemini API**: https://aistudio.google.com/ → Get API Key
- **OpenAI API**: https://platform.openai.com/api-keys
- **Wavespeed AI**: https://wavespeed.ai/ → Configurações API
- **Fal AI**: https://fal.ai/ → Dashboard → API Key
- **Blotato**: https://blotato.com/ → Dashboard → API Key

## Passo 3: Testar o Bot

### Opção A: Execução Manual (Teste)

```bash
npm start
```

Isso vai executar o bot uma vez e gerar um vídeo completo.

### Opção B: Execução Agendada (Automático)

```bash
npm run schedule
```

Isso vai deixar o bot rodando e executar automaticamente conforme o `CRON_SCHEDULE` configurado.

### Opção C: Modo Desenvolvimento (com watch)

```bash
npm run dev
```

Útil para testar mudanças no código (reinicia automaticamente).

## Passo 4: Verificar Resultados

Após a execução, você pode verificar:

1. **Logs no terminal** - Veja o progresso de cada etapa
2. **Arquivo `src/data/ideas.json`** - Todas as ideias geradas são salvas aqui
3. **Suas redes sociais** - Os vídeos serão publicados automaticamente

## 🐛 Problemas Comuns

### Erro: "Missing environment variables"

- Verifique se criou o arquivo `.env` (não `.env.example`)
- Confirme que todas as API keys estão preenchidas

### Erro: "Cannot find module"

```bash
npm install
```

### Erro: "API key invalid"

- Verifique se copiou a chave completa (sem espaços extras)
- Confirme que a chave está ativa na plataforma

### O bot para em alguma etapa

- Verifique os logs para ver em qual etapa parou
- Algumas APIs podem demorar mais que o esperado
- Pode ser rate limit - aguarde alguns minutos

## 📝 Próximos Passos

1. ✅ Instalar dependências (FEITO)
2. ⏳ Criar arquivo `.env` com suas API keys
3. ⏳ Testar execução manual: `npm start`
4. ⏳ Configurar agendamento se necessário: `npm run schedule`

## 💡 Dica

Para começar, teste primeiro com `npm start` para ver se tudo está funcionando. Depois configure o agendamento automático se quiser.
