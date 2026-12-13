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
  { name: "Python", note: { en: "Scripts, automation, and data cleanup", es: "Scripts, automatización y limpieza de datos" } },
  { name: "n8n", note: { en: "Workflow automation", es: "Automatización de flujos" } },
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
  { name: "Angular", note: { en: "Frontend", es: "Frontend" } },
  { name: "Spring", note: { en: "Backend", es: "Backend" } },
  { name: "PostgreSQL", note: { en: "Relational databases", es: "Bases de datos relacionales" } },
  { name: "Docker", note: { en: "Containers", es: "Contenedores" } },
  { name: "AWS EC2", note: { en: "Virtual servers", es: "Servidores virtuales" } },
  { name: "AWS S3", note: { en: "File storage", es: "Almacenamiento de archivos" } },
  { name: "AWS CloudFront", note: { en: "Content delivery", es: "Distribución de contenido" } },
  { name: "Azure DevOps", note: { en: "CI/CD pipelines", es: "Pipelines de CI/CD" } },
  { name: "Anthropic API", note: { en: "Language models from code", es: "Modelos de lenguaje desde el código" } },
  {
    name: { en: "Hexagonal architecture", es: "Arquitectura hexagonal" },
    note: {
      en: "Ports and adapters, so the core does not depend on outside tools",
      es: "Puertos y adaptadores, para que el núcleo no dependa de herramientas externas",
    },
  },
];
