// Array order is the rank. A plain string is a name that reads the same in every language.
// { name: { en: "Docker", es: "Docker" }, note: { en: "...", es: "..." }, flag: "draft" }
export const GOALS = [
  {
    name: { en: "Ship my first public project", es: "Publicar mi primer proyecto personal" },
    note: { en: "Code on GitHub and a live link.", es: "Código en GitHub y un enlace en vivo." },
    flag: "suggestion",
  },
  {
    name: { en: "Software architecture", es: "Arquitectura de software" },
    note: { en: "Design systems that stay easy to change.", es: "Diseñar sistemas que sigan siendo fáciles de cambiar." },
    flag: "suggestion",
  },
  {
    name: { en: "Goal to write", es: "Meta por escribir" },
    note: { en: "Replace this with your own goal.", es: "Cambia esto por tu propia meta." },
    flag: "draft",
  },
];

export const LEARNING_NOW = [
  {
    name: { en: "English", es: "Inglés" },
    note: { en: "B2 today. Moving toward C1.", es: "B2 hoy. Rumbo a C1." },
    flag: "suggestion",
  },
  {
    name: { en: "Automated testing", es: "Pruebas automatizadas" },
    note: { en: "Unit tests for Angular and Spring code.", es: "Pruebas unitarias para código en Angular y Spring." },
    flag: "suggestion",
  },
  {
    name: { en: "Topic to write", es: "Tema por escribir" },
    note: { en: "Replace this with what you are learning.", es: "Cambia esto por lo que estás aprendiendo." },
    flag: "draft",
  },
];

export const USING_TODAY = [
  { name: "Python", note: { en: "ETL and data cleanup", es: "ETL y limpieza de datos" } },
  { name: "n8n", note: { en: "Affiliation and certificate flows", es: "Flujos de afiliación y certificados" } },
  {
    name: "Zendesk",
    note: { en: "Triggers, automations, webhooks, omnichannel", es: "Triggers, automatizaciones, webhooks, omnicanalidad" },
  },
  {
    name: { en: "Zendesk AI agent", es: "Agente de IA de Zendesk" },
    note: { en: "Instructions, behavior, knowledge base", es: "Instrucciones, comportamiento, base de conocimiento" },
  },
  {
    name: "Zendesk Support API",
    note: { en: "Automation from external tools", es: "Automatización desde herramientas externas" },
  },
  {
    name: "Sunshine Conversations API",
    note: { en: "Messaging automation", es: "Automatización de mensajería" },
  },
  { name: "Angular", note: { en: "Help desk web system, frontend", es: "Frontend del sistema web de la mesa" } },
  { name: "Spring", note: { en: "Help desk web system, backend", es: "Backend del sistema web de la mesa" } },
  { name: "PostgreSQL", note: { en: "Database for the web system", es: "Base de datos del sistema web" } },
  { name: "Docker", note: { en: "App and database on EC2", es: "App y base de datos en EC2" } },
  { name: "AWS EC2", note: { en: "Runs the app and the database", es: "Corre la app y la base de datos" } },
  { name: "AWS S3", note: { en: "Hosts the frontend", es: "Aloja el frontend" } },
  { name: "AWS CloudFront", note: { en: "Serves the frontend", es: "Sirve el frontend" } },
  { name: "Azure DevOps", note: { en: "CI/CD pipelines", es: "Pipelines de CI/CD" } },
  { name: "Anthropic API", note: { en: "AI bot in the web system", es: "Bot de IA en el sistema web" } },
  {
    name: { en: "Hexagonal architecture", es: "Arquitectura hexagonal" },
    note: {
      en: "Ports and adapters, so the core does not depend on one CRM",
      es: "Puertos y adaptadores, para que el núcleo no dependa de un CRM",
    },
  },
];
