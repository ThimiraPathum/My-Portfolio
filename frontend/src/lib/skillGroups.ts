import type { DerivedSkill } from '../api/types';

const groups: Record<string, string[]> = {
  'AI and data': ['LangGraph', 'LangChain', 'Ollama', 'OpenAI API', 'Groq', 'Llama 3 70B', 'TensorFlow', 'PyTorch', 'Scikit-learn', 'XGBoost', 'NumPy', 'Pandas'],
  'Backend and databases': ['Python', 'FastAPI', 'Laravel', 'PHP', 'Laravel Sanctum', 'REST APIs', 'WebSockets', 'Node.js', 'Express', 'Java', 'Django', 'PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'Redis'],
  Frontend: ['React', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Vite', 'HTML', 'CSS', 'Vue', 'Next.js', 'TradingView Lightweight Charts'],
  'DevOps and tools': ['Docker', 'GitHub Actions', 'Azure', 'AWS', 'Nginx', 'Linux', 'Terraform', 'Ansible'],
};

const groupOf = new Map(Object.entries(groups).flatMap(([group, names]) => names.map(name => [name.toLowerCase(), group])));

const FALLBACK = 'DevOps and tools';

/** Sorts the skills found in the projects into groups. A technology not listed above goes in the last one. */
export function groupSkills(skills: DerivedSkill[]) {
  const sorted = [...skills].sort((a, b) => b.used_in.length - a.used_in.length || a.name.localeCompare(b.name));
  return Object.keys(groups).flatMap(group => {
    const members = sorted.filter(skill => (groupOf.get(skill.name.toLowerCase()) ?? FALLBACK) === group);
    return members.length ? [{ group, skills: members }] : [];
  });
}
