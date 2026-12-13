// Newest first. date: "YYYY", "YYYY-MM", or null. Every entry is a draft until rewritten.
// { date: "2026-01", tag: "zendesk", title: { en: "...", es: "..." }, note: { en: "...", es: "..." }, flag: "draft" }
export const LOG = [
  {
    date: "2026",
    tag: { en: "architecture", es: "arquitectura" },
    title: { en: "Hexagonal architecture", es: "Arquitectura hexagonal" },
    note: {
      en: "Ports and adapters. The core logic does not depend on outside tools.",
      es: "Puertos y adaptadores. La lógica central no depende de herramientas externas.",
    },
    flag: "draft",
  },
  {
    date: "2026",
    tag: { en: "ai", es: "ia" },
    title: { en: "Language models from code", es: "Modelos de lenguaje desde el código" },
    note: {
      en: "Calling the Anthropic API from a backend.",
      es: "Llamar la API de Anthropic desde un backend.",
    },
    flag: "draft",
  },
  {
    date: "2026",
    tag: "full-stack",
    title: { en: "Both sides of a web app", es: "Los dos lados de una app web" },
    note: {
      en: "Angular on the frontend, Spring on the backend, PostgreSQL, Docker, AWS, and CI/CD on Azure DevOps.",
      es: "Angular en el frontend, Spring en el backend, PostgreSQL, Docker, AWS y CI/CD en Azure DevOps.",
    },
    flag: "draft",
  },
  {
    date: "2026",
    tag: { en: "ai", es: "ia" },
    title: { en: "Configuring an AI agent", es: "Configurar un agente de IA" },
    note: {
      en: "Instructions, behavior, and a knowledge base for a support AI agent.",
      es: "Instrucciones, comportamiento y base de conocimiento para un agente de IA de soporte.",
    },
    flag: "draft",
  },
  {
    date: "2026-01",
    tag: "zendesk",
    title: { en: "Zendesk fundamentals", es: "Fundamentos de Zendesk" },
    note: {
      en: "Webhooks, triggers, automations, and basic omnichannel. Then the Support API and the Sunshine Conversations API.",
      es: "Webhooks, triggers, automatizaciones y omnicanalidad básica. Después, la API de Support y la API de Sunshine Conversations.",
    },
    flag: "draft",
  },
  {
    date: "2025-07",
    tag: "python",
    title: { en: "Data pipelines in Python", es: "Pipelines de datos en Python" },
    note: {
      en: "Cleaning data, normalizing it, and moving it into one place.",
      es: "Limpiar datos, normalizarlos y llevarlos a un solo lugar.",
    },
    flag: "draft",
  },
  {
    date: null,
    tag: { en: "studies", es: "estudios" },
    title: { en: "The software development life cycle", es: "El ciclo de vida del software" },
    note: {
      en: "Technologist program in software analysis and development.",
      es: "Tecnología en Análisis y Desarrollo de Software.",
    },
    flag: "draft",
  },
];
