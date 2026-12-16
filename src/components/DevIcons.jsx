import {
  Bot,
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Layout,
  Monitor,
  Server,
  Sparkles,
  Terminal,
  Wrench,
  Zap,
} from 'lucide-react';

/**
 * Crisp inline SVG logos for core web/MERN technologies, with Lucide fallbacks
 * for arbitrary admin-defined tags and skills.
 */
const BRAND_SVGS = {
  react: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
      <ellipse cx="12" cy="12" rx="10" ry="4.1" />
      <ellipse cx="12" cy="12" rx="10" ry="4.1" transform="rotate(60 12 12)" />
      <ellipse cx="12" cy="12" rx="10" ry="4.1" transform="rotate(120 12 12)" />
    </svg>
  ),
  node: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" {...props}>
      <path d="M12 2.5 20.5 7.4v9.2L12 21.5 3.5 16.6V7.4L12 2.5Z" />
      <path d="M9.2 14.5V9.5l5.6 5V9.5" strokeLinecap="round" />
    </svg>
  ),
  mongodb: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2.5c3.6 3.7 5.2 7.1 5.2 10.6 0 3.3-2 6-5.2 7.4-3.2-1.4-5.2-4.1-5.2-7.4 0-3.5 1.6-6.9 5.2-10.6Z" />
      <path d="M12 10v11.5" />
    </svg>
  ),
  express: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3.5 9.5h6.5a2.5 2.5 0 0 0 0-5H6a2.5 2.5 0 0 0-2.5 2.5v8A2.5 2.5 0 0 0 6 17.5h4.5" />
      <path d="m13.5 9.5 6.5 8M20 9.5l-6.5 8" />
    </svg>
  ),
  tailwind: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M7 9.5c1-2.7 2.8-4 5.3-4 3.5 0 4 2.5 5.7 3 1.2.3 2.2 0 3-.9-1 2.7-2.8 4-5.3 4-3.5 0-4-2.5-5.7-3-1.2-.3-2.2 0-3 .9Z" />
      <path d="M3 15.5c1-2.7 2.8-4 5.3-4 3.5 0 4 2.5 5.7 3 1.2.3 2.2 0 3-.9-1 2.7-2.8 4-5.3 4-3.5 0-4-2.5-5.7-3-1.2-.3-2.2 0-3 .9Z" />
    </svg>
  ),
  javascript: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M10.5 11v4.2a1.8 1.8 0 0 1-3.2 1.1" />
      <path d="M16.8 11.4c-.4-.4-1-.6-1.6-.6-1 0-1.7.5-1.7 1.3 0 .8.6 1.1 1.7 1.4 1.1.3 1.8.7 1.8 1.6 0 1-.8 1.6-2 1.6-.9 0-1.6-.3-2.1-.9" />
    </svg>
  ),
  vite: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" {...props}>
      <path d="M20.5 4.8 12.4 20a.5.5 0 0 1-.88 0L3.5 4.8a.5.5 0 0 1 .54-.72L12 5.6l7.96-1.52a.5.5 0 0 1 .54.72Z" />
      <path d="m14.8 4.2-3.7 6.8 2.6-.5-1.7 4.7" strokeLinecap="round" />
    </svg>
  ),
  supabase: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" {...props}>
      <path d="M13.2 3.2 5.5 13h6.2l-.9 7.8L18.5 11h-6.2l.9-7.8Z" />
    </svg>
  ),
  figma: (props) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 3h3v6H9a3 3 0 0 1 0-6Z" />
      <path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" />
      <path d="M12 9h3a3 3 0 0 1 0 6h-3V9Z" />
      <path d="M9 9h3v6H9a3 3 0 0 1 0-6Z" />
      <path d="M9 15h3v3a3 3 0 0 1-3 3 3 3 0 0 1 0-6Z" />
    </svg>
  ),
};

export function GitHubIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function LinkedInIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

const ICON_COLORS = {
  react: '#61DAFB',
  node: '#5FA04E',
  mongodb: '#47A248',
  express: '#EAEFF7',
  tailwind: '#38BDF8',
  javascript: '#F7DF1E',
  vite: '#9575F2',
  supabase: '#3ECF8E',
  rest: '#E0A458',
  git: '#F05032',
  deploy: '#5B8DEF',
  figma: '#F2748B',
  ai: '#3FBF9A',
};

function resolveKey(name = '') {
  const n = name.toLowerCase();
  if (n.includes('react')) return 'react';
  if (n.includes('node')) return 'node';
  if (n.includes('mongo')) return 'mongodb';
  if (n.includes('express')) return 'express';
  if (n.includes('tailwind')) return 'tailwind';
  if (n.includes('javascript') || n.includes('typescript') || n === 'js' || n === 'ts') return 'javascript';
  if (n.includes('vite')) return 'vite';
  if (n.includes('supabase') || n.includes('postgres') || n.includes('sql')) return 'supabase';
  if (n.includes('rest') || n.includes('api') || n.includes('graphql')) return 'rest';
  if (n.includes('git')) return 'git';
  if (n.includes('netlify') || n.includes('vercel') || n.includes('cloud') || n.includes('docker')) return 'deploy';
  if (n.includes('figma') || n.includes('ui') || n.includes('design')) return 'figma';
  if (n.includes('ai') || n.includes('llm') || n.includes('openai')) return 'ai';
  return 'default';
}

export function TechIcon({ name, className = 'h-4 w-4', colored = true }) {
  const key = resolveKey(name);
  const color = colored ? ICON_COLORS[key] : undefined;
  const style = color ? { color } : undefined;

  if (BRAND_SVGS[key]) {
    const Brand = BRAND_SVGS[key];
    return <Brand className={className} style={style} aria-hidden="true" />;
  }

  switch (key) {
    case 'rest':
      return <Braces className={className} style={style} aria-hidden="true" />;
    case 'git':
      return <GitBranch className={className} style={style} aria-hidden="true" />;
    case 'deploy':
      return <Cloud className={className} style={style} aria-hidden="true" />;
    case 'ai':
      return <Bot className={className} style={style} aria-hidden="true" />;
    default:
      return <Code2 className={className} style={style} aria-hidden="true" />;
  }
}

export function LayerIcon({ group, className = 'h-4 w-4' }) {
  if (group === 'Front end') return <Monitor className={className} aria-hidden="true" />;
  if (group === 'Back end') return <Server className={className} aria-hidden="true" />;
  if (group === 'Tools') return <Wrench className={className} aria-hidden="true" />;
  return <Layers className={className} aria-hidden="true" />;
}

export {
  Cpu,
  Database,
  FileCode2,
  Globe,
  Layout,
  Sparkles,
  Terminal,
  Zap,
};
