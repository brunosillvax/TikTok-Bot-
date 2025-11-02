import cron from 'node-cron';
import config from './config/env.js';
import generateViralVideo from './index.js';

console.log('⏰ Agendador iniciado');
console.log(`📅 Cronograma: ${config.cron.schedule}`);
console.log('💡 Use Ctrl+C para parar\n');

// Agendamento usando node-cron
cron.schedule(config.cron.schedule, async () => {
  console.log(`\n🚀 Executando geração de vídeo (${new Date().toLocaleString()})...\n`);

  try {
    await generateViralVideo();
    console.log('\n✅ Execução concluída com sucesso\n');
  } catch (error) {
    console.error('\n❌ Erro na execução agendada:', error.message);
    console.error(error.stack);
  }
});

// Mantém o processo rodando
console.log('⏳ Aguardando próxima execução agendada...\n');
