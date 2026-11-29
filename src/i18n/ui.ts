// Interface strings, one dictionary per language (I-07, D-003). The EN
// dictionary is typed against the PT one, so a key missing in either
// language fails `astro check`; ui.test.mjs checks the same at runtime.
// Page content (case studies, projects, the /brand/ sample) is not here.
import type { Lang } from '../lib/lang';

const pt = {
  skip: 'Pular para o conteúdo',
  home: 'Início',
  nav: 'Principal',
  jobTitle: 'Engenheiro de Dados & Software',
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
  caseRole: 'Papel',
  caseStack: 'Stack',
  caseResults: 'Resultados',
  caseSource: 'Fonte',
  linkRepo: 'Repositório',
  linkReport: 'Relatório',
  linkLive: 'Site publicado',
} as const;

export type UiKey = keyof typeof pt;

const en: Record<UiKey, string> = {
  skip: 'Skip to content',
  home: 'Home',
  nav: 'Main',
  jobTitle: 'Data & Software Engineer',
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
  caseRole: 'Role',
  caseStack: 'Stack',
  caseResults: 'Results',
  caseSource: 'Source',
  linkRepo: 'Repository',
  linkReport: 'Report',
  linkLive: 'Live site',
};

export const ui: Record<Lang, Record<UiKey, string>> = { 'pt-BR': pt, en };

/** The interface strings of a language. */
export function t(lang: Lang): Record<UiKey, string> {
  return ui[lang];
}
