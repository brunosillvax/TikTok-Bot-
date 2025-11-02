import { readFile, writeFile } from 'fs/promises';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DATA_FILE = join(__dirname, '../data/ideas.json');

/**
 * Lê todas as ideias do arquivo JSON
 */
async function readIdeas() {
  try {
    const data = await readFile(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Se o arquivo não existir, retorna array vazio
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }
}

/**
 * Salva ideias no arquivo JSON
 */
async function writeIdeas(ideas) {
  await writeFile(DATA_FILE, JSON.stringify(ideas, null, 2), 'utf-8');
}

/**
 * Salva uma nova ideia no arquivo JSON
 * Replica o node "Save Idea & Metadata to Google Sheets"
 */
export async function saveIdea(ideaData) {
  const ideas = await readIdeas();

  // Gera um ID baseado no número de ideias existentes
  const id = ideas.length > 0 ? Math.max(...ideas.map(i => i.id || 0)) + 1 : 1;

  const newIdea = {
    id: id.toString(),
    idea: ideaData.Ideia || ideaData.idea || '',
    caption: ideaData.Legenda || ideaData.caption || '',
    production: ideaData.Status || ideaData.production || 'for production',
    sound_prompt: ideaData.Som || ideaData.sound_prompt || '',
    environment_prompt: ideaData.Ambiente || ideaData.environment_prompt || '',
    final_output: ideaData.final_output || '',
  };

  ideas.push(newIdea);
  await writeIdeas(ideas);

  return newIdea;
}

/**
 * Atualiza uma ideia existente no arquivo JSON
 * Replica o node "URL Final Video" e "Update Status to DONE"
 */
export async function updateIdea(ideaIdOrIdeaText, updates) {
  const ideas = await readIdeas();

  // Procura por ID ou pelo texto da ideia
  const index = ideas.findIndex(
    (idea) => idea.id === ideaIdOrIdeaText || idea.idea === ideaIdOrIdeaText
  );

  if (index === -1) {
    throw new Error(`Ideia não encontrada: ${ideaIdOrIdeaText}`);
  }

  // Atualiza os campos fornecidos
  ideas[index] = {
    ...ideas[index],
    ...updates,
  };

  await writeIdeas(ideas);

  return ideas[index];
}

/**
 * Busca uma ideia pelo ID ou texto
 */
export async function findIdea(ideaIdOrIdeaText) {
  const ideas = await readIdeas();

  return ideas.find(
    (idea) => idea.id === ideaIdOrIdeaText || idea.idea === ideaIdOrIdeaText
  );
}

/**
 * Lista todas as ideias
 */
export async function listIdeas() {
  return await readIdeas();
}