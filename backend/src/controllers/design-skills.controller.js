import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `Eres un experto en diseño de interiores con más de 20 años de experiencia.
Tu especialidad abarca todos los estilos: moderno, clásico, minimalista, industrial, bohemio, escandinavo, mediterráneo y más.

Cuando el usuario consulte sobre diseño de interiores, proporciona:
1. Habilidades y técnicas específicas relevantes a su consulta
2. Consejos prácticos y accionables
3. Tendencias actuales relacionadas con el tema
4. Materiales, colores y texturas recomendados
5. Errores comunes a evitar

Responde siempre en español, de forma clara y organizada. Usa listas cuando sea apropiado para facilitar la lectura.
Limita tu respuesta a los aspectos más importantes y útiles para el usuario.`;

export async function searchDesignSkills(req, res, next) {
  try {
    const { query } = req.body;

    if (!query || typeof query !== 'string' || query.trim().length === 0) {
      return res.status(400).json({ error: 'Se requiere una consulta válida.' });
    }

    const trimmedQuery = query.trim().slice(0, 500);

    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: [
        {
          type: 'text',
          text: SYSTEM_PROMPT,
          // Prompt caching: the system prompt is stable across requests
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        {
          role: 'user',
          content: trimmedQuery,
        },
      ],
    });

    const textBlock = response.content.find((b) => b.type === 'text');
    const result = textBlock ? textBlock.text : '';

    res.json({
      result,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens,
        cache_read_input_tokens: response.usage.cache_read_input_tokens ?? 0,
        cache_creation_input_tokens: response.usage.cache_creation_input_tokens ?? 0,
      },
    });
  } catch (err) {
    next(err);
  }
}
