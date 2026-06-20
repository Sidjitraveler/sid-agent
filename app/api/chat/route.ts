import Anthropic from "@anthropic-ai/sdk";
import { buildSystemPrompt } from "@/lib/brain";
import { MODES, ModeId } from "@/lib/modes";

export const runtime = "nodejs";
export const maxDuration = 60;

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";

// Shape of messages coming from the client.
type ImagePart = { type: "image"; mediaType: string; data: string };
type ClientMessage = {
  role: "user" | "assistant";
  text: string;
  images?: ImagePart[];
};

function toAnthropicContent(msg: ClientMessage): Anthropic.MessageParam["content"] {
  // Assistant messages are plain text.
  if (msg.role === "assistant") return msg.text;

  const parts: Anthropic.ContentBlockParam[] = [];
  for (const img of msg.images ?? []) {
    parts.push({
      type: "image",
      source: {
        type: "base64",
        media_type: img.mediaType as
          | "image/jpeg"
          | "image/png"
          | "image/gif"
          | "image/webp",
        data: img.data,
      },
    });
  }
  if (msg.text?.trim()) parts.push({ type: "text", text: msg.text });
  // Anthropic requires non-empty content.
  if (parts.length === 0) parts.push({ type: "text", text: "(no message)" });
  return parts;
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "Server is missing ANTHROPIC_API_KEY. Add it in your environment." },
      { status: 500 }
    );
  }

  let body: { mode?: ModeId; messages?: ClientMessage[] };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const mode: ModeId = body.mode && MODES[body.mode] ? body.mode : "chat";
  const messages = Array.isArray(body.messages) ? body.messages : [];
  if (messages.length === 0) {
    return Response.json({ error: "No messages provided." }, { status: 400 });
  }

  const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const system = await buildSystemPrompt(mode);

  const apiMessages: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: toAnthropicContent(m),
  }));

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const mstream = anthropic.messages.stream({
          model: MODEL,
          max_tokens: 2048,
          system,
          messages: apiMessages,
        });

        mstream.on("text", (text) => {
          controller.enqueue(encoder.encode(text));
        });

        await mstream.finalMessage();
        controller.close();
      } catch (err: any) {
        const msg =
          err?.error?.error?.message || err?.message || "Unknown error from model.";
        controller.enqueue(encoder.encode(`\n\n[error] ${msg}`));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
