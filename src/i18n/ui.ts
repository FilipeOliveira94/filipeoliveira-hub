// Interface strings, one dictionary per language (I-07, D-003). The EN
// dictionary is typed against the PT one, so a key missing in either
// language fails `astro check`; ui.test.mjs checks the same at runtime.
// Page content (case studies, project entries, the /brand/ sample) is not here;
// the projects page intro comes from the old gallery and the consulting note
// from the CV (I-15).
import type { Lang } from '../lib/lang';

const pt = {
  skip: 'Pular para o conteúdo',
  home: 'Início',
  nav: 'Principal',
  logoAlt: 'Filipe Oliveira, Engenheiro de Dados & Software',
  logoLink: 'Filipe Oliveira, página inicial',
  language: 'Idioma',
  short: 'PT',
  name: 'Português',
  contact: 'Contato',
  email: 'E-mail',
  yearsExperience: 'anos de experiência',
  experience: 'Experiência',
  present: 'atual',
  heroPause: 'Pausar animação',
  heroResume: 'Retomar animação',
  activity: 'Grade Fi: {commits} e {prs} em repositórios públicos do GitHub nas últimas 6 semanas',
  location: 'São José dos Campos, SP, Brasil',
  photos: 'Fotos',
  photoPortrait: 'Filipe Oliveira sorrindo',
  photoDnc: 'Filipe Oliveira na Conferência DNC, em 2022',
  photoDunes: 'Filipe Oliveira no alto de uma duna',
  photoStage: 'Filipe Oliveira com um microfone no palco',
  skills: 'Competências',
  certifications: 'Certificações',
  education: 'Formação',
  languages: 'Idiomas',
  featuredCase: 'Estudo de caso em destaque',
  projects: 'Projetos',
  projectsIntro: 'Projetos da minha trajetória em tecnologia, a maioria de dados.',
  projectsFictitious: 'Todos os dados são fictícios, por segurança.',
  projectsConsulting: 'Projetos de consultoria',
  projectsConsultingNote: 'Projetos como Engenheiro de Dados na Stack Tecnologias. Clientes anonimizados por setor; vários ocorreram em paralelo.',
  archived: 'Arquivado',
  projectsSite: 'Este site também é um projeto:',
  projectsSiteLink: 'código no GitHub',
  projectsCurrent: 'Atuais',
  projectsEarlier: 'Anteriores',
  inProgress: 'Em andamento',
  privateRepo: 'Repositório privado',
  linkRepo: 'Código',
  linkReport: 'Relatório',
  linkLive: 'Ver online',
  linkCase: 'Estudo de caso',
} as const;

export type UiKey = keyof typeof pt;

const en: Record<UiKey, string> = {
  skip: 'Skip to content',
  home: 'Home',
  nav: 'Main',
  logoAlt: 'Filipe Oliveira, Data & Software Engineer',
  logoLink: 'Filipe Oliveira, home page',
  language: 'Language',
  short: 'EN',
  name: 'English',
  contact: 'Contact',
  email: 'E-mail',
  yearsExperience: 'years of experience',
  experience: 'Experience',
  present: 'present',
  heroPause: 'Pause animation',
  heroResume: 'Resume animation',
  activity: 'Fi grid: {commits} and {prs} in public GitHub repositories in the last 6 weeks',
  location: 'São José dos Campos, SP, Brazil',
  photos: 'Photos',
  photoPortrait: 'Filipe Oliveira smiling',
  photoDnc: 'Filipe Oliveira at the DNC Conference, in 2022',
  photoDunes: 'Filipe Oliveira on top of a sand dune',
  photoStage: 'Filipe Oliveira with a microphone on stage',
  skills: 'Skills',
  certifications: 'Certifications',
  education: 'Education',
  languages: 'Languages',
  featuredCase: 'Featured case study',
  projects: 'Projects',
  projectsIntro: 'Projects from my career in tech, mostly about data.',
  projectsFictitious: 'All data is fictitious, for security reasons.',
  projectsConsulting: 'Consulting projects',
  projectsConsultingNote: 'Engagements as Data Engineer at Stack Tecnologias. Clients anonymized by industry; several ran in parallel.',
  archived: 'Archived',
  projectsSite: 'This site is a project too:',
  projectsSiteLink: 'code on GitHub',
  projectsCurrent: 'Current',
  projectsEarlier: 'Earlier',
  inProgress: 'In progress',
  privateRepo: 'Private repository',
  linkRepo: 'Code',
  linkReport: 'Report',
  linkLive: 'View live',
  linkCase: 'Case study',
};

export const ui: Record<Lang, Record<UiKey, string>> = { 'pt-BR': pt, en };

/** The interface strings of a language. */
export function t(lang: Lang): Record<UiKey, string> {
  return ui[lang];
}
