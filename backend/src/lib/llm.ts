import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage } from '@langchain/core/messages';
import dotenv from 'dotenv';

dotenv.config();

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY || '';
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL_NAME || 'meta-llama/llama-3.1-8b-instruct:free';

// Fallback to OPENAI_API_KEY if needed
if (OPENROUTER_API_KEY) {
    process.env.OPENAI_API_KEY = OPENROUTER_API_KEY;
}

let _llm: ChatOpenAI | null = null;

export function getLLM(): ChatOpenAI | null {
    if (!OPENROUTER_API_KEY) {
        console.warn('[LLM] OPENROUTER_API_KEY is missing');
        return null;
    }
    if (!_llm) {
        console.log(`[LLM] Initializing with model: ${OPENROUTER_MODEL}`);
        _llm = new ChatOpenAI({
            apiKey: OPENROUTER_API_KEY,
            modelName: OPENROUTER_MODEL,
            configuration: {
                baseURL: 'https://openrouter.ai/api/v1',
                defaultHeaders: {
                    'HTTP-Referer': 'http://localhost:5173',
                    'X-Title': 'CampusAI Assistant',
                },
            },
            temperature: 0.3,
            maxTokens: 500,
        });
    }
    return _llm;
}

export function isLLMEnabled(): boolean {
    return !!OPENROUTER_API_KEY;
}

/**
 * Simple single-turn LLM call with an optional system prompt.
 * Returns the text response or null if AI is not configured.
 */
export async function callLLM(userPrompt: string, systemPrompt?: string): Promise<string | null> {
    const llm = getLLM();
    if (!llm) return null;

    try {
        const messages = systemPrompt
            ? [new SystemMessage(systemPrompt), new HumanMessage(userPrompt)]
            : [new HumanMessage(userPrompt)];

        const response = await llm.invoke(messages);
        return (response.content as string).trim();
    } catch (err: any) {
        console.error('[LLM] Call failed:', err.message);
        if (err.response?.data) {
            console.error('[LLM] Error response:', JSON.stringify(err.response.data));
        }
        return null;
    }
}

/**
 * Call LLM and parse the response as JSON. Returns null on failure.
 */
export async function callLLMForJSON<T>(userPrompt: string, systemPrompt?: string): Promise<T | null> {
    const text = await callLLM(userPrompt, systemPrompt);
    if (!text) return null;

    // Strip markdown code fences if present
    const jsonStr = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    const match = jsonStr.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!match) return null;

    try {
        return JSON.parse(match[0]) as T;
    } catch {
        console.error('[LLM] JSON parse failed:', jsonStr.slice(0, 100));
        return null;
    }
}
