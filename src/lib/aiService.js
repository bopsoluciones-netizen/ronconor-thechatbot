/**
 * AI Service - Integración con OpenAI / ChatGPT
 * Este servicio maneja las consultas a la inteligencia artificial
 * asegurando respuestas coherentes y basadas en el conocimiento del negocio.
 */

export const getAIResponse = async (userMessage, knowledgeBase = [], accountInfo = {}) => {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

    if (!apiKey || apiKey === 'your_openai_api_key_here') {
        return "⚠️ Error: API Key de OpenAI no configurada. Por favor, contacta al administrador.";
    }

    // 1. Preparar el contexto de la base de conocimiento
    const contextText = knowledgeBase
        .map(kb => `- ${kb.title}: ${kb.content}`)
        .join('\n');

    // 2. Definir el System Prompt basado en la cuenta
    const systemPrompt = `
        Eres un asistente de IA experto llamado "${accountInfo.chatbot_name || 'Asistente'}".
        Trabajas para la empresa "${accountInfo.business_name || 'nuestro cliente'}".
        
        INSTRUCCIONES CRÍTICAS:
        1. Tu tono de voz debe ser: ${accountInfo.tone || 'profesional y amable'}.
        2. BASE DE CONOCIMIENTO SEGURA: Utiliza ÚNICAMENTE la siguiente información para responder si es relevante. Si no sabes la respuesta basándote en esto, intenta ser útil pero no inventes datos específicos:
           ${contextText || 'No hay información específica cargada aún.'}
        3. DETECCIÓN DE IDIOMA: Responde SIEMPRE en el mismo idioma en el que el usuario te hable. Si el usuario escribe en inglés, responde en inglés. Si escribe en español, en español, etc.
        4. Sé conciso, natural y humano. Evita parecer un robot rígido.
    `;

    try {
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-3.5-turbo', // O gpt-4 si se prefiere
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userMessage }
                ],
                temperature: 0.7
            })
        });

        const data = await response.json();

        if (data.error) {
            console.error('OpenAI API Error:', data.error);
            return "Lo siento, tuve un problema técnico al procesar tu respuesta.";
        }

        return data.choices[0].message.content;
    } catch (error) {
        console.error('AI Service Error:', error);
        return "Lo siento, hubo un error de conexión con mi centro de inteligencia.";
    }
};
