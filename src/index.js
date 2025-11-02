import { generateCreativeIdea, generateDetailedVideoPrompts } from './services/openai.js';
import * as wavespeedService from './services/wavespeed.js';
import * as veo3Service from './services/veo3.js';
import { generateASMRSound, retrieveSoundOutput, mergeClips, retrieveMergedVideo } from './services/falAI.js';
import { uploadVideo, publishToAllPlatforms } from './services/blotato.js';
import { saveIdea, updateIdea, findIdea } from './utils/storage.js';
import { extractSceneDescriptions } from './utils/sceneExtractor.js';
import { pollUntilComplete, sleep } from './utils/wait.js';
import config from './config/env.js';

/**
 * Função principal que executa o fluxo completo de geração de vídeo
 * Replica a ordem exata do workflow n8n
 */
async function generateViralVideo() {
  try {
    console.log('🎬 Iniciando geração de vídeo viral...\n');

    // Step 1: Gerar ideia criativa
    console.log('📝 Step 1: Gerando ideia criativa...');
    const ideaResult = await generateCreativeIdea();
    const ideaData = ideaResult.output[0];
    console.log(`✓ Ideia gerada: ${ideaData.Ideia}`);
    console.log(`  Legenda: ${ideaData.Legenda}\n`);

    // Step 2: Salvar ideia no arquivo JSON
    console.log('💾 Step 2: Salvando ideia...');
    const savedIdea = await saveIdea({
      Ideia: ideaData.Ideia,
      Legenda: ideaData.Legenda,
      Ambiente: ideaData.Ambiente,
      Som: ideaData.Som,
      Status: ideaData.Status,
    });
    console.log(`✓ Ideia salva com ID: ${savedIdea.id}\n`);

    // Step 3: Gerar prompts detalhados
    console.log('✍️  Step 3: Gerando prompts detalhados para vídeo...');
    const promptsResult = await generateDetailedVideoPrompts(
      ideaData.Ideia,
      ideaData.Ambiente,
      ideaData.Som
    );
    console.log(`✓ Prompts detalhados gerados\n`);

    // Step 4: Extrair descrições individuais das cenas
    console.log('🎞️  Step 4: Extraindo descrições das cenas...');
    const scenes = extractSceneDescriptions(promptsResult.output);
    console.log(`✓ ${scenes.length} cenas extraídas\n`);

    // Step 5: Gerar clipes de vídeo para cada cena
    const videoProvider = config.videoProvider;
    console.log(`🎥 Step 5: Gerando clipes de vídeo usando ${videoProvider === 'veo3' ? 'Veo 3 (Gemini)' : 'Wavespeed (Seedance)'}...`);
    const videoClips = [];

    // Seleciona o serviço correto baseado na configuração
    const videoService = videoProvider === 'veo3' ? veo3Service : wavespeedService;

    for (let i = 0; i < scenes.length; i++) {
      const scene = scenes[i];
      console.log(`  Gerando clipe ${i + 1}/${scenes.length}...`);

      try {
        // Gera o clipe
        const clipResult = await videoService.generateVideoClip(
          promptsResult.output.Ideia,
          scene.description,
          promptsResult.output.Ambiente
        );

        // Aguarda a geração (4 minutos = 240000ms)
        console.log(`  Aguardando geração do clipe ${i + 1}...`);

        let clipId, operationName;

        if (videoProvider === 'veo3') {
          // Veo 3 retorna uma operação assíncrona com nome em response.data.name
          operationName = clipResult.name || clipResult.operation?.name;
          clipId = operationName;

          if (!clipId) {
            console.error(`  ✗ Não foi possível obter operation name do Veo 3`);
            continue;
          }
        } else {
          // Wavespeed retorna um ID de predição
          clipId = clipResult.data?.id || clipResult.id;
        }

        const finalClip = await pollUntilComplete(
          () => videoService.retrieveVideoClip(clipId),
          {
            interval: 30000, // Verifica a cada 30 segundos
            timeout: 240000, // 4 minutos
            checkComplete: (data) => {
              if (videoProvider === 'veo3') {
                // Veo 3: verifica se a operação está completa
                return data.done === true || !!veo3Service.extractVideoUrl(data);
              } else {
                // Wavespeed: verifica status da predição
                return data.status === 'completed' || data.data?.status === 'completed' || !!data.video?.url || !!data.data?.outputs?.[0];
              }
            },
          }
        );

        // Extrai a URL do vídeo
        let videoUrl;
        if (videoProvider === 'veo3') {
          videoUrl = veo3Service.extractVideoUrl(finalClip);
        } else {
          videoUrl = finalClip.video?.url || finalClip.data?.outputs?.[0] || finalClip.data?.video?.url || finalClip.url;
        }

        if (videoUrl) {
          videoClips.push({ description: scene.description, video: { url: videoUrl } });
          console.log(`  ✓ Clipe ${i + 1} gerado: ${videoUrl}`);
        } else {
          console.error(`  ✗ Não foi possível obter URL do clipe ${i + 1}`);
        }

        // Intervalo entre gerações (3 segundos conforme workflow)
        if (i < scenes.length - 1) {
          await sleep(3000);
        }
      } catch (error) {
        console.error(`  ✗ Erro ao gerar clipe ${i + 1}:`, error.message);
        // Continua mesmo se um clipe falhar
      }
    }

    if (videoClips.length === 0) {
      throw new Error('Nenhum clipe foi gerado com sucesso');
    }

    console.log(`\n✓ ${videoClips.length} clipes gerados com sucesso\n`);

    // Step 6: Listar URLs dos clipes para stitching
    console.log('🔗 Step 6: Listando URLs dos clipes...');
    const videoUrls = videoClips.map((clip) => clip.video.url);
    console.log(`✓ ${videoUrls.length} URLs coletadas\n`);

    // Step 7: Gerar som ASMR
    console.log('🔊 Step 7: Gerando som ASMR...');
    const soundResult = await generateASMRSound(ideaData.Som, videoUrls[0]);
    const soundRequestId = soundResult.request_id || soundResult.id;
    console.log(`  Request ID: ${soundRequestId}`);

    // Aguarda a geração do som (4 minutos)
    console.log('  Aguardando geração do som...');
    const finalSound = await pollUntilComplete(
      () => retrieveSoundOutput(soundRequestId),
      {
        interval: 30000,
        timeout: 240000,
        checkComplete: (data) => {
          return data.status === 'completed' || !!data.video?.url || !!data.output?.video_url;
        },
      }
    );

    const soundVideoUrl = finalSound.video?.url || finalSound.output?.video_url || finalSound.video_url;
    console.log(`✓ Som ASMR gerado\n`);

    // Step 8: Mesclar clipes em vídeo final
    console.log('🎬 Step 8: Mesclando clipes em vídeo final...');
    const mergeResult = await mergeClips(videoUrls);
    const mergeRequestId = mergeResult.request_id || mergeResult.id;
    console.log(`  Request ID: ${mergeRequestId}`);

    // Aguarda a renderização (4 minutos)
    console.log('  Aguardando renderização...');
    const finalVideo = await pollUntilComplete(
      () => retrieveMergedVideo(mergeRequestId),
      {
        interval: 30000,
        timeout: 240000,
        checkComplete: (data) => {
          return data.status === 'completed' || !!data.video?.url || !!data.output?.video_url || !!data.video_url;
        },
      }
    );

    const finalVideoUrl = finalVideo.video?.url || finalVideo.output?.video_url || finalVideo.video_url;
    console.log(`✓ Vídeo final gerado: ${finalVideoUrl}\n`);

    // Step 9: Salvar URL final no arquivo JSON
    console.log('💾 Step 9: Salvando URL final do vídeo...');
    await updateIdea(savedIdea.idea, {
      final_output: finalVideoUrl,
      production: 'done',
    });
    console.log(`✓ URL final salva\n`);

    // Step 10: Upload para Blotato
    console.log('☁️  Step 10: Fazendo upload para Blotato...');
    const uploadResult = await uploadVideo(finalVideoUrl);
    const mediaId = uploadResult.id || uploadResult.media_id || uploadResult.data?.id;
    console.log(`✓ Upload concluído. Media ID: ${mediaId}\n`);

    // Step 11: Publicar em todas as redes sociais
    console.log('📱 Step 11: Publicando em todas as redes sociais...');
    const publishResults = await publishToAllPlatforms(mediaId, ideaData.Caption);

    const successful = publishResults.filter((r) => r.success).length;
    const failed = publishResults.filter((r) => !r.success).length;
    console.log(`✓ Publicado em ${successful} plataformas`);
    if (failed > 0) {
      console.log(`  ⚠️  Falhou em ${failed} plataformas`);
    }
    console.log();

    // Step 12: Atualizar status final
    console.log('✅ Step 12: Atualizando status final...');
    await updateIdea(savedIdea.idea, {
      production: 'Publish',
    });
    console.log(`✓ Status atualizado para "Publish"\n`);

    console.log('🎉 Processo concluído com sucesso!');
    console.log(`📊 Resumo:`);
    console.log(`   - Ideia: ${ideaData.Idea}`);
    console.log(`   - Clipes gerados: ${videoClips.length}`);
    console.log(`   - Vídeo final: ${finalVideoUrl}`);
    console.log(`   - Plataformas publicadas: ${successful}`);

    return {
      success: true,
      idea: savedIdea,
      finalVideoUrl,
      publishResults,
    };
  } catch (error) {
    console.error('\n❌ Erro no processo:', error.message);
    console.error(error.stack);
    throw error;
  }
}

// Executa se chamado diretamente
const isMainModule = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));
if (isMainModule || process.argv[1]?.includes('index.js')) {
  generateViralVideo()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Erro fatal:', error);
      process.exit(1);
    });
}

export default generateViralVideo;