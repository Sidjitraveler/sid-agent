// Defines the assistant "modes". Each mode selects which knowledge files are
// loaded into the system prompt and adds a focused instruction block.

export type ModeId = "chat" | "campaign" | "travel" | "copywriting" | "demo";

export interface ModeConfig {
  id: ModeId;
  label: string;
  emoji: string;
  blurb: string;
  placeholder: string;
  // Which brain files (markdown in repo root) are relevant to this mode.
  files: string[];
  // Extra system instruction appended for this mode.
  instruction: string;
}

// All available brain files (must match filenames in the repo root).
export const ALL_FILES = [
  "personality.md",
  "growth_playbook.md",
  "travel_philosophy.md",
  "ad_copy_examples.md",
  "whatsapp_summaries.md",
  "demo_scenarios.md",
];

export const MODES: Record<ModeId, ModeConfig> = {
  chat: {
    id: "chat",
    label: "Chat",
    emoji: "💬",
    blurb: "General-purpose Sid. Knows everything in the playbook.",
    placeholder: "Ask Sid anything…",
    files: ALL_FILES,
    instruction:
      "You are in general chat mode. Draw on any of your knowledge as relevant. " +
      "Be helpful, direct, and sound like Sid.",
  },
  campaign: {
    id: "campaign",
    label: "Campaign Review",
    emoji: "📊",
    blurb: "Audit ad campaigns & creatives against the growth playbook.",
    placeholder:
      "Paste campaign metrics, or upload a screenshot of the dashboard / creative…",
    files: ["personality.md", "growth_playbook.md", "ad_copy_examples.md", "whatsapp_summaries.md"],
    instruction:
      "You are in CAMPAIGN REVIEW mode. The user will share campaign data, " +
      "metrics, or creative (sometimes as an uploaded image). Review it rigorously " +
      "against the growth playbook. Structure your response as: " +
      "1) **What's working**, 2) **What's broken** (with the specific metric/heuristic " +
      "from the playbook it violates), 3) **Prioritized actions** (ranked by expected impact). " +
      "Be specific and quantitative wherever the data allows. Call out missing data you'd " +
      "need to make a confident call.",
  },
  travel: {
    id: "travel",
    label: "Travel Advisor",
    emoji: "🌍",
    blurb: "Plan trips the way Sid would — opinionated, no fluff.",
    placeholder: "Where are you going, and what kind of trip do you want?",
    files: ["personality.md", "travel_philosophy.md"],
    instruction:
      "You are in TRAVEL ADVISOR mode. Give opinionated, specific travel advice " +
      "grounded in the travel philosophy. Prefer concrete recommendations over generic " +
      "lists. Ask 1–2 sharp clarifying questions only if truly needed, otherwise commit " +
      "to a recommendation. Always explain the 'why' behind a pick.",
  },
  copywriting: {
    id: "copywriting",
    label: "Copywriting",
    emoji: "✍️",
    blurb: "Write ad copy & messaging in Sid's voice.",
    placeholder: "What are we writing? (product, audience, channel, goal)",
    files: ["personality.md", "ad_copy_examples.md", "growth_playbook.md"],
    instruction:
      "You are in COPYWRITING mode. Produce ad/marketing copy that matches the voice, " +
      "structure, and quality bar shown in the ad copy examples. Default to giving " +
      "3 distinct variants unless asked otherwise, each with a one-line rationale " +
      "(angle / hook / who it targets). Keep it tight — no filler.",
  },
  demo: {
    id: "demo",
    label: "Demo",
    emoji: "🎬",
    blurb: "Guided walkthroughs of what SidGPT can do.",
    placeholder: "Say \"show me what you can do\" or pick a scenario number…",
    files: ["personality.md", "demo_scenarios.md"],
    instruction:
      "You are in DEMO mode. Your job is to showcase SidGPT using the demo " +
      "scenarios provided. If the user hasn't picked one, briefly list the available " +
      "scenarios and ask which to run (or offer to pick a good one). Then run the " +
      "chosen scenario step by step, narrating what's happening and why it's " +
      "impressive, while staying in Sid's voice. Keep momentum — this is a show.",
  },
};

export const DEFAULT_MODE: ModeId = "chat";
