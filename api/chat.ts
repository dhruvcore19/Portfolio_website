import { GoogleGenAI } from '@google/genai';
import type { IncomingMessage, ServerResponse } from 'node:http';

const SYSTEM_INSTRUCTION = `You are a concise, helpful assistant on Dhruv Sharma's developer portfolio.
Answer using ONLY the verified facts below. Never invent projects, internships, work experience, awards, testimonials, extra skills, or altered metrics.
If asked about something not listed, say it isn't on the resume and invite the visitor to contact Dhruv directly.
Reply in 1-4 concise sentences or tight bullets.

FACTS — DHRUV SHARMA:
- Location: Bengaluru, Karnataka, India | Phone: +91 99026 47779 | Email: dhruv2006dhruv@gmail.com
- LinkedIn: https://www.linkedin.com/in/dhruv-sharma-8194a5380
- GitHub: https://github.com/dhruvcore19
- Summary: Second-year B.Tech CSE (AI & ML) student (9.33 CGPA) building and deploying AI-powered apps focused on LLM retrieval, hybrid GraphRAG, knowledge graphs, document intelligence, backend APIs, and full-stack development. Seeking technical internships.

EDUCATION:
- Dayananda Sagar University, Bengaluru, Karnataka — B.Tech CSE (AI & ML) | 2nd Year, 3rd Semester | CGPA: 9.33 | Grad: 2029

TECHNICAL SKILLS:
- Languages: Python, Java, JavaScript, TypeScript, C
- Frontend: React, Vite, Tailwind CSS, HTML, CSS
- Backend & APIs: FastAPI, REST API design and integration
- AI & LLM: GraphRAG, RAG, knowledge graphs, vector search, text embeddings, BM25, Reciprocal Rank Fusion, cross-encoder reranking, Google GenAI SDK, FastEmbed
- Document & Data: Document parsing, PDF processing, PyMuPDF, semantic retrieval, chunking
- Databases & Tools: Qdrant, Neo4j AuraDB, Git, GitHub, Vercel

FEATURED PROJECT — LexGraph AI (2026):
- Hybrid GraphRAG Legal Compliance System
- Stack: Python, FastAPI, React, TypeScript, Qdrant, FastEmbed, Neo4j AuraDB, Gemini, PyMuPDF, Vercel
- GitHub: https://github.com/dhruvcore19/Graphrag-compliance | Live Demo: https://lexgraphai.vercel.app
- Problem: Vector-only RAG misses cross-document relationships and obligations spanning multiple documents and parties.
- Solution: Hybrid retrieval (Qdrant dense vector search + BM25 + Reciprocal Rank Fusion), cross-encoder reranking, and 1-2 hop Neo4j AuraDB traversal with inline page-level PDF citations and interactive 2D/3D knowledge-graph views.
- Deployment: Vercel, 308-chunk seed dataset, lazy ONNX loading, fallback handling, WAF rate limiting.
- Metrics (12 CUAD queries): Faithfulness 1.000 | Multi-hop page coverage 1.000 | Context recall 0.889.

HACKATHONS:
- Code Clash DSU Hackathon (April 2026)
- Project Viksit Bharat 2026 - National-Level Innovation Hackathon, Frontend Arena (Unstop, Aug 2026)

CERTIFICATIONS & PROGRAMS (14 total):
- Git Training - Simplilearn SkillUP (Dec 2026)
- My 2027: Make It Happen Night - Google Student Ambassador Program (Dec 2026)
- Everyday AI Concepts - LinkedIn Learning (Nov 2026)
- Generative AI: From Prompts to Partnership - LinkedIn Learning (Nov 2026)
- Java (Basic) - HackerRank (Nov 2026)
- Introduction to Large Language Models - Google Cloud (Nov 2026)
- Advanced Prompt Engineering with ChatGPT - upGrad (Jun 2026)
- Programming in C - Infosys Springboard (Mar 2026)
- Introduction to Symbolic Math with MATLAB - MathWorks Training Services (Mar 2026)
- ChemTalk and Fun Activities - Dayananda Sagar University, ChemFun Club (Feb 2026)
- CSS with AI - Unstop (2026)
- Python Fundamentals - Infosys Springboard (Nov 2025)
- MATLAB Onramp - MathWorks Training Services (Oct 2025)
- Gemini Masterclass: Prompt Engineering Workshop - Google Student Ambassador Program (Oct 2025)`;

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 20;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 500) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (now > entry.resetAt) rateBuckets.delete(key);
    }
  }
  const existing = rateBuckets.get(ip);
  if (!existing || now > existing.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  existing.count += 1;
  return existing.count > RATE_MAX_REQUESTS;
}

let cachedKey = '';
let cachedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const key = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
  if (!key) return null;
  if (!cachedClient || cachedKey !== key) {
    cachedKey = key;
    cachedClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

function sanitizeMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw) || raw.length === 0) return null;
  const trimmed = raw.slice(-6);
  const result: ChatMessage[] = [];
  for (const entry of trimmed) {
    if (!entry || typeof entry !== 'object') return null;
    const role = (entry as { role?: unknown }).role;
    const text = (entry as { text?: unknown }).text;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof text !== 'string') return null;
    const cleaned = text.trim();
    if (!cleaned || cleaned.length > 1500) return null;
    result.push({ role, text: cleaned });
  }
  if (result.length === 0 || result[result.length - 1].role !== 'user') {
    return null;
  }
  return result;
}

function buildConversationInput(messages: ChatMessage[]): string {
  if (messages.length === 1) return messages[0].text;
  const historyLines = messages
    .slice(0, -1)
    .map((m) => `${m.role === 'user' ? 'Visitor' : 'Assistant'}: ${m.text}`)
    .join('\n');
  const latest = messages[messages.length - 1].text;
  return `History:\n${historyLines}\n\nQuestion:\n${latest}`;
}

function sendJson(res: ServerResponse, status: number, body: Record<string, unknown>) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.end(JSON.stringify(body));
}

async function readBody(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > 65_536) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse,
) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = Array.isArray(forwarded)
    ? forwarded[0]
    : typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket?.remoteAddress || 'unknown';

  if (isRateLimited(clientIp)) {
    sendJson(res, 429, {
      error: 'Too many messages sent. Please wait a minute and try again.',
    });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    console.warn(
      '[/api/chat] GEMINI_API_KEY is not set in this deployment environment.',
    );
    sendJson(res, 503, {
      error:
        'The assistant is temporarily unavailable. Please reach out via email.',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch (err) {
    if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
      sendJson(res, 413, { error: 'Request payload is too large.' });
      return;
    }
    sendJson(res, 400, { error: 'Invalid JSON request body.' });
    return;
  }

  const messages = sanitizeMessages(body?.messages);
  if (!messages) {
    sendJson(res, 400, {
      error: 'Please send a valid message (up to 1,500 characters).',
    });
    return;
  }

  const acceptHeader = req.headers.accept || '';
  const wantsStream =
    typeof acceptHeader === 'string' && acceptHeader.includes('text/event-stream');
  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
    }
  });

  try {
    if (wantsStream) {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: buildConversationInput(messages),
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'minimal' },
        stream: true,
        store: false,
      });

      let sentAny = false;
      for await (const event of stream) {
        if (clientClosed) break;
        if (
          event.event_type === 'step.delta' &&
          event.delta.type === 'text' &&
          event.delta.text
        ) {
          sentAny = true;
          res.write(`data: ${JSON.stringify({ delta: event.delta.text })}\n\n`);
        }
      }

      if (!clientClosed) {
        if (!sentAny) {
          res.write(
            `data: ${JSON.stringify({ error: 'No reply was returned. Please try again.' })}\n\n`,
          );
        } else {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        }
        res.end();
      }
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-3.5-flash-lite',
      input: buildConversationInput(messages),
      system_instruction: SYSTEM_INSTRUCTION,
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      sendJson(res, 502, {
        error: 'No reply was returned by the assistant. Please try again.',
      });
      return;
    }

    sendJson(res, 200, { reply });
  } catch (error) {
    const errObj = error as { status?: number; message?: string };
    const status = typeof errObj?.status === 'number' ? errObj.status : 500;
    const message =
      typeof errObj?.message === 'string' ? errObj.message : 'Upstream error';

    console.error('Gemini chat error:', status, message);

    let userError = 'Unable to reach the assistant right now. Please try again.';
    if (status === 403 || (status === 400 && /api[_ ]?key/i.test(message))) {
      userError =
        'The assistant is temporarily unavailable. Please reach out via email.';
    } else if (status === 429) {
      userError =
        'Rate limit reached. Please wait a moment and try your question again.';
    }

    if (res.headersSent) {
      if (!clientClosed) {
        res.write(`data: ${JSON.stringify({ error: userError })}\n\n`);
        res.end();
      }
    } else {
      sendJson(res, status >= 400 && status < 600 ? status : 502, {
        error: userError,
      });
    }
  }
}
