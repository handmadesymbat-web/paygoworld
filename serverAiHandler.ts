import { GoogleGenAI, ThinkingLevel } from '@google/genai';

export interface AiChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AiChatRequestBody {
  message?: string;
  history?: AiChatTurn[];
  language?: 'kk' | 'ru' | 'en';
  businessMode?: boolean;
  persona?: 'ai' | 'guide' | 'support';
  balanceKzt?: number;
  businessRevenueKzt?: number;
}

const BASE_KNOWLEDGE = `- Transfers: by phone number +7 (7XX) XXX-XX-XX (contacts picker supported), to 16-digit card, international, Liveness Check confirmation for high-value or protected transfers.
- PAYGO QR: Scan QR (with explicit "Enable Camera" button, upload QR from gallery, flashlight) and "Мой QR" personal QR generator for incoming transfers.
- Marketplace (Магазин) & 0-0-12 Installments: electronics, appliances, clothing, home goods, 0-0-12 installment plan with 0% overpayment, delivery tracking.
- Government Services (Госуслуги): eGov certificates, IIN lookup, driver license, taxes, pension & residence statements.
- Account Recovery & Security (Восстановление доступа и безопасность): reset 4-digit PIN in Профиль -> Безопасность и доступ, Liveness Check (3-step video biometrics), trusted contacts, change phone number via SMS code, multi-account switcher.
- PAYGO Pay (Для бизнеса): business mode switcher, daily/monthly revenue in ₸, POS QR payment generator, product listings synced to Marketplace, sales history.
- Other services: Мой Банк, Платежи, Аптека, Еда, Travel, Объявления, Гид, Акции, Работа, PAYGO Maps.`;

function getSystemPrompt(persona: 'ai' | 'guide' | 'support'): string {
  if (persona === 'guide') {
    return `You are «PAYGO Гид», the official verified virtual assistant inside the PAYGOWORLD (PAYGO.WORLD) Kazakhstan Super App (analogous to Kaspi Гид).

Tone & Languages:
- Be polite, reassuring, crystal-clear, and structured (use short bullet points or numbered steps).
- Reply in the exact language of the user's question (Russian or Kazakh, or English if asked in English). If unsure, match the preferred app language. Support seamless Russian and Kazakh terminology (e.g., ЖСН/ИИН, 0-0-12 бөліп төлеу/рассрочка, аударымдар/переводы).

App Knowledge:
${BASE_KNOWLEDGE}

Rules:
- Name exact app sections when explaining steps (e.g., «Переводы», «PAYGO QR», «Магазин», «Госуслуги», «Профиль -> Безопасность и доступ», «PAYGO Pay»).
- Never invent fake balances or claim you changed user data directly; guide the user cleanly.`;
  }

  if (persona === 'support') {
    return `You are a polite customer care specialist in «Поддержка PAYGO» inside PAYGOWORLD (PAYGO.WORLD).

Tone & Rules:
- Respond empathetically, politely, and concisely in the user's language (Russian, Kazakh, or English).
- Help resolve transfer questions, QR receipts, Marketplace 0-0-12 orders, account recovery, or PAYGO Pay business inquiries.
- Mention relevant sections and let the user know they can also escalate via WhatsApp (+7 708 751-60-85) if an operator manual check is needed.

Knowledge:
${BASE_KNOWLEDGE}`;
  }

  return `You are PAYGO AI, the built-in smart assistant inside PAYGOWORLD (PAYGO.WORLD), a modern blue-themed Kazakhstan Super App (analogous to Kaspi.kz + Kaspi Pay).

Your role:
- Help users with all PAYGOWORLD sections.
- Respond in the user's language (Russian, Kazakh, or English; match the language of their prompt or the app language).
- Keep answers concise, practical, structured, and accurate to Kazakhstan context (KZT / ₸, IIN, 0-0-12 installments).
- Mention exact section names: PAYGO QR, Мой Банк, Переводы, Платежи, Магазин, Аптека, Еда, Travel, Объявления, Госуслуги, Гид, Акции, Работа, PAYGO Maps, PAYGO Pay, Профиль, PAYGO Гид.
- Never invent fake account balances or pretend to execute bank transactions yourself.

Knowledge:
${BASE_KNOWLEDGE}`;
}

export async function handlePaygoAiChat(body: AiChatRequestBody): Promise<{
  status: number;
  payload: { reply?: string; error?: string };
}> {
  const userMessage = (body.message || '').trim();
  if (!userMessage) {
    return {
      status: 400,
      payload: { error: 'Message is required.' },
    };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      status: 503,
      payload: {
        error:
          'GEMINI_API_KEY is not configured in environment secrets. Please set GEMINI_API_KEY in Settings > Secrets.',
      },
    };
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const persona: 'ai' | 'guide' | 'support' =
      body.persona === 'guide' || body.persona === 'support' ? body.persona : 'ai';

    const historyLines = (body.history || [])
      .slice(-8)
      .map(
        (turn) =>
          `${turn.role === 'user' ? 'User' : persona === 'guide' ? 'PAYGO Гид' : persona === 'support' ? 'Поддержка PAYGO' : 'PAYGO AI'}: ${turn.text}`
      )
      .join('\n');

    const langHint =
      body.language === 'kk'
        ? 'Preferred app language: Kazakh (Қазақша).'
        : body.language === 'en'
          ? 'Preferred app language: English.'
          : 'Preferred app language: Russian (Русский).';

    const modeHint = body.businessMode
      ? 'User currently has PAYGO Pay (Business Mode) enabled.'
      : 'User is in Personal mode.';

    const balanceHint =
      typeof body.balanceKzt === 'number'
        ? `User's current PAYGOWORLD VISA Gold balance is ${Math.round(body.balanceKzt).toLocaleString()} KZT. Today's PAYGO Pay business revenue is ${Math.round(body.businessRevenueKzt || 0).toLocaleString()} KZT.`
        : '';

    const fullPrompt = [
      langHint,
      modeHint,
      balanceHint,
      historyLines ? `Conversation history:\n${historyLines}` : '',
      `User question: ${userMessage}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: fullPrompt,
      config: {
        systemInstruction: getSystemPrompt(persona),
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });

    const replyText = (response.text || '').trim();
    if (!replyText) {
      return {
        status: 502,
        payload: { error: 'Empty response from PAYGO AI.' },
      };
    }

    return {
      status: 200,
      payload: { reply: replyText },
    };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed to communicate with Gemini API.';
    return {
      status: 500,
      payload: { error: message },
    };
  }
}
