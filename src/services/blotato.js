import axios from 'axios';
import config from '../config/env.js';

// Nota: URLs e estrutura da API Blotato podem precisar ser ajustadas
// conforme a documentação oficial da API
const BLOTATO_API_URL = 'https://api.blotato.com/v1';

/**
 * Faz upload de um vídeo para o Blotato
 * Replica o node "Upload Video to BLOTATO"
 */
export async function uploadVideo(videoUrl) {
  try {
    const response = await axios.post(
      `${BLOTATO_API_URL}/media/upload`,
      {
        url: videoUrl,
      },
      {
        headers: {
          Authorization: `Bearer ${config.blotato.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error('Erro ao fazer upload do vídeo:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Cria um post em uma plataforma específica
 * Replica os nodes de criação de posts (TikTok, YouTube, Instagram, etc.)
 */
export async function createPost(platform, mediaId, caption, options = {}) {
  const platformMap = {
    tiktok: 'tiktok',
    youtube: 'youtube',
    instagram: 'instagram',
    facebook: 'facebook',
    linkedin: 'linkedin',
    twitter: 'twitter',
    'twitter (x)': 'twitter',
    threads: 'threads',
    bluesky: 'bluesky',
    pinterest: 'pinterest',
  };

  const platformKey = platformMap[platform.toLowerCase()] || platform.toLowerCase();

  try {
    const response = await axios.post(
      `${BLOTATO_API_URL}/post/create`,
      {
        platform: platformKey,
        media_id: mediaId,
        caption: caption,
        ...options,
      },
      {
        headers: {
          Authorization: `Bearer ${config.blotato.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error(`Erro ao criar post no ${platform}:`, error.response?.data || error.message);
    throw error;
  }
}

/**
 * Publica em todas as plataformas suportadas
 */
export async function publishToAllPlatforms(mediaId, caption, platforms = null) {
  const defaultPlatforms = [
    'tiktok',
    'youtube',
    'instagram',
    'facebook',
    'linkedin',
    'twitter',
    'threads',
    'bluesky',
    'pinterest',
  ];

  const targetPlatforms = platforms || defaultPlatforms;
  const results = [];

  for (const platform of targetPlatforms) {
    try {
      const result = await createPost(platform, mediaId, caption);
      results.push({ platform, success: true, result });
      console.log(`✓ Post criado no ${platform}`);
    } catch (error) {
      results.push({ platform, success: false, error: error.message });
      console.error(`✗ Erro ao publicar no ${platform}:`, error.message);
    }
  }

  return results;
}