import { Link } from 'react-router-dom';
import { getDerivedSkills } from '../api';
import LoadError from '../components/LoadError';
import Reveal from '../components/Reveal';
import SectionTitle from '../components/SectionTitle';
import { useRemote } from '../hooks/useRemote';
import { groupSkills } from '../lib/skillGroups';
import { splitTitle } from '../lib/text';

export default function Skills() {
  const { data: skills = [], error, loading, retry } = useRemote('skills', getDerivedSkills);

  return (
    <section id="skills-section" aria-busy={loading} className="section band">
      <div className="wrap split">
        <SectionTitle title="Skills">Each one links to a project where I used it.</SectionTitle>
        {error ? <LoadError subject="skills" onRetry={retry} /> : loading ? (
          <div className="skeleton h-[34rem]" role="status" aria-label="Loading skills" />
        ) : skills.length === 0 ? <p className="text-soft">Skills will appear here when projects are published.</p> : (
          <Reveal>
            <dl className="border-t border-line-strong">
              {groupSkills(skills).map(({ group, skills: members }) => (
                <div key={group} className="grid gap-x-6 gap-y-2.5 border-b border-line-strong/60 py-5 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
                  <dt className="font-semibold text-gold-text">{group}</dt>
                  <dd>
                    <ul className="grid grid-cols-2 gap-x-5 gap-y-3 lg:grid-cols-3">
                      {members.map(skill => (
                        <li key={skill.name} className="min-w-0 leading-snug">
                          <span className="font-semibold">{skill.name}</span>
                          <span className="block text-[0.8125rem] text-soft">
                            {skill.used_in.map((project, index) => (
                              <span key={project.id}>{index > 0 && ', '}<Link to={`/project/${project.id}`} className="quiet-link inline-block py-0.5">{splitTitle(project.title).name}</Link></span>
                            ))}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        )}
      </div>
    </section>
  );
}
