import { useState } from 'react';
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  createExperience,
  createProject,
  createSkill,
  createVenture,
  deleteExperience,
  deleteProject,
  deleteSkill,
  deleteVenture,
  updateExperience,
  updateProject,
  updateSkill,
  updateVenture,
} from '../../lib/portfolioStore';
import type {
  CmsExperience,
  CmsProject,
  CmsSkill,
  CmsVenture,
  IconKey,
  ProjectCategoryStrict,
  SvgVariantStrict,
} from '../../types/cms';
import { parseDelimitedList } from '../../utils/portfolioValidation';
import {
  FieldLabel,
  formatAdminError,
  INPUT_CLASS,
  StatusNotice,
  TEXTAREA_CLASS,
} from './AdminShared';
import { ImageUploadField } from './ImageUploadField';

const ICON_OPTIONS: IconKey[] = ['software', 'security', 'design', 'illustration', 'lino'];
const CATEGORY_OPTIONS: ProjectCategoryStrict[] = [
  'Software',
  'Cybersecurity',
  'Graphic Design',
  'Illustration',
];
const SVG_OPTIONS: SvgVariantStrict[] = ['none', 'security-matrix', 'illustration-orbit'];

// ================= PROJECTS CRUD =================
export function ProjectsTab({
  projects,
  onChanged,
}: {
  projects: CmsProject[];
  onChanged: () => Promise<void>;
}) {
  const emptyForm = {
    title: '',
    category: 'Software' as ProjectCategoryStrict,
    year: '2026',
    client: '',
    role: '',
    summary: '',
    overview: '',
    outcome: '',
    deliverablesText: '',
    toolsText: '',
    imageUrl: '',
    imageAlt: '',
    svgVariant: 'none' as SvgVariantStrict,
    featured: false,
    order: projects.length,
  };

  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyForm, order: projects.length });
    setShowForm(true);
    setNotice(null);
  };

  const openEdit = (p: CmsProject) => {
    setEditingId(p.id);
    setForm({
      title: p.title,
      category: p.category,
      year: p.year,
      client: p.client,
      role: p.role,
      summary: p.summary,
      overview: p.overview,
      outcome: p.outcome,
      deliverablesText: p.deliverables.join(', '),
      toolsText: p.tools.join(', '),
      imageUrl: p.imageUrl,
      imageAlt: p.imageAlt,
      svgVariant: p.svgVariant,
      featured: p.featured,
      order: p.order,
    });
    setShowForm(true);
    setNotice(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const payload = {
      title: form.title,
      category: form.category,
      year: form.year,
      client: form.client,
      role: form.role,
      summary: form.summary,
      overview: form.overview,
      outcome: form.outcome,
      deliverables: parseDelimitedList(form.deliverablesText, 'comma', 12, 80),
      tools: parseDelimitedList(form.toolsText, 'comma', 15, 60),
      imageUrl: form.imageUrl,
      imageAlt: form.imageAlt,
      svgVariant: form.svgVariant,
      featured: form.featured,
      order: Number(form.order) || 0,
    };
    try {
      if (editingId) {
        await updateProject(editingId, payload);
        setNotice({ type: 'success', text: `Updated project “${payload.title}”.` });
      } else {
        await createProject(payload);
        setNotice({ type: 'success', text: `Created project “${payload.title}”.` });
      }
      await onChanged();
      setShowForm(false);
      setEditingId(null);
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p: CmsProject) => {
    if (!window.confirm(`Delete project “${p.title}” permanently?`)) return;
    setNotice(null);
    try {
      await deleteProject(p.id);
      await onChanged();
      setNotice({ type: 'success', text: `Deleted “${p.title}”.` });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
            Projects Showcase ({projects.length})
          </h2>
          <p className="text-xs text-[var(--ink-subtle)]">
            Add, edit, reorder, or remove case studies shown on the public portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-fg)] hover:bg-[var(--cta-bg-hover)] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Project</span>
        </button>
      </div>

      <StatusNotice notice={notice} />

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              {editingId ? 'Edit Project' : 'Create Project'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[var(--ink-subtle)] hover:text-[var(--ink)] cursor-pointer"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="prj-title">Title</FieldLabel>
              <input
                id="prj-title"
                className={INPUT_CLASS}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="prj-cat">Category</FieldLabel>
              <select
                id="prj-cat"
                className={INPUT_CLASS}
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as ProjectCategoryStrict }))
                }
              >
                {CATEGORY_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <FieldLabel htmlFor="prj-year">Year</FieldLabel>
              <input
                id="prj-year"
                className={INPUT_CLASS}
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                placeholder="2026"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="prj-client">Client</FieldLabel>
              <input
                id="prj-client"
                className={INPUT_CLASS}
                value={form.client}
                onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="prj-role">Role</FieldLabel>
              <input
                id="prj-role"
                className={INPUT_CLASS}
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="prj-order">Display Order</FieldLabel>
              <input
                id="prj-order"
                type="number"
                min={0}
                max={999}
                className={INPUT_CLASS}
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="prj-summary">Card Summary</FieldLabel>
            <textarea
              id="prj-summary"
              rows={2}
              className={TEXTAREA_CLASS}
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="prj-overview">Detailed Overview</FieldLabel>
              <textarea
                id="prj-overview"
                rows={3}
                className={TEXTAREA_CLASS}
                value={form.overview}
                onChange={(e) => setForm((f) => ({ ...f, overview: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="prj-outcome">Outcome / Impact</FieldLabel>
              <textarea
                id="prj-outcome"
                rows={3}
                className={TEXTAREA_CLASS}
                value={form.outcome}
                onChange={(e) => setForm((f) => ({ ...f, outcome: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="prj-deliv" hint="Comma-separated">
                Deliverables
              </FieldLabel>
              <input
                id="prj-deliv"
                className={INPUT_CLASS}
                value={form.deliverablesText}
                onChange={(e) => setForm((f) => ({ ...f, deliverablesText: e.target.value }))}
              />
            </div>
            <div>
              <FieldLabel htmlFor="prj-tools" hint="Comma-separated">
                Tools &amp; Stack
              </FieldLabel>
              <input
                id="prj-tools"
                className={INPUT_CLASS}
                value={form.toolsText}
                onChange={(e) => setForm((f) => ({ ...f, toolsText: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8">
              <ImageUploadField
                id="prj-img"
                label="Project Artwork / Photo"
                hint="JPG, PNG, or WebP · 4:3 recommended"
                value={form.imageUrl}
                onChange={(next) => setForm((f) => ({ ...f, imageUrl: next }))}
                prefix="project"
                maxDimension={1200}
                aspectClass="aspect-[4/3]"
              />
            </div>
            <div className="lg:col-span-4 space-y-4">
              <div>
                <FieldLabel htmlFor="prj-svg">Fallback Vector Artwork</FieldLabel>
                <select
                  id="prj-svg"
                  className={INPUT_CLASS}
                  value={form.svgVariant}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, svgVariant: e.target.value as SvgVariantStrict }))
                  }
                >
                  {SVG_OPTIONS.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                <p className="mt-1.5 text-[11px] text-[var(--ink-subtle)]">
                  Used if no photo is uploaded (or set to none for uploaded artwork).
                </p>
              </div>
              <label className="flex min-h-10 items-center gap-2 text-xs font-medium text-[var(--ink)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
                  className="h-4 w-4 rounded border-[var(--border-strong)]"
                />
                <span>Featured project</span>
              </label>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="prj-alt">Image Alt Description</FieldLabel>
            <input
              id="prj-alt"
              className={INPUT_CLASS}
              value={form.imageAlt}
              onChange={(e) => setForm((f) => ({ ...f, imageAlt: e.target.value }))}
              placeholder="Briefly describe what appears in the project image"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-10 rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-medium text-[var(--ink)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2 text-xs font-semibold text-[var(--cta-fg)] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingId ? 'Update Project' : 'Publish Project'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]">
        {projects.map((p) => (
          <div
            key={p.id}
            className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
          >
            <div className="min-w-0">
              <p className="font-display text-sm font-semibold text-[var(--ink)]">
                {p.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-subtle)]">
                {p.category} · {p.year} · Order {p.order} · {p.client}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-elevated)] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= VENTURES CRUD =================
export function VenturesTab({
  ventures,
  onChanged,
}: {
  ventures: CmsVenture[];
  onChanged: () => Promise<void>;
}) {
  const emptyForm = {
    index: `0${ventures.length + 1}.`,
    name: '',
    focus: '',
    description: '',
    disciplineTarget: 'Lino Studios Partnership',
    iconKey: 'lino' as IconKey,
    order: ventures.length,
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyForm, index: `0${ventures.length + 1}.`, order: ventures.length });
    setShowForm(true);
    setNotice(null);
  };

  const openEdit = (v: CmsVenture) => {
    setEditingId(v.id);
    setForm({
      index: v.index,
      name: v.name,
      focus: v.focus,
      description: v.description,
      disciplineTarget: v.disciplineTarget,
      iconKey: v.iconKey,
      order: v.order,
    });
    setShowForm(true);
    setNotice(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const payload = { ...form, order: Number(form.order) || 0 };
      if (editingId) {
        await updateVenture(editingId, payload);
        setNotice({ type: 'success', text: `Updated venture “${payload.name}”.` });
      } else {
        await createVenture(payload);
        setNotice({ type: 'success', text: `Created venture “${payload.name}”.` });
      }
      await onChanged();
      setShowForm(false);
      setEditingId(null);
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (v: CmsVenture) => {
    if (!window.confirm(`Delete venture “${v.name}”?`)) return;
    try {
      await deleteVenture(v.id);
      await onChanged();
      setNotice({ type: 'success', text: `Deleted “${v.name}”.` });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
            Lino Studios Ventures ({ventures.length})
          </h2>
          <p className="text-xs text-[var(--ink-subtle)]">
            Cards alternate Dark · White · Dark (Dark Mode) and White · Dark · White (Light Mode).
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-fg)] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Venture</span>
        </button>
      </div>

      <StatusNotice notice={notice} />

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              {editingId ? 'Edit Venture' : 'Create Venture'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[var(--ink-subtle)] cursor-pointer"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <FieldLabel htmlFor="ven-idx">Index</FieldLabel>
              <input
                id="ven-idx"
                className={INPUT_CLASS}
                value={form.index}
                onChange={(e) => setForm((f) => ({ ...f, index: e.target.value }))}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="ven-name">Venture Name</FieldLabel>
              <input
                id="ven-name"
                className={INPUT_CLASS}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="ven-order">Order</FieldLabel>
              <input
                id="ven-order"
                type="number"
                min={0}
                max={999}
                className={INPUT_CLASS}
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="ven-focus">Focus Subtitle</FieldLabel>
              <input
                id="ven-focus"
                className={INPUT_CLASS}
                value={form.focus}
                onChange={(e) => setForm((f) => ({ ...f, focus: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="ven-target">Contact Focus Target</FieldLabel>
              <input
                id="ven-target"
                className={INPUT_CLASS}
                value={form.disciplineTarget}
                onChange={(e) => setForm((f) => ({ ...f, disciplineTarget: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="ven-icon">Vector Icon</FieldLabel>
              <select
                id="ven-icon"
                className={INPUT_CLASS}
                value={form.iconKey}
                onChange={(e) => setForm((f) => ({ ...f, iconKey: e.target.value as IconKey }))}
              >
                {ICON_OPTIONS.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="ven-desc">Description</FieldLabel>
            <textarea
              id="ven-desc"
              rows={3}
              className={TEXTAREA_CLASS}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-10 rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2 text-xs font-semibold text-[var(--cta-fg)] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingId ? 'Update Venture' : 'Save Venture'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]">
        {ventures.map((v) => (
          <div key={v.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-display text-sm font-semibold text-[var(--ink)]">
                {v.index} {v.name}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-subtle)]">
                {v.focus} · Icon: {v.iconKey} · Order {v.order}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(v)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(v)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= SKILLS CRUD =================
export function SkillsTab({
  skills,
  onChanged,
}: {
  skills: CmsSkill[];
  onChanged: () => Promise<void>;
}) {
  const emptyForm = {
    index: `0${skills.length + 1}.`,
    title: '',
    summary: '',
    capabilitiesText: '',
    tooling: '',
    iconKey: 'software' as IconKey,
    order: skills.length,
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyForm, index: `0${skills.length + 1}.`, order: skills.length });
    setShowForm(true);
    setNotice(null);
  };

  const openEdit = (s: CmsSkill) => {
    setEditingId(s.id);
    setForm({
      index: s.index,
      title: s.title,
      summary: s.summary,
      capabilitiesText: s.capabilities.join('\n'),
      tooling: s.tooling,
      iconKey: s.iconKey,
      order: s.order,
    });
    setShowForm(true);
    setNotice(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const payload = {
      index: form.index,
      title: form.title,
      summary: form.summary,
      capabilities: parseDelimitedList(form.capabilitiesText, 'line', 12, 160),
      tooling: form.tooling,
      iconKey: form.iconKey,
      order: Number(form.order) || 0,
    };
    try {
      if (editingId) {
        await updateSkill(editingId, payload);
        setNotice({ type: 'success', text: `Updated discipline “${payload.title}”.` });
      } else {
        await createSkill(payload);
        setNotice({ type: 'success', text: `Created discipline “${payload.title}”.` });
      }
      await onChanged();
      setShowForm(false);
      setEditingId(null);
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (s: CmsSkill) => {
    if (!window.confirm(`Delete skill discipline “${s.title}”?`)) return;
    try {
      await deleteSkill(s.id);
      await onChanged();
      setNotice({ type: 'success', text: `Deleted “${s.title}”.` });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
            Skills &amp; Disciplines ({skills.length})
          </h2>
          <p className="text-xs text-[var(--ink-subtle)]">
            Powers both the Skills section and the generated PDF resume skills matrix.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-fg)] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Discipline</span>
        </button>
      </div>

      <StatusNotice notice={notice} />

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              {editingId ? 'Edit Discipline' : 'Create Discipline'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[var(--ink-subtle)] cursor-pointer"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <FieldLabel htmlFor="sk-idx">Index</FieldLabel>
              <input
                id="sk-idx"
                className={INPUT_CLASS}
                value={form.index}
                onChange={(e) => setForm((f) => ({ ...f, index: e.target.value }))}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <FieldLabel htmlFor="sk-title">Title</FieldLabel>
              <input
                id="sk-title"
                className={INPUT_CLASS}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="sk-icon">Vector Icon</FieldLabel>
              <select
                id="sk-icon"
                className={INPUT_CLASS}
                value={form.iconKey}
                onChange={(e) => setForm((f) => ({ ...f, iconKey: e.target.value as IconKey }))}
              >
                {ICON_OPTIONS.map((i) => (
                  <option key={i} value={i}>
                    {i}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="sk-summary">Summary</FieldLabel>
            <textarea
              id="sk-summary"
              rows={2}
              className={TEXTAREA_CLASS}
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              required
            />
          </div>

          <div>
            <FieldLabel htmlFor="sk-caps" hint="One capability per line">
              Capabilities
            </FieldLabel>
            <textarea
              id="sk-caps"
              rows={4}
              className={TEXTAREA_CLASS}
              value={form.capabilitiesText}
              onChange={(e) => setForm((f) => ({ ...f, capabilitiesText: e.target.value }))}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div className="sm:col-span-3">
              <FieldLabel htmlFor="sk-tooling" hint="Separate with ·">
                Tooling Line
              </FieldLabel>
              <input
                id="sk-tooling"
                className={INPUT_CLASS}
                value={form.tooling}
                onChange={(e) => setForm((f) => ({ ...f, tooling: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="sk-order">Order</FieldLabel>
              <input
                id="sk-order"
                type="number"
                min={0}
                max={999}
                className={INPUT_CLASS}
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-10 rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2 text-xs font-semibold text-[var(--cta-fg)] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingId ? 'Update Discipline' : 'Save Discipline'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]">
        {skills.map((s) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-display text-sm font-semibold text-[var(--ink)]">
                {s.index} {s.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-subtle)]">
                {s.capabilities.length} capabilities · Icon: {s.iconKey} · Order {s.order}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(s)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(s)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= EXPERIENCE CRUD =================
export function ExperienceTab({
  experience,
  onChanged,
}: {
  experience: CmsExperience[];
  onChanged: () => Promise<void>;
}) {
  const emptyForm = {
    title: '',
    organization: '',
    period: '2024 – Present',
    highlightsText: '',
    order: experience.length,
  };
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openNew = () => {
    setEditingId(null);
    setForm({ ...emptyForm, order: experience.length });
    setShowForm(true);
    setNotice(null);
  };

  const openEdit = (item: CmsExperience) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      organization: item.organization,
      period: item.period,
      highlightsText: item.highlights.join('\n'),
      order: item.order,
    });
    setShowForm(true);
    setNotice(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    const payload = {
      title: form.title,
      organization: form.organization,
      period: form.period,
      highlights: parseDelimitedList(form.highlightsText, 'line', 10, 320),
      order: Number(form.order) || 0,
    };
    try {
      if (editingId) {
        await updateExperience(editingId, payload);
        setNotice({ type: 'success', text: `Updated role “${payload.title}”.` });
      } else {
        await createExperience(payload);
        setNotice({ type: 'success', text: `Created role “${payload.title}”.` });
      }
      await onChanged();
      setShowForm(false);
      setEditingId(null);
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: CmsExperience) => {
    if (!window.confirm(`Delete role “${item.title}”?`)) return;
    try {
      await deleteExperience(item.id);
      await onChanged();
      setNotice({ type: 'success', text: `Deleted “${item.title}”.` });
    } catch (error) {
      setNotice({ type: 'error', text: formatAdminError(error) });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-[var(--ink)]">
            Resume &amp; Experience ({experience.length})
          </h2>
          <p className="text-xs text-[var(--ink-subtle)]">
            Synced directly to the Resume timeline and downloadable PDF resume.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-fg)] cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Role</span>
        </button>
      </div>

      <StatusNotice notice={notice} />

      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--surface-solid)] p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-[var(--ink)]">
              {editingId ? 'Edit Role' : 'Create Role'}
            </h3>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[var(--ink-subtle)] cursor-pointer"
              aria-label="Close form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="exp-title">Role Title</FieldLabel>
              <input
                id="exp-title"
                className={INPUT_CLASS}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="exp-org">Organization</FieldLabel>
              <input
                id="exp-org"
                className={INPUT_CLASS}
                value={form.organization}
                onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="exp-period">Period</FieldLabel>
              <input
                id="exp-period"
                className={INPUT_CLASS}
                value={form.period}
                onChange={(e) => setForm((f) => ({ ...f, period: e.target.value }))}
                required
              />
            </div>
            <div>
              <FieldLabel htmlFor="exp-order">Order</FieldLabel>
              <input
                id="exp-order"
                type="number"
                min={0}
                max={999}
                className={INPUT_CLASS}
                value={form.order}
                onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) }))}
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="exp-high" hint="One highlight per line">
              Key Highlights
            </FieldLabel>
            <textarea
              id="exp-high"
              rows={4}
              className={TEXTAREA_CLASS}
              value={form.highlightsText}
              onChange={(e) => setForm((f) => ({ ...f, highlightsText: e.target.value }))}
              required
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="min-h-10 rounded-md border border-[var(--border-strong)] px-4 py-2 text-xs font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[var(--cta-bg)] px-5 py-2 text-xs font-semibold text-[var(--cta-fg)] disabled:opacity-60 cursor-pointer"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              <span>{editingId ? 'Update Role' : 'Save Role'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--surface-solid)]">
        {experience.map((item) => (
          <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-display text-sm font-semibold text-[var(--ink)]">
                {item.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--ink-subtle)]">
                {item.organization} · {item.period} · Order {item.order}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item)}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
