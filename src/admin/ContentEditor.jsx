import { useMemo, useState } from 'react';
import Site from '../Site';
import MediaPicker from './MediaPicker';
import { Card, Field, Input, Textarea } from './ui';

/** Nested set/get so one generic handler can edit any field in the content tree. */
function setIn(object, pathString, value) {
  const path = pathString.split('.');
  const clone = Array.isArray(object) ? [...object] : { ...object };
  let cursor = clone;
  path.slice(0, -1).forEach((key) => {
    const next = cursor[key];
    cursor[key] = Array.isArray(next) ? [...next] : { ...next };
    cursor = cursor[key];
  });
  cursor[path.at(-1)] = value;
  return clone;
}

const getIn = (object, pathString) => pathString.split('.').reduce((o, k) => (o == null ? o : o[k]), object);

const SECTIONS = ['Site & SEO', 'Hero', 'Projects', 'About', 'Skills', 'Contact'];

export default function ContentEditor({ draft, setDraft, dirty, saving, onSave, onReset, error }) {
  const [tab, setTab] = useState(SECTIONS[0]);
  const [picker, setPicker] = useState(null); // { path, kind }
  const [device, setDevice] = useState('desktop');

  const bind = (path) => ({
    value: getIn(draft, path) ?? '',
    onChange: (event) => setDraft(setIn(draft, path, event.target.value)),
  });

  const bindList = (path) => ({
    value: (getIn(draft, path) || []).join(', '),
    onChange: (event) =>
      setDraft(
        setIn(
          draft,
          path,
          event.target.value
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        ),
      ),
  });

  const previewWidth = device === 'mobile' ? 420 : 1280;
  const scale = useMemo(() => (device === 'mobile' ? 0.9 : 0.42), [device]);

  const addProject = () =>
    setDraft(
      setIn(draft, 'projects', [
        ...(draft.projects || []),
        {
          id: `project-${Date.now()}`,
          title: 'New project',
          blurb: '',
          role: '',
          tags: [],
          url: '',
          repo: '',
          image: '',
          video: '',
          year: String(new Date().getFullYear()),
          featured: false,
        },
      ]),
    );

  const removeAt = (path, index) =>
    setDraft(setIn(draft, path, (getIn(draft, path) || []).filter((_, i) => i !== index)));

  const move = (path, index, by) => {
    const list = [...(getIn(draft, path) || [])];
    const target = index + by;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    setDraft(setIn(draft, path, list));
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      {/* ---------- editor ---------- */}
      {/* pb-24 keeps the last field clear of the sticky publish bar below. */}
      <div className="space-y-4 pb-24">
        <div className="flex flex-wrap gap-1.5">
          {SECTIONS.map((section) => (
            <button
              key={section}
              type="button"
              onClick={() => setTab(section)}
              className={`border border-line px-3 py-1.5 font-display text-step--1 font-semibold transition-transform ${
                tab === section ? 'bg-raised text-text' : 'bg-surface hover:-translate-y-0.5'
              }`}
            >
              {section}
            </button>
          ))}
        </div>

        {error && <p className="border border-line bg-brass px-3 py-2 text-step--1 font-semibold text-text">{error}</p>}

        {tab === 'Site & SEO' && (
          <Card title="Site & SEO">
            <div className="space-y-4">
              <Field label="Your name" hint="Used in the footer and structured data.">
                <Input {...bind('site.name')} />
              </Field>
              <Field label="Page title" hint="30–60 characters. This is the blue line in Google.">
                <Input {...bind('site.title')} />
              </Field>
              <Field label="Meta description" hint="120–160 characters. Write it as a sentence someone would click.">
                <Textarea rows={3} {...bind('site.description')} />
              </Field>
              <Field label="Keywords" hint="Comma separated.">
                <Input {...bindList('site.keywords')} />
              </Field>
              <Field label="Live site URL" hint="Used for canonical tags and the sitemap.">
                <Input {...bind('site.url')} placeholder="https://…" />
              </Field>
              <Field label="Share image" hint="1200×630 works best. Shows when the link is pasted anywhere.">
                <div className="flex gap-2">
                  <Input {...bind('site.ogImage')} placeholder="https://…" />
                  <button type="button" className="btn btn-ghost shrink-0 px-3 py-2" onClick={() => setPicker({ path: 'site.ogImage', kind: 'image' })}>
                    Pick
                  </button>
                </div>
              </Field>
            </div>
          </Card>
        )}

        {tab === 'Hero' && (
          <Card title="Hero">
            <div className="space-y-4">
              <Field label="Availability badge">
                <Input {...bind('hero.greeting')} />
              </Field>
              <Field label="Name" hint="This is the large interactive headline.">
                <Input {...bind('hero.name')} />
              </Field>
              <Field label="Role">
                <Input {...bind('hero.role')} />
              </Field>
              <Field label="Hero image" hint="The banner at the top of the workbench card. Landscape, 16:9.">
                <div className="flex gap-2">
                  <Input {...bind('hero.image')} placeholder="https://… or /images/…" />
                  <button
                    type="button"
                    className="btn btn-ghost shrink-0 px-3 py-2"
                    onClick={() => setPicker({ path: 'hero.image', kind: 'image' })}
                  >
                    Pick
                  </button>
                </div>
              </Field>
              {draft.hero?.image && (
                <div className="overflow-hidden rounded-lg border border-line">
                  <img
                    src={draft.hero.image}
                    alt=""
                    className="aspect-[16/9] w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
              <Field label="Hero image description" hint="Read aloud by screen readers, and shown if the image fails to load.">
                <Input {...bind('hero.imageAlt')} />
              </Field>
              <Field label="Tagline">
                <Textarea rows={3} {...bind('hero.tagline')} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Primary button">
                  <Input {...bind('hero.ctaPrimary')} />
                </Field>
                <Field label="Secondary button">
                  <Input {...bind('hero.ctaSecondary')} />
                </Field>
              </div>
              <Field label="Scrolling strip" hint="Comma separated.">
                <Input {...bindList('hero.marquee')} />
              </Field>
            </div>
          </Card>
        )}

        {tab === 'Projects' && (
          <div className="space-y-4">
            {(draft.projects || []).map((project, index) => (
              <Card
                key={project.id || index}
                title={project.title || 'Untitled'}
                action={
                  <div className="flex gap-1.5">
                    <button type="button" className="btn btn-ghost px-2 py-1" onClick={() => move('projects', index, -1)} aria-label="Move up">
                      ↑
                    </button>
                    <button type="button" className="btn btn-ghost px-2 py-1" onClick={() => move('projects', index, 1)} aria-label="Move down">
                      ↓
                    </button>
                    <button type="button" className="btn btn-primary px-2 py-1" onClick={() => removeAt('projects', index)}>
                      Remove
                    </button>
                  </div>
                }
              >
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Title">
                      <Input {...bind(`projects.${index}.title`)} />
                    </Field>
                    <Field label="Year">
                      <Input {...bind(`projects.${index}.year`)} />
                    </Field>
                  </div>
                  <Field label="Description">
                    <Textarea rows={3} {...bind(`projects.${index}.blurb`)} />
                  </Field>
                  <Field label="Your role">
                    <Input {...bind(`projects.${index}.role`)} />
                  </Field>
                  <Field label="Tech used" hint="Comma separated.">
                    <Input {...bindList(`projects.${index}.tags`)} />
                  </Field>
                  <Field label="Live URL">
                    <Input {...bind(`projects.${index}.url`)} />
                  </Field>
                  <Field label="Repository URL">
                    <Input {...bind(`projects.${index}.repo`)} />
                  </Field>
                  <Field label="Screenshot">
                    <div className="flex gap-2">
                      <Input {...bind(`projects.${index}.image`)} placeholder="https://…" />
                      <button
                        type="button"
                        className="btn btn-ghost shrink-0 px-3 py-2"
                        onClick={() => setPicker({ path: `projects.${index}.image`, kind: 'image' })}
                      >
                        Pick
                      </button>
                    </div>
                  </Field>
                  <Field label="Video" hint="Plays on hover. Keep it under 10 seconds.">
                    <div className="flex gap-2">
                      <Input {...bind(`projects.${index}.video`)} placeholder="https://…" />
                      <button
                        type="button"
                        className="btn btn-ghost shrink-0 px-3 py-2"
                        onClick={() => setPicker({ path: `projects.${index}.video`, kind: 'video' })}
                      >
                        Pick
                      </button>
                    </div>
                  </Field>
                </div>
              </Card>
            ))}
            <button type="button" className="btn btn-primary w-full" onClick={addProject}>
              Add a project
            </button>
          </div>
        )}

        {tab === 'About' && (
          <Card title="About">
            <div className="space-y-4">
              <Field label="Heading">
                <Input {...bind('about.heading')} />
              </Field>
              {(draft.about?.body || []).map((_, index) => (
                <Field key={index} label={`Paragraph ${index + 1}`}>
                  <div className="flex gap-2">
                    <Textarea rows={4} {...bind(`about.body.${index}`)} />
                    <button type="button" className="btn btn-primary shrink-0 px-2 py-1" onClick={() => removeAt('about.body', index)}>
                      ✕
                    </button>
                  </div>
                </Field>
              ))}
              <button
                type="button"
                className="btn btn-ghost w-full py-2"
                onClick={() => setDraft(setIn(draft, 'about.body', [...(draft.about?.body || []), '']))}
              >
                Add a paragraph
              </button>

              <div className="border-t border-line pt-4">
                <p className="label">Quick facts</p>
                {(draft.about?.facts || []).map((_, index) => (
                  <div key={index} className="mb-2 flex gap-2">
                    <Input {...bind(`about.facts.${index}.label`)} placeholder="Label" className="w-1/3" />
                    <Input {...bind(`about.facts.${index}.value`)} placeholder="Value" />
                    <button type="button" className="btn btn-primary shrink-0 px-2 py-1" onClick={() => removeAt('about.facts', index)}>
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-ghost w-full py-2"
                  onClick={() => setDraft(setIn(draft, 'about.facts', [...(draft.about?.facts || []), { label: '', value: '' }]))}
                >
                  Add a fact
                </button>
              </div>
            </div>
          </Card>
        )}

        {tab === 'Skills' && (
          <Card title="Skills">
            <div className="space-y-2">
              {(draft.skills || []).map((_, index) => (
                <div key={index} className="flex items-end gap-2">
                  <Input {...bind(`skills.${index}.name`)} placeholder="Skill" />
                  <select
                    className="field w-32 shrink-0"
                    value={draft.skills[index].group || 'Front end'}
                    onChange={(e) => setDraft(setIn(draft, `skills.${index}.group`, e.target.value))}
                  >
                    {['Front end', 'Back end', 'Tools'].map((group) => (
                      <option key={group}>{group}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    className="field w-20 shrink-0"
                    value={draft.skills[index].level ?? 80}
                    onChange={(e) => setDraft(setIn(draft, `skills.${index}.level`, Number(e.target.value)))}
                  />
                  <button type="button" className="btn btn-primary shrink-0 px-2 py-1" onClick={() => removeAt('skills', index)}>
                    ✕
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-primary mt-3 w-full"
                onClick={() => setDraft(setIn(draft, 'skills', [...(draft.skills || []), { name: '', group: 'Front end', level: 80 }]))}
              >
                Add a skill
              </button>
            </div>
          </Card>
        )}

        {tab === 'Contact' && (
          <Card title="Contact">
            <div className="space-y-4">
              <Field label="Heading">
                <Input {...bind('contact.heading')} />
              </Field>
              <Field label="Intro line">
                <Textarea rows={2} {...bind('contact.blurb')} />
              </Field>
              <Field label="Email">
                <Input type="email" {...bind('contact.email')} />
              </Field>
              <Field label="WhatsApp" hint="With the country code.">
                <Input {...bind('contact.whatsapp')} />
              </Field>
              <Field label="Location">
                <Input {...bind('contact.location')} />
              </Field>
              <Field label="Availability">
                <Input {...bind('contact.availability')} />
              </Field>

              <div className="border-t border-line pt-4">
                <p className="label">Profile links</p>
                {(draft.contact?.links || []).map((_, index) => (
                  <div key={index} className="mb-2 flex gap-2">
                    <Input {...bind(`contact.links.${index}.label`)} placeholder="GitHub" className="w-1/3" />
                    <Input {...bind(`contact.links.${index}.url`)} placeholder="https://…" />
                    <button type="button" className="btn btn-primary shrink-0 px-2 py-1" onClick={() => removeAt('contact.links', index)}>
                      ✕
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-ghost w-full py-2"
                  onClick={() => setDraft(setIn(draft, 'contact.links', [...(draft.contact?.links || []), { label: '', url: '' }]))}
                >
                  Add a link
                </button>
              </div>
            </div>
          </Card>
        )}

        <div className="sticky bottom-4 flex flex-wrap items-center gap-3 border border-line bg-brass/15 p-3 shadow-panel">
          <button type="button" className="btn btn-primary" onClick={onSave} disabled={!dirty || saving}>
            {saving ? 'Publishing' : dirty ? 'Publish changes' : 'Published'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onReset}>
            Discard edits
          </button>
          <span className="text-step--1 font-semibold">
            {dirty ? 'Unpublished changes' : 'The live site matches this'}
          </span>
        </div>
      </div>

      {/* ---------- live preview ---------- */}
      <div className="xl:sticky xl:top-24 xl:self-start">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="font-display text-step-0 font-semibold">Live preview</p>
          <div className="flex gap-1.5">
            {['desktop', 'mobile'].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setDevice(option)}
                className={`border border-line px-3 py-1 font-display text-step--1 font-semibold capitalize ${
                  device === option ? 'bg-raised text-text' : 'bg-surface'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[72vh] overflow-auto border border-line bg-surface shadow-panel">
          <div
            style={{
              width: previewWidth,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              height: `calc(100% / ${scale})`,
            }}
            className="pointer-events-none select-none"
            aria-hidden="true"
          >
            <Site content={draft} preview />
          </div>
        </div>
        <p className="mt-2 text-step--1 text-muted">
          This is the real page component, not a mock-up. Nothing here is live until you publish.
        </p>
      </div>

      <MediaPicker
        open={Boolean(picker)}
        kind={picker?.kind}
        onClose={() => setPicker(null)}
        onPick={(url) => setDraft(setIn(draft, picker.path, url))}
      />
    </div>
  );
}
