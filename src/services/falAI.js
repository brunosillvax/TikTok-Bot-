import axios from 'axios';
import config from '../config/env.js';

const FAL_AI_BASE_URL = 'https://queue.fal.run';

/**
 * Gera som ASMR usando Fal AI mmaudio-v2
 * Replica o node "Generate ASMR Sound (Fal AI)"
 */
export async function generateASMRSound(soundPrompt, videoUrl) {
  try {
    const response = await axios.post(
      `${FAL_AI_BASE_URL}/fal-ai/mmaudio-v2`,
      {
        prompt: `Efeitos sonoros ASMR calmantes. ${soundPrompt}`,
        duration: 10,
        video_url: videoUrl,
      },
      {
        headers: {
          Authorization: `Key ${config.falAI.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao gerar som ASMR:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Recupera o resultado da geração de som
 * Replica o node "Retrieve Final Sound Output"
 */
export async function retrieveSoundOutput(requestId) {
  try {
    const response = await axios.get(
      `${FAL_AI_BASE_URL}/fal-ai/mmaudio-v2/requests/${requestId}`,
      {
        headers: {
          Authorization: `Key ${config.falAI.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao recuperar som:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Mescla clipes de vídeo em um vídeo final usando Fal AI ffmpeg-api
 * Replica o node "Merge Clips into Final Video (Fal AI)"
 */
export async function mergeClips(videoUrls) {
  // Cria keyframes para cada clipe (10 segundos cada)
  const keyframes = videoUrls.map((url, index) => ({
    url: url,
    timestamp: index * 10,
    duration: 10,
  }));

  try {
    const response = await axios.post(
      `${FAL_AI_BASE_URL}/fal-ai/ffmpeg-api/compose`,
      {
        tracks: [
          {
            id: '1',
            type: 'video',
            keyframes: keyframes,
          },
        ],
      },
      {
        headers: {
          Authorization: `Key ${config.falAI.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao mesclar clipes:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Recupera o resultado do vídeo mesclado
 * Replica o node "Retrieve Final Merged Video"
 */
export async function retrieveMergedVideo(requestId) {
  try {
    const response = await axios.get(
      `${FAL_AI_BASE_URL}/fal-ai/ffmpeg-api/requests/${requestId}`,
      {
        headers: {
          Authorization: `Key ${config.falAI.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao recuperar vídeo mesclado:', error.response?.data || error.message);
    throw error;
  }
}