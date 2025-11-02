import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Carrega variáveis de ambiente do arquivo .env
dotenv.config({ path: join(__dirname, '../../.env') });

const config = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
  },
  gemini: {
    apiKey: process.env.GEMINI_API_KEY,
  },
  aiProvider: process.env.AI_PROVIDER || (process.env.GEMINI_API_KEY ? 'gemini' : 'openai'),
  wavespeed: {
    apiKey: process.env.WAVESPEED_API_KEY,
  },
  videoProvider: process.env.VIDEO_PROVIDER || (process.env.GEMINI_API_KEY ? 'veo3' : 'wavespeed'), // 'wavespeed' ou 'veo3'
  falAI: {
    apiKey: process.env.FAL_AI_API_KEY,
  },
  blotato: {
    apiKey: process.env.BLOTATO_API_KEY,
  },
  cron: {
    schedule: process.env.CRON_SCHEDULE || '0 9 * * *',
  },
};

// Validação de credenciais obrigatórias
const videoProvider = config.videoProvider;
const requiredVars = [
  'FAL_AI_API_KEY',
  'BLOTATO_API_KEY',
];

// Se usar Wavespeed, precisa da chave Wavespeed
if (videoProvider === 'wavespeed' && !config.wavespeed.apiKey) {
  requiredVars.push('WAVESPEED_API_KEY');
}

// Se usar Veo 3, precisa da chave Gemini
if (videoProvider === 'veo3' && !config.gemini.apiKey) {
  console.warn('⚠️  Usando Veo 3 mas GEMINI_API_KEY não encontrada');
}

// Validação de API de IA (pelo menos uma deve estar presente)
const aiProvider = config.aiProvider;
if (aiProvider === 'gemini' && !config.gemini.apiKey) {
  console.warn('⚠️  GEMINI_API_KEY não encontrada, mas AI_PROVIDER está configurado para "gemini"');
} else if (aiProvider === 'openai' && !config.openai.apiKey) {
  console.warn('⚠️  OPENAI_API_KEY não encontrada, mas AI_PROVIDER está configurado para "openai"');
}

const missingVars = requiredVars.filter(
  (varName) => !process.env[varName]
);

if (missingVars.length > 0) {
  console.warn(
    `⚠️  Aviso: As seguintes variáveis de ambiente estão faltando: ${missingVars.join(', ')}`
  );
  console.warn('O bot pode não funcionar corretamente sem essas credenciais.');
}

if (!config.openai.apiKey && !config.gemini.apiKey) {
  console.error('❌ Erro: É necessário pelo menos OPENAI_API_KEY ou GEMINI_API_KEY');
}

export default config;
