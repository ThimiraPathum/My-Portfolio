import { useState, type ChangeEvent, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { FiArrowUpRight } from 'react-icons/fi';
import { sendMessage } from '../api';
import { errorMessage } from '../api/errors';
import Reveal from '../components/Reveal';
import SectionTitle from '../components/SectionTitle';
import { useSettings } from '../context/useSettings';

const empty = { name: '', email: '', message: '' };

export default function Contact() {
  const { settings } = useSettings();
  const [form, setForm] = useState(empty);
  const [sending, setSending] = useState(false);
  const change = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setForm(previous => ({ ...previous, [name]: value }));
  };
  const socials = [
    { label: 'LinkedIn', href: settings.social_linkedin },
    { label: 'GitHub', href: settings.social_github },
  ].filter(social => social.href);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSending(true);
    try {
      await sendMessage(form);
      toast.success('Message sent. I will reply by email.');
      setForm(empty);
    } catch (error) {
      toast.error(errorMessage(error, 'Your message could not be sent. Please try again.'));
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact-section" className="section">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
        <div>
          <SectionTitle title="Get in touch">Hiring for an internship, or want to talk about a project? Email me directly or use the form.</SectionTitle>
          {settings.social_email && <a href={`mailto:${settings.social_email}`} className="text-link mt-6 inline-flex min-h-11 max-w-full items-center break-all text-lg sm:text-xl">{settings.social_email}</a>}
          <ul className="mt-2 flex flex-wrap gap-x-7">
            {socials.map(({ label, href }) => (
              <li key={label}><a href={href} target="_blank" rel="noreferrer" className="quiet-link inline-flex min-h-11 items-center gap-1 font-semibold">{label} <FiArrowUpRight size={15} aria-hidden="true" /></a></li>
            ))}
          </ul>
        </div>

        <Reveal>
          <form onSubmit={submit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div><label htmlFor="contact-name" className="field-label">Name</label><input id="contact-name" name="name" required maxLength={100} autoComplete="name" value={form.name} onChange={change} className="field" /></div>
              <div><label htmlFor="contact-email" className="field-label">Email</label><input id="contact-email" name="email" type="email" required maxLength={255} autoComplete="email" value={form.email} onChange={change} className="field" /></div>
            </div>
            <div><label htmlFor="contact-message" className="field-label">Message</label><textarea id="contact-message" name="message" required rows={5} maxLength={5000} value={form.message} onChange={change} className="field" /></div>
            <button type="submit" disabled={sending} className="btn-primary w-full sm:w-auto">{sending ? 'Sending…' : 'Send message'}</button>
          </form>
        </Reveal>
      </div>
    </section>
  );
}
