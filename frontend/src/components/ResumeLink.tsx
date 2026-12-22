import { FiDownload } from 'react-icons/fi';
import { useSettings } from '../context/useSettings';

export default function ResumeLink({ className = 'btn-outline', label = 'Download CV' }: { className?: string; label?: string }) {
  const { settings } = useSettings();
  const url = (settings.resume_url ?? '/cv/thimira-pathum.pdf').trim();
  if (!url || !/^(https?:\/\/|\/(?!\/))/i.test(url)) return null;
  return (
    <a href={url} download target="_blank" rel="noreferrer" className={className}>
      <FiDownload size={16} aria-hidden="true" />{label}
    </a>
  );
}
