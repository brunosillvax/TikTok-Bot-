import axios from 'axios';
import config from '../config/env.js';

const WAVESPEED_API_URL = 'https://api.wavespeed.ai/api/v3/bytedance/seedance-v1-pro-t2v-480p';
const WAVESPEED_RESULT_URL = 'https://api.wavespeed.ai/api/v3/predictions';

/**
 * Gera um clipe de vídeo usando Wavespeed AI (Seedance)
 * Replica o node "Generate Video Clips (seedance)"
 */
export async function generateVideoClip(idea, sceneDescription, environment) {
  const prompt = `TEMA DO VÍDEO: ${idea} | O QUE ACONTECE NO VÍDEO: ${sceneDescription} | ONDE O VÍDEO É GRAVADO: ${environment}`;

  try {
    const response = await axios.post(
      WAVESPEED_API_URL,
      {
        aspect_ratio: '9:16',
        duration: 10,
        prompt: prompt,
      },
      {
        headers: {
          Authorization: `Bearer ${config.wavespeed.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao gerar clipe de vídeo:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Recupera o resultado de uma geração de vídeo
 * Replica o node "Retrieve Video Clips"
 */
export async function retrieveVideoClip(predictionId) {
  try {
    const response = await axios.get(
      `${WAVESPEED_RESULT_URL}/${predictionId}/result`,
      {
        headers: {
          Authorization: `Bearer ${config.wavespeed.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao recuperar clipe de vídeo:', error.response?.data || error.message);
    throw error;
  }
}