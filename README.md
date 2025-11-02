# TikTok Bot - Geração Automatizada de Vídeos Virais com IA

Este projeto foi extraído de um workflow n8n e convertido em um projeto Node.js standalone. Ele automatiza a geração de vídeos virais usando IA e faz upload para múltiplas redes sociais.

## 🎯 Funcionalidades

- **Geração de Ideias**: Usa OpenAI GPT-4 ou Google Gemini 1.5 Pro para criar ideias criativas para vídeos
- **Geração de Clipes**: Usa **Google Veo 3** (recomendado com plano Gemini Pro) ou **Wavespeed AI (Seedance)** para gerar clipes de vídeo baseados em prompts
- **Geração de Som**: Usa Fal AI para adicionar efeitos sonoros ASMR aos vídeos
- **Edição de Vídeo**: Usa Fal AI para mesclar múltiplos clipes em um vídeo final
- **Publicação Automática**: Faz upload e publica em TikTok, YouTube, Instagram, Facebook, LinkedIn, Twitter, Threads, Bluesky e Pinterest via Blotato

## 📋 Requisitos

- Node.js 18+
- Contas e API keys das seguintes plataformas:
  - **OpenAI API** ou **Google Gemini API** (pelo menos uma para gerar ideias)
  - **Google Gemini API com Veo 3** ou **Wavespeed AI** (para gerar vídeos - pelo menos uma)
  - Fal AI
  - Blotato

## 🚀 Instalação

1. Clone ou extraia este repositório

2. Instale as dependências:

```bash
npm install
```

3. Configure as variáveis de ambiente:
   - Copie `.env.example` para `.env`
   - Preencha todas as API keys necessárias:

```bash
# Escolha uma opção para gerar IDEIAS:
# Opção 1: Usar Gemini (recomendado se tiver plano)
GEMINI_API_KEY=sua_chave_gemini
AI_PROVIDER=gemini

# Opção 2: Usar OpenAI
OPENAI_API_KEY=sua_chave_openai
AI_PROVIDER=openai

# Escolha uma opção para gerar VÍDEOS:
# Opção 1: Veo 3 (recomendado se tiver Gemini Pro com Veo 3)
VIDEO_PROVIDER=veo3

# Opção 2: Wavespeed AI
VIDEO_PROVIDER=wavespeed
WAVESPEED_API_KEY=sua_chave_wavespeed

# Outras APIs obrigatórias
FAL_AI_API_KEY=sua_chave_fal_ai
BLOTATO_API_KEY=sua_chave_blotato
CRON_SCHEDULE=0 9 * * *
```

## ⚙️ Configuração

### Variáveis de Ambiente

| Variável            | Descrição                                                     | Obrigatório              |
| ------------------- | ------------------------------------------------------------- | ------------------------ |
| `OPENAI_API_KEY`    | Chave da API OpenAI (opcional se usar Gemini)                 | Não (pelo menos uma API) |
| `GEMINI_API_KEY`    | Chave da API Google Gemini (opcional se usar OpenAI)          | Não (pelo menos uma API) |
| `AI_PROVIDER`       | Escolha: `'openai'` ou `'gemini'` (padrão: auto-detecta)      | Não                      |
| `VIDEO_PROVIDER`    | Escolha: `'veo3'` ou `'wavespeed'` (padrão: auto-detecta)     | Não                      |
| `WAVESPEED_API_KEY` | Chave da API Wavespeed AI (obrigatório se usar Wavespeed)     | Condicional              |
| `FAL_AI_API_KEY`    | Chave da API Fal AI                                           | Sim                      |
| `BLOTATO_API_KEY`   | Chave da API Blotato                                          | Sim                      |
| `CRON_SCHEDULE`     | Cronograma de execução (padrão: `0 9 * * *` = 9h diariamente) | Não                      |

### Cronograma (CRON_SCHEDULE)

O formato do cronograma segue o padrão cron:

```
┌───────────── minuto (0 - 59)
│ ┌─────────── hora (0 - 23)
│ │ ┌───────── dia do mês (1 - 31)
│ │ │ ┌─────── mês (1 - 12)
│ │ │ │ ┌───── dia da semana (0 - 6) (0 = domingo)
│ │ │ │ │
* * * * *
```

Exemplos:

- `0 9 * * *` - Todo dia às 9:00
- `0 */6 * * *` - A cada 6 horas
- `0 9 * * 1` - Toda segunda-feira às 9:00
- `30 14 * * *` - Todo dia às 14:30

## 🎮 Uso

### Execução Manual

Para executar o bot uma vez manualmente:

```bash
npm start
```

### Execução Agendada

Para executar o bot em modo agendado (usa o CRON_SCHEDULE do .env):

```bash
npm run schedule
```

### Modo Desenvolvimento

Para executar com watch mode (reinicia automaticamente):

```bash
npm run dev
```

## 📁 Estrutura do Projeto

```
tiktokbot/
├── src/
│   ├── services/          # Serviços de APIs externas
│   │   ├── openai.js      # Geração de ideias e prompts
│   │   ├── wavespeed.js   # Geração de clipes de vídeo
│   │   ├── falAI.js       # Som e edição de vídeo
│   │   └── blotato.js     # Upload e publicação
│   ├── utils/             # Utilitários
│   │   ├── sceneExtractor.js  # Extração de cenas
│   │   ├── wait.js        # Funções de polling/espera
│   │   └── storage.js     # Armazenamento JSON local
│   ├── config/
│   │   └── env.js         # Configuração de ambiente
│   ├── data/
│   │   └── ideas.json     # Armazenamento de ideias (gerado automaticamente)
│   ├── index.js           # Fluxo principal
│   └── scheduler.js       # Agendador com cron
├── .env.example           # Template de variáveis de ambiente
├── .gitignore
├── package.json
└── README.md
```

## 🔄 Fluxo de Execução

O bot segue esta sequência exata (replicando o workflow n8n original):

1. **Geração de Ideia**: Cria uma ideia criativa usando OpenAI
2. **Salvamento**: Salva a ideia no arquivo JSON local
3. **Geração de Prompts**: Cria prompts detalhados para cada cena
4. **Extração de Cenas**: Extrai descrições individuais de cada cena
5. **Geração de Clipes**: Para cada cena, gera um clipe de 10 segundos
6. **Coleta de URLs**: Coleta todas as URLs dos clipes gerados
7. **Geração de Som**: Gera som ASMR baseado no prompt de som
8. **Mesclagem**: Une todos os clipes em um vídeo final
9. **Salvamento Final**: Salva a URL do vídeo final no JSON
10. **Upload**: Faz upload do vídeo para o Blotato
11. **Publicação**: Publica em todas as redes sociais configuradas
12. **Atualização**: Atualiza o status final

## 📊 Armazenamento de Dados

As ideias são armazenadas localmente em `src/data/ideas.json` com a seguinte estrutura:

```json
[
  {
    "id": "1",
    "idea": "Descrição da ideia",
    "caption": "Legenda com hashtags",
    "production": "for production|done|Publish",
    "sound_prompt": "Descrição do som",
    "environment_prompt": "Descrição do ambiente",
    "final_output": "URL do vídeo final"
  }
]
```

## 🔑 Como Obter as API Keys

### Google Gemini API (Recomendado - Modo Pro com Veo 3)

1. Acesse https://aistudio.google.com/
2. Faça login com sua conta Google
3. Vá em "Get API key" ou "API Keys"
4. Crie uma nova chave de API
5. **Para usar Veo 3**: Certifique-se de ter acesso ao Veo 3 no seu plano Gemini Pro
6. O bot já está configurado para usar Veo 3 se você tiver a chave Gemini e configurar `VIDEO_PROVIDER=veo3`

### OpenAI API

1. Acesse https://platform.openai.com/
2. Crie uma conta ou faça login
3. Vá em "API keys"
4. Crie uma nova chave

### Wavespeed AI (Alternativa ao Veo 3)

1. Acesse https://wavespeed.ai/
2. Crie uma conta
3. Vá nas configurações da API
4. Gere uma nova chave
5. **Nota**: Use apenas se não tiver acesso ao Veo 3 do Gemini

### Fal AI

1. Acesse https://fal.ai/
2. Crie uma conta
3. Acesse o dashboard
4. Gere uma API key

### Blotato

1. Acesse https://blotato.com/
2. Crie uma conta
3. Configure suas contas das redes sociais
4. Gere uma API key

## ⚠️ Notas Importantes

- **Escolha de API de IA**: O bot suporta tanto OpenAI quanto Google Gemini. Se você tiver plano Pro no Gemini, é recomendado usar o Gemini configurando `AI_PROVIDER=gemini` no `.env`. O sistema usa automaticamente Gemini se detectar a chave, mas você pode forçar com `AI_PROVIDER`.

- **Escolha de Provider de Vídeo**: O bot suporta **Veo 3** (Gemini) e **Wavespeed (Seedance)**. Se você tiver acesso ao Veo 3 no seu plano Gemini Pro, é altamente recomendado usar configurando `VIDEO_PROVIDER=veo3`. O sistema detecta automaticamente se você tem Gemini e sugere Veo 3, mas você pode escolher manualmente.

- **Tempos de Espera**: O processo pode levar vários minutos, pois cada etapa tem tempos de processamento:

  - Geração de clipes: ~4 minutos cada
  - Geração de som: ~4 minutos
  - Mesclagem de vídeo: ~4 minutos

- **Rate Limits**: Algumas APIs podem ter limites de requisições. O código já inclui intervalos entre requisições.

- **Erros**: Se uma etapa falhar, o processo tentará continuar quando possível. Verifique os logs para detalhes.

- **Blotato API**: A URL e estrutura da API Blotato podem precisar ser ajustadas conforme a documentação oficial mais recente.

## 🐛 Troubleshooting

### Erro: "Missing environment variables"

- Verifique se o arquivo `.env` existe e contém todas as chaves necessárias

### Erro: "Timeout na operação"

- Algumas APIs podem demorar mais que o esperado. Ajuste os timeouts em `src/utils/wait.js` se necessário

### Erro: "Não foi possível obter URL"

- Verifique se a estrutura de resposta da API mudou. Pode ser necessário ajustar os extractors em `src/index.js`

### Vídeos não estão sendo publicados

- Verifique se suas contas estão conectadas no Blotato
- Confirme se a API key do Blotato está correta
- Verifique os logs para erros específicos de cada plataforma

## 📝 Logs

O bot gera logs detalhados durante a execução, mostrando:

- Progresso de cada etapa
- URLs geradas
- Status de publicação
- Erros encontrados

## 🔒 Segurança

- **NUNCA** commite o arquivo `.env` no git
- Mantenha suas API keys seguras
- O arquivo `ideas.json` contém dados sensíveis e está no `.gitignore`

## 📄 Licença

ISC

## 🤝 Suporte

Este projeto foi convertido de um workflow n8n. Se precisar de ajuda:

1. Verifique os logs de erro
2. Confirme que todas as API keys estão corretas
3. Verifique a documentação oficial de cada serviço usado

## 📚 Referências

- [Google Gemini API Documentation](https://ai.google.dev/docs)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Wavespeed AI](https://wavespeed.ai/)
- [Fal AI Documentation](https://fal.ai/)
- [Blotato Documentation](https://docs.blotato.com/)
- [Node Cron](https://github.com/node-cron/node-cron)
