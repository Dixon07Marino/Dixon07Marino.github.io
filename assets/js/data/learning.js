// Newest first. date: "YYYY", "YYYY-MM", or null. Every entry is a draft until rewritten.
// { date: "2026-01", tag: "zendesk", title: { en: "...", es: "..." }, note: { en: "...", es: "..." }, flag: "draft" }
export const LOG = [
  {
    date: "2026",
    tag: { en: "architecture", es: "arquitectura" },
    title: { en: "Hexagonal architecture", es: "Arquitectura hexagonal" },
    note: {
      en: "Our help desk system talks to Zendesk through an adapter. Another CRM can connect the same way.",
      es: "Nuestro sistema de la mesa habla con Zendesk a través de un adaptador. Otro CRM se puede conectar igual.",
    },
    flag: "draft",
  },
  {
    date: "2026",
    tag: { en: "ai", es: "ia" },
    title: { en: "An AI bot in our own system", es: "Un bot de IA en nuestro propio sistema" },
    note: {
      en: "The help desk web system has an AI bot with Anthropic as the provider.",
      es: "El sistema web de la mesa tiene un bot de IA con Anthropic como proveedor.",
    },
    flag: "draft",
  },
  {
    date: "2026",
    tag: "full-stack",
    title: { en: "A full system in production", es: "Un sistema completo en producción" },
    note: {
      en: "Angular, Spring, PostgreSQL, Docker on EC2, S3 and CloudFront, CI/CD on Azure DevOps.",
      es: "Angular, Spring, PostgreSQL, Docker en EC2, S3 y CloudFront, CI/CD en Azure DevOps.",
    },
    flag: "draft",
  },
  {
    date: "2026",
    tag: { en: "ai", es: "ia" },
    title: { en: "Configuring an AI agent", es: "Configurar un agente de IA" },
    note: {
      en: "Instructions, behavior, and a knowledge base for Zendesk's AI agent. It only answered from the knowledge base.",
      es: "Instrucciones, comportamiento y base de conocimiento para el agente de IA de Zendesk. Solo respondía con lo que había en la base.",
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
    title: { en: "An ETL in Python", es: "Un ETL en Python" },
    note: {
      en: "Moving applicant templates into one normalized dataset.",
      es: "Pasar las plantillas de los solicitantes a un consolidado normalizado.",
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
