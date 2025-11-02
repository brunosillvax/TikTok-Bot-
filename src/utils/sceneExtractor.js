/**
 * Extrai descrições individuais de cenas do output do OpenAI
 * Replica o node "Extract Individual Scene Descriptions"
 */
export function extractSceneDescriptions(inputData) {
  function findSceneEntries(obj) {
    const scenes = [];

    for (const [key, value] of Object.entries(obj)) {
      if (key.toLowerCase().startsWith('cena') && typeof value === 'string') {
        scenes.push(value);
      } else if (typeof value === 'object' && value !== null) {
        scenes.push(...findSceneEntries(value));
      }
    }

    return scenes;
  }

  try {
    const scenes = findSceneEntries(inputData);

    if (scenes.length === 0) {
      throw new Error('Nenhuma cena encontrada.');
    }

    const output = scenes.map((scene) => ({ description: scene }));
    return output;
  } catch (e) {
    throw new Error(`Não foi possível extrair as cenas corretamente. Detalhes: ${e.message}`);
  }
}