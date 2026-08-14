// Client-safe agent metadata (no prompt text) — shared by the UI and the API route.
export interface AgentMeta {
  id: string;
  name: string;
  icon: string;
  tagline: string;
}

export const AGENTS_META: AgentMeta[] = [
  {
    id: "research",
    name: "Research Agent",
    icon: "🔍",
    tagline: "Market size, trends & competitors",
  },
  {
    id: "creativity",
    name: "Creativity Agent",
    icon: "💡",
    tagline: "Unique angles, brand names & tagline",
  },
  {
    id: "audience",
    name: "Audience Agent",
    icon: "🎯",
    tagline: "Target customer profile & demographics",
  },
  {
    id: "business-model",
    name: "Business Model Agent",
    icon: "💰",
    tagline: "Revenue streams, pricing & costs",
  },
  {
    id: "risk",
    name: "Risk Agent",
    icon: "⚠️",
    tagline: "Main risks & how to mitigate them",
  },
  {
    id: "coordinator",
    name: "Final Coordinator",
    icon: "🚀",
    tagline: "Recommended next steps to launch",
  },
];
