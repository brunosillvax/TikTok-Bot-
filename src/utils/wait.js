/**
 * Aguarda um período de tempo
 */
export function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Faz polling de uma função até que ela retorne um resultado válido
 * ou o timeout seja atingido
 */
export async function pollUntilComplete(
  checkFn,
  { interval = 30000, timeout = 240000, checkComplete = (data) => data.status === 'completed' }
) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    try {
      const result = await checkFn();

      if (checkComplete(result)) {
        return result;
      }

      // Se o status indicar erro ou falha
      if (result.status === 'failed' || result.status === 'error') {
        throw new Error(`Operação falhou: ${result.error || JSON.stringify(result)}`);
      }

      // Aguarda antes da próxima tentativa
      await sleep(interval);
    } catch (error) {
      // Se for um erro de rede, continua tentando até o timeout
      if (error.response?.status === 404 || error.response?.status === 202) {
        await sleep(interval);
        continue;
      }
      
      // Tratamento especial para erro 429 (rate limit)
      if (error.response?.status === 429) {
        console.warn('Rate limit atingido. Aguardando 60 segundos antes de tentar novamente...');
        await sleep(60000); // Aguarda 60 segundos
        continue; // Continua tentando
      }
      
      throw error;
    }
  }

  throw new Error(`Timeout: A operação não foi concluída em ${timeout}ms`);
}