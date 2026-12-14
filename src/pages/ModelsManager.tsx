import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery } from "convex/react";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../convex/_generated/api";
import type { Doc, Id } from "../../convex/_generated/dataModel";
import type { LinkKind, ModelLink, ModelVisibility } from "../../convex/modelCredits";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const KINDS: LinkKind[] = ["instagram", "website", "contact", "other"];
const VISIBILITY: { value: ModelVisibility; label: string; hint: string }[] = [
  { value: "link", label: "Link", hint: "Name and clickable links" },
  { value: "name", label: "Name only", hint: "Name without links" },
  { value: "hidden", label: "Hidden", hint: "Not shown anywhere public" },
];

type Draft = { id?: Id<"models">; name: string; links: ModelLink[]; visibility: ModelVisibility };
const emptyDraft = (): Draft => ({ name: "", links: [{ kind: "instagram", url: "" }], visibility: "link" });

/**
 * /dev/models: everyone who can be credited on photos. Edit names, links and visibility,
 * or delete (which also removes them from every photo). Credits are assigned in the photo manager.
 */
export function ModelsManager() {
  const { token } = useAuth();
  const models = useQuery(api.models.listAll, token ? { token } : "skip");
  const save = useMutation(api.models.save);
  const remove = useMutation(api.models.remove);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);

  const edit = (m: Doc<"models">) =>
    setDraft({ id: m._id, name: m.name, links: m.links.length ? m.links : [{ kind: "instagram", url: "" }], visibility: m.visibility });

  const submit = async () => {
    if (!token || !draft) return;
    setSaving(true);
    try {
      await save({ token, ...draft });
      toast.success(`Saved ${draft.name.trim()}`);
      setDraft(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't save");
    } finally {
      setSaving(false);
    }
  };

  const del = async (m: Doc<"models"> & { photoCount: number }) => {
    if (!token) return;
    const msg = m.photoCount
      ? `${m.name} is on ${m.photoCount} photo(s). Remove them from all photos and delete?`
      : `Delete ${m.name}?`;
    if (!confirm(msg)) return;
    const changed = await remove({ token, id: m._id });
    toast.success(`Deleted ${m.name}${changed ? `, removed from ${changed} photo(s)` : ""}`);
    if (draft?.id === m._id) setDraft(null);
  };

  const setLink = (i: number, patch: Partial<ModelLink>) =>
    setDraft((d) => d && { ...d, links: d.links.map((l, j) => (j === i ? { ...l, ...patch } : l)) });

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-200 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dev/photo-manager" className="text-neutral-400 hover:text-white" aria-label="Back to photo manager">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-xl font-bold uppercase tracking-wider text-amber-400">Models</h1>
            <span className="text-xs text-neutral-500">Credited on story pages. Assign people in the photo manager.</span>
          </div>
          <Button size="sm" onClick={() => setDraft(emptyDraft())}>
            <Plus className="w-4 h-4" /> New
          </Button>
        </header>

        {draft && (
          <section className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 space-y-3">
            <Input
              autoFocus
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="Name"
              className="bg-neutral-950 border-white/10"
            />
            {draft.links.map((link, i) => (
              <div key={i} className="flex gap-2">
                <select
                  value={link.kind}
                  onChange={(e) => setLink(i, { kind: e.target.value as LinkKind })}
                  aria-label="Link type"
                  className="h-9 rounded-md bg-neutral-950 border border-white/10 px-2 text-sm"
                >
                  {KINDS.map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
                <Input
                  value={link.url}
                  onChange={(e) => setLink(i, { url: e.target.value })}
                  placeholder={link.kind === "instagram" ? "@handle or URL" : "https://…"}
                  className="bg-neutral-950 border-white/10"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Remove link"
                  onClick={() => setDraft({ ...draft, links: draft.links.filter((_, j) => j !== i) })}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDraft({ ...draft, links: [...draft.links, { kind: "website", url: "" }] })}
            >
              <Plus className="w-4 h-4" /> Add link
            </Button>
            <fieldset className="flex flex-wrap gap-2">
              <legend className="sr-only">Visibility</legend>
              {VISIBILITY.map((opt) => (
                <label
                  key={opt.value}
                  title={opt.hint}
                  className={`cursor-pointer rounded-md border px-3 py-1.5 text-xs ${
                    draft.visibility === opt.value ? "border-amber-400 text-amber-300 bg-amber-500/10" : "border-white/10 text-neutral-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="visibility"
                    value={opt.value}
                    checked={draft.visibility === opt.value}
                    onChange={() => setDraft({ ...draft, visibility: opt.value })}
                    className="sr-only"
                  />
                  {opt.label}
                </label>
              ))}
            </fieldset>
            <div className="flex gap-2 justify-end">
              <Button variant="ghost" size="sm" onClick={() => setDraft(null)}>
                Cancel
              </Button>
              <Button size="sm" disabled={saving || !draft.name.trim()} onClick={() => void submit()}>
                Save
              </Button>
            </div>
          </section>
        )}

        {!models ? (
          <p className="text-sm text-neutral-500">Loading…</p>
        ) : models.length === 0 ? (
          <p className="text-sm text-neutral-500">No models yet. Create one here or from the photo manager.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="py-2">Name</th>
                <th>Links</th>
                <th>Visibility</th>
                <th className="text-right">Photos</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {models.map((m) => (
                <tr key={m._id} className="border-t border-white/5">
                  <td className="py-2">
                    <button type="button" onClick={() => edit(m)} className="hover:text-amber-300 cursor-pointer">
                      {m.name}
                    </button>
                  </td>
                  <td className="text-xs text-neutral-400">
                    {m.links.map((l) => (
                      <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="mr-2 hover:text-amber-300">
                        {l.kind}
                      </a>
                    ))}
                  </td>
                  <td className="text-xs">{VISIBILITY.find((o) => o.value === m.visibility)?.label}</td>
                  <td className="text-right tabular-nums">{m.photoCount}</td>
                  <td className="text-right">
                    <Button variant="ghost" size="icon" aria-label={`Delete ${m.name}`} onClick={() => void del(m)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
