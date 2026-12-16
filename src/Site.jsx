import { useEffect, useState } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Projects from './components/Projects';
import About from './components/About';
import Skills from './components/Skills';
import Contact from './components/Contact';
import Footer from './components/Footer';
import CommandPalette from './components/CommandPalette';

/**
 * The public page. Takes content as a prop so the admin panel can render the
 * exact same component for its live preview — there is no second copy of the
 * site to keep in sync.
 */
export default function Site({ content, preview = false }) {
  const { hero, about, skills, projects, contact } = content;
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    if (preview) return undefined;
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [preview]);

  return (
    <>
      {!preview && (
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:border focus:border-brass focus:bg-base focus:px-4 focus:py-2 focus:font-display focus:font-semibold focus:text-brass"
        >
          Skip to the work
        </a>
      )}
      <Nav
        name={hero.name?.split(' ')[0] || 'Sufian'}
        onOpenCommand={preview ? undefined : () => setCommandOpen(true)}
        preview={preview}
      />
      <main>
        <Hero hero={hero} contact={contact} projects={projects} />
        <Projects projects={projects} />
        <About about={about} />
        <Skills skills={skills} />
        <Contact contact={contact} />
      </main>
      <Footer content={content} />
      {!preview && (
        <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} content={content} />
      )}
    </>
  );
}
