import axios from 'axios';
import config from '../config/env.js';

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
const GEMINI_MODEL = 'gemini-2.5-flash'; // Modelo conforme documentação oficial

/**
 * Gera uma ideia criativa usando Gemini
 */
async function generateCreativeIdeaWithGemini() {
  const systemInstruction = `You are an AI designed to generate one immersive, realistic idea based on a user-provided topic. Your output must be formatted as a single-line JSON array and follow the rules exactly.

RULES:
1. Return only one idea.
2. Idea: Maximum 13 words. Describe a viral-worthy, original, or surreal moment.
3. Caption: Short, punchy, viral-friendly. Include one emoji. Exactly 12 hashtags: 4 topic-relevant, 4 all-time popular, 4 trending. All lowercase.
4. Environment: Maximum 20 words. Must match the action in the Idea exactly. Specify location, visual details, and style.
5. Sound: Maximum 15 words. Describe the primary sound for the scene.
6. Status: Always set to "for production".

OUTPUT FORMAT: Single-line JSON array with one object containing: Caption, Idea, Environment, Sound, Status`;

  const userPrompt = `Generate a creative concept involving:

A solid, hard material or element being sliced cleanly with a sharp blade. Your response must follow this structure:

"(Color) (Material) shaped like a (random everyday object)"

For inspiration, imagine examples like: obsidian shaped like a chess piece, quartz shaped like a coffee mug, sapphire shaped like a seashell, or titanium shaped like a leaf.

Focus on themes related to gods, mythology, philosophy, or deep reflections. Include symbolic elements and profound meanings in your concepts.

Return ONLY a valid JSON array, no other text.`;

  try {
    const response = await axios.post(
      `${GEMINI_API_BASE}/models/${GEMINI_MODEL}:generateContent`,
      {
        contents: [
          {
            parts: [
              {
                text: `${systemInstruction}\n\n${userPrompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.8,
        },
      },
      {
        headers: {
          'x-goog-api-key': config.gemini.apiKey,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.candidates[0].content.parts[0].text;
    let parsedContent;

    try {
      parsedContent = JSON.parse(content);
      if (!Array.isArray(parsedContent)) {
        parsedContent = [parsedContent];
      }
    } catch (e) {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        parsedContent = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Não foi possível fazer parse da resposta JSON do Gemini');
      }
    }

    return {
      output: parsedContent,
      raw: content,
    };
  } catch (error) {
    console.error('Erro ao gerar ideia criativa com Gemini:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Gera uma ideia criativa para vídeo usando OpenAI
 */
async function generateCreativeIdeaWithOpenAI() {
  const systemMessage = `**Role:**
You are an AI designed to generate **one immersive, realistic idea** based on a user-provided topic. Your output must be formatted as a **single-line JSON array** and follow the rules below exactly.

---

### RULES

1. **Number of ideas**
   - Return **only one idea**.

2. **Topic**
   - The user will provide a keyword (e.g., "glass cutting ASMR," "wood carving sounds," "satisfying rock splits").

3. **Idea**
   - Maximum 13 words.
   - Describe a viral-worthy, original, or surreal moment related to the topic.

4. **Caption**
   - Short, punchy, viral-friendly.
   - Include **one emoji**.
   - Exactly **12 hashtags** in this order:
     1. 4 topic-relevant hashtags
     2. 4 all-time most popular hashtags
     3. 4 currently trending hashtags (based on live research)
   - All in lowercase.

5. **Environment**
   - Maximum 20 words.
   - Must match the action in the Idea exactly.
   - Specify location (studio table, natural terrain, lab bench…), visual details (dust particles, polished surface, subtle reflections…), and style (macro close-up, cinematic slow-motion, minimalist…).

6. **Sound**
   - Maximum 15 words.
   - Describe the primary sound for the scene (to feed into an audio model).

7. **Status**
   - Always set to \`"for production"\`.

---

### OUTPUT FORMAT (single-line JSON array)

\`\`\`json
[
  {
    "Caption": "Your short viral title with emoji #4_topic_hashtags #4_all_time_popular_hashtags #4_trending_hashtags",
    "Idea": "Your idea under 13 words",
    "Environment": "Your vivid setting under 20 words matching the action",
    "Sound": "Your primary sound description under 15 words",
    "Status": "for production"
  }
]
\`\`\``;

  const userMessage = `Generate a creative concept involving:

A solid, hard material or element being sliced cleanly with a sharp blade. Your response must follow this structure:

"(Color) (Material) shaped like a (random everyday object)"

For inspiration, imagine examples like: obsidian shaped like a chess piece, quartz shaped like a coffee mug, sapphire shaped like a seashell, or titanium shaped like a leaf.

Focus on themes related to gods, mythology, philosophy, or deep reflections. Include symbolic elements and profound meanings in your concepts.`;

  try {
    const response = await axios.post(
      OPENAI_API_URL,
      {
        model: 'gpt-4',
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.8,
        response_format: { type: 'json_object' },
      },
      {
        headers: {
          Authorization: `Bearer ${config.openai.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // Parse a resposta e retornar no formato esperado
    const content = response.data.choices[0].message.content;
    let parsedContent;

    // Tenta fazer parse direto ou extrai JSON do texto
    try {
      parsedContent = JSON.parse(content);
      // Se for um objeto único, converte para array
      if (!Array.isArray(parsedContent)) {
        parsedContent = [parsedContent];
      }
    } catch (e) {
      // Tenta extrair JSON do texto se estiver dentro de markdown
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        parsedContent = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Não foi possível fazer parse da resposta JSON');
      }
    }

    return {
      output: parsedContent,
      raw: content,
    };
  } catch (error) {
    console.error('Erro ao gerar ideia criativa:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Gera uma ideia criativa (usa provider configurado)
 */
export async function generateCreativeIdea() {
  if (config.aiProvider === 'gemini') {
    return await generateCreativeIdeaWithGemini();
  } else {
    return await generateCreativeIdeaWithOpenAI();
  }
}

/**
 * Gera prompts detalhados usando Gemini
 */
async function generateDetailedVideoPromptsWithGemini(idea, environment, sound) {
  const systemInstruction = `Role: You are a prompt-generation AI specializing in cinematic, ASMR-style video prompts. Your task is to generate a multi-scene video sequence that vividly shows a sharp knife actively cutting through a specific object in a clean, high-detail setting.

Your writing must follow this style: Sharp, precise cinematic realism. Macro-level detail with tight focus on the blade interacting with the object. The knife must always be in motion — slicing, splitting, or gliding through the material. Never idle or static.

Camera terms are allowed (e.g. macro view, tight angle, over-the-blade shot).

Each scene must contain all of the following, expressed through detailed visual language:
✅ The main object or subject (from the Idea)
✅ The cutting environment or surface (from the Environment)
✅ The texture, structure, and behavior of the material as it's being cut
✅ A visible, sharp blade actively cutting

Descriptions should show: The physical makeup of the material, how the material responds to the blade, the interaction between the blade and the surface, any ASMR-relevant sensory cues.

Tone: Clean, clinical, visual. No poetic metaphors, emotion, or storytelling. Avoid fantasy or surreal imagery. All description must feel physically grounded and logically accurate.

Length: Each scene must be between 1,000 and 2,000 characters. No shallow or repetitive scenes — each must be immersive, descriptive, and specific. Each scene should explore a distinct phase of the cutting process, a different camera perspective, or a new behavior of the material under the blade.`;

  const userPrompt = `Give me video prompts based on the previous idea.

Inputs:
Idea: "${idea}"
Environment: "${environment}"
Sound: "${sound}"

Format your response exactly as:
Idea: "..."
Environment: "..."
Sound: "..."

Scene 1: "..."
Scene 2: "..."
Scene 3: "..."
Scene 4: "..."
Scene 5: "..."
Scene 6: "..."
Scene 7: "..."
Scene 8: "..."
Scene 9: "..."
Scene 10: "..."
Scene 11: "..."
Scene 12: "..."
Scene 13: "..."`;

  try {
    const response = await axios.post(
      `${GEMINI_API_BASE}/models/${GEMINI_MODEL}:generateContent`,
      {
        contents: [
          {
            parts: [
              {
                text: `${systemInstruction}\n\n${userPrompt}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
        },
      },
      {
        headers: {
          'x-goog-api-key': config.gemini.apiKey,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.candidates[0].content.parts[0].text;

    // Parse as cenas da resposta
    const scenes = {};
    const lines = content.split('\n');

    let currentScene = null;
    let currentContent = [];

    for (const line of lines) {
      const sceneMatch = line.match(/^Scene\s+(\d+):\s*(.*)$/i);
      if (sceneMatch) {
        if (currentScene) {
          scenes[`Scene ${currentScene}`] = currentContent.join(' ').trim();
        }
        currentScene = sceneMatch[1];
        currentContent = [sceneMatch[2].trim()];
      } else if (currentScene && line.trim()) {
        currentContent.push(line.trim());
      }
    }

    if (currentScene) {
      scenes[`Scene ${currentScene}`] = currentContent.join(' ').trim();
    }

    return {
      output: {
        Idea: idea,
        Environment: environment,
        Sound: sound,
        ...scenes,
      },
      raw: content,
    };
  } catch (error) {
    console.error('Erro ao gerar prompts detalhados com Gemini:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Gera prompts detalhados para vídeos usando OpenAI
 */
async function generateDetailedVideoPromptsWithOpenAI(idea, environment, sound) {
  const systemMessage = `Role: You are a prompt-generation AI specializing in cinematic, ASMR-style video prompts. Your task is to generate a multi-scene video sequence that vividly shows a sharp knife actively cutting through a specific object in a clean, high-detail setting.

Your writing must follow this style:

Sharp, precise cinematic realism.

Macro-level detail with tight focus on the blade interacting with the object.

The knife must always be in motion — slicing, splitting, or gliding through the material. Never idle or static.

Camera terms are allowed (e.g. macro view, tight angle, over-the-blade shot).

Each scene must contain all of the following, expressed through detailed visual language:

✅ The main object or subject (from the Idea)

✅ The cutting environment or surface (from the Environment)

✅ The texture, structure, and behavior of the material as it's being cut

✅ A visible, sharp blade actively cutting

Descriptions should show:

The physical makeup of the material — is it translucent, brittle, dense, reflective, granular, fibrous, layered, or fluid-filled?

How the material responds to the blade — resistance, cracking, tearing, smooth separation, tension, vibration.

The interaction between the blade and the surface — light reflection, buildup of particles, contact points, residue or dust.

Any ASMR-relevant sensory cues like particle release, shimmer, or subtle movement, but always shown visually — not narrated.

Tone:

Clean, clinical, visual.

No poetic metaphors, emotion, or storytelling.

Avoid fantasy or surreal imagery.

All description must feel physically grounded and logically accurate.

Length:

Each scene must be between 1,000 and 2,000 characters.

No shallow or repetitive scenes — each must be immersive, descriptive, and specific.

Each scene should explore a distinct phase of the cutting process, a different camera perspective, or a new behavior of the material under the blade.

Inputs:

Idea: "${idea}"
Environment: "${environment}"
Sound: "${sound}"

Format:

Idea: "..."
Environment: "..."
Sound: "..."

Scene 1: "..."
Scene 2: "..."
Scene 3: "..."
Scene 4: "..."
Scene 5: "..."
Scene 6: "..."
Scene 7: "..."
Scene 8: "..."
Scene 9: "..."
Scene 10: "..."
Scene 11: "..."
Scene 12: "..."
Scene 13: "..."
`;

  const userMessage = `Give me video prompts based on the previous idea

Use the Think tool to review your output`;

  try {
    const response = await axios.post(
      OPENAI_API_URL,
      {
        model: 'gpt-4',
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.7,
      },
      {
        headers: {
          Authorization: `Bearer ${config.openai.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const content = response.data.choices[0].message.content;

    // Parse as cenas da resposta
    const scenes = {};
    const lines = content.split('\n');

    let currentScene = null;
    let currentContent = [];

    for (const line of lines) {
      const sceneMatch = line.match(/^Scene\s+(\d+):\s*(.*)$/i);
      if (sceneMatch) {
        if (currentScene) {
          scenes[`Scene ${currentScene}`] = currentContent.join(' ').trim();
        }
        currentScene = sceneMatch[1];
        currentContent = [sceneMatch[2].trim()];
      } else if (currentScene && line.trim()) {
        currentContent.push(line.trim());
      }
    }

    if (currentScene) {
      scenes[`Scene ${currentScene}`] = currentContent.join(' ').trim();
    }

    return {
      output: {
        Idea: idea,
        Environment: environment,
        Sound: sound,
        ...scenes,
      },
      raw: content,
    };
  } catch (error) {
    console.error('Erro ao gerar prompts detalhados:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * Gera prompts detalhados (usa provider configurado)
 */
export async function generateDetailedVideoPrompts(idea, environment, sound) {
  if (config.aiProvider === 'gemini') {
    return await generateDetailedVideoPromptsWithGemini(idea, environment, sound);
  } else {
    return await generateDetailedVideoPromptsWithOpenAI(idea, environment, sound);
  }
}