"use client";

import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { MODES, ModeId, DEFAULT_MODE } from "@/lib/modes";

interface ImagePart {
  type: "image";
  mediaType: string;
  data: string; // base64 (no data: prefix)
  preview: string; // full data URL for rendering
}

interface Message {
  role: "user" | "assistant";
  text: string;
  images?: ImagePart[];
}

const MODE_LIST = Object.values(MODES);

function fileToImagePart(file: File): Promise<ImagePart> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const data = dataUrl.split(",")[1] ?? "";
      resolve({
        type: "image",
        mediaType: file.type || "image/png",
        data,
        preview: dataUrl,
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Home() {
  const [mode, setMode] = useState<ModeId>(DEFAULT_MODE);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState<ImagePart[]>([]);
  const [busy, setBusy] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages]);

  useEffect(() => {
    if (taRef.current) {
      taRef.current.style.height = "auto";
      taRef.current.style.height = Math.min(taRef.current.scrollHeight, 160) + "px";
    }
  }, [input]);

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const imgs = await Promise.all(
      Array.from(files)
        .filter((f) => f.type.startsWith("image/"))
        .map(fileToImagePart)
    );
    setPending((p) => [...p, ...imgs]);
  }

  async function send() {
    if (busy) return;
    const text = input.trim();
    if (!text && pending.length === 0) return;

    const userMsg: Message = {
      role: "user",
      text,
      images: pending.length ? pending : undefined,
    };
    const history = [...messages, userMsg];
    setMessages([...history, { role: "assistant", text: "" }]);
    setInput("");
    setPending([]);
    setBusy(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          messages: history.map((m) => ({
            role: m.role,
            text: m.text,
            images: m.images?.map((i) => ({
              type: "image",
              mediaType: i.mediaType,
              data: i.data,
            })),
          })),
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Request failed (${res.status})`);
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let acc = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = { role: "assistant", text: acc };
          return next;
        });
      }
    } catch (e: any) {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          text: `⚠️ ${e.message || "Something went wrong."}`,
        };
        return next;
      });
    } finally {
      setBusy(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  const activeMode = MODES[mode];

  return (
    <div className="app">
      <header className="header">
        <div className="brand">
          <div className="logo">S</div>
          <div>
            <h1>SidGPT</h1>
            <div className="sub">An AI that thinks like Sid</div>
          </div>
        </div>

        <div className="modes">
          {MODE_LIST.map((m) => (
            <button
              key={m.id}
              className={`mode-btn ${mode === m.id ? "active" : ""}`}
              onClick={() => setMode(m.id)}
            >
              <span>{m.emoji}</span>
              {m.label}
            </button>
          ))}
        </div>
        <div className="mode-blurb">{activeMode.blurb}</div>
      </header>

      <div className="messages" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="empty">
            <div className="big">{activeMode.emoji}</div>
            <div style={{ fontSize: 17, color: "var(--text)", marginBottom: 6 }}>
              {activeMode.label}
            </div>
            <div>{activeMode.blurb}</div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`msg ${m.role}`}>
            <div className={`avatar ${m.role === "user" ? "user" : "bot"}`}>
              {m.role === "user" ? "You" : "S"}
            </div>
            <div className="bubble">
              {m.images && m.images.length > 0 && (
                <div className="thumbs">
                  {m.images.map((img, j) => (
                    <img key={j} className="thumb" src={img.preview} alt="upload" />
                  ))}
                </div>
              )}
              {m.role === "assistant" ? (
                <div className="md">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {m.text}
                  </ReactMarkdown>
                </div>
              ) : (
                m.text
              )}
              {m.role === "assistant" && busy && i === messages.length - 1 && (
                <span className="cursor" />
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="composer">
        {pending.length > 0 && (
          <div className="attachments">
            {pending.map((img, i) => (
              <div className="attachment" key={i}>
                <img src={img.preview} alt="pending" />
                <button
                  onClick={() => setPending((p) => p.filter((_, idx) => idx !== i))}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="input-row">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            className="icon-btn"
            title="Upload image"
            onClick={() => fileRef.current?.click()}
          >
            📎
          </button>
          <textarea
            ref={taRef}
            rows={1}
            value={input}
            placeholder={activeMode.placeholder}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
          />
          <button
            className="send"
            disabled={busy || (!input.trim() && pending.length === 0)}
            onClick={send}
          >
            {busy ? "…" : "Send"}
          </button>
        </div>
        <div className="hint">
          Enter to send · Shift+Enter for newline · 📎 to attach images
        </div>
      </div>
    </div>
  );
}
