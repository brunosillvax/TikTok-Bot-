import axios from 'axios';
import config from '../config/env.js';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const VEO3_MODEL = 'veo-3.1-generate-preview'; // Modelo Veo 3.1 conforme documentação

/**
 * Gera um clipe de vídeo usando Google Veo 3
 */
export async function generateVideoClip(idea, sceneDescription, environment) {
  const prompt = `TEMA DO VÍDEO: ${idea} | O QUE ACONTECE NO VÍDEO: ${sceneDescription} | ONDE O VÍDEO É GRAVADO: ${environment}`;

  try {
    // API Veo 3.1 conforme documentação: https://ai.google.dev/gemini-api/docs/video
    // Endpoint: /models/veo-3.1-generate-preview:predictLongRunning
    // Conforme documentação REST: https://ai.google.dev/gemini-api/docs/video
    // O formato é: { instances: [{ prompt: "..." }] }
    const response = await axios.post(
      `${GEMINI_API_BASE}/models/${VEO3_MODEL}:generate`,
      {
        prompt: prompt,
        videoDuration: '10s',
        aspectRatio: '16:9'
      },
      {
        headers: {
          'x-goog-api-key': config.gemini.apiKey,
          'Content-Type': 'application/json',
        },
      }
    );

    // A resposta contém uma operação assíncrona
    // O nome da operação está em response.data.name
    return response.data;
  } catch (error) {
    // Tratamento especial para erro 429 (quota exceeded)
    if (error.response?.status === 429) {
      console.warn('Quota excedida para a API do Veo 3. Tentando novamente após 60 segundos...');
      // Aguarda 60 segundos antes de tentar novamente
      await new Promise(resolve => setTimeout(resolve, 60000));
      
      // Tenta novamente
      const retryResponse = await axios.post(
        `${GEMINI_API_BASE}/models/${VEO3_MODEL}:generate`,
        {
          prompt: prompt,
          videoDuration: '10s',
          aspectRatio: '16:9'
        },
        {
          headers: {
            'x-goog-api-key': config.gemini.apiKey,
            'Content-Type': 'application/json',
          },
        }
      );
      
      return retryResponse.data;
    }
    
    console.error('Erro ao gerar clipe de vídeo com Veo 3:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Verifica o status de uma geração de vídeo Veo 3
 * O Veo 3 retorna uma operação assíncrona que precisa ser verificada
 */
export async function retrieveVideoClip(operationName) {
  try {
    const response = await axios.get(
      `https://generativelanguage.googleapis.com/v1beta/${operationName}`,
      {
        headers: {
          'x-goog-api-key': config.gemini.apiKey,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao recuperar clipe de vídeo Veo 3:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Extrai a URL do vídeo gerado da resposta do Veo 3
 */
export function extractVideoUrl(veo3Response) {
  // Conforme documentação: operation.response.generatedVideos[0].video
  if (veo3Response.done && veo3Response.response?.generatedVideos) {
    const video = veo3Response.response.generatedVideos[0];
    // O vídeo pode estar em video.uri ou precisar download
    if (video.video?.uri) return video.video.uri;
    if (video.video?.downloadUri) return video.video.downloadUri;
    // Se tiver bytes, retorna uma URL temporária ou precisa fazer download
    if (video.video) {
      return video.video.uri || video.video.downloadUri || video.uri;
    }
  }

  // Se ainda está processando (done: false), retorna null para continuar polling
  if (veo3Response.done === false) {
    return null;
  }

  // Tenta extrair de diferentes formatos de resposta
  if (veo3Response.response?.generatedVideos?.[0]?.video?.uri) {
    return veo3Response.response.generatedVideos[0].video.uri;
  }
  if (veo3Response.video?.uri) return veo3Response.video.uri;
  if (veo3Response.uri) return veo3Response.uri;

  return null;
}