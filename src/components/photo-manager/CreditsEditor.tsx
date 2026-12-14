import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { Link } from "react-router-dom";
import { ExternalLink, Plus, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { api } from "../../../convex/_generated/api";
import { CREDIT_ROLES, sameCredit, type CreditRole } from "../../../convex/modelCredits";
import type { PhotoCredit } from "@/data/photos";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const ROLE_LABELS: Record<CreditRole, string> = {
  model: "Model",
  makeup: "Make-up",
  styling: "Styling",
  hair: "Hair",
  other: "Other",
};

/**
 * People on a photo (or on every photo of a bulk selection): chips to remove, a search box to
 * add an existing model, and "+ Create" for a new one with an optional Instagram handle.
 * Links and visibility are edited on /dev/models.
 */
export function CreditsEditor({
  credits,
  onAdd,
  onRemove,
  note,
}: {
  credits: PhotoCredit[];
  onAdd: (credit: PhotoCredit) => void;
  onRemove: (credit: PhotoCredit) => void;
  /** Extra line under the title, e.g. how bulk edits apply. */
  note?: string;
}) {
  const { token } = useAuth();
  const models = useQuery(api.models.listAll, token ? { token } : "skip");
  const saveModel = useMutation(api.models.save);

  const [query, setQuery] = useState("");
  const [role, setRole] = useState<CreditRole>("model");
  const [creating, setCreating] = useState(false);
  const [instagram, setInstagram] = useState("");

  const nameOf = useMemo(() => new Map((models ?? []).map((m) => [m._id as string, m.name])), [models]);
  const q = query.trim().toLowerCase();
  const matches = q ? (models ?? []).filter((m) => m.name.toLowerCase().includes(q)).slice(0, 6) : [];
  const exactMatch = (models ?? []).some((m) => m.name.toLowerCase() === q);

  const add = (modelId: PhotoCredit["modelId"]) => {
    const credit: PhotoCredit = role === "model" ? { modelId } : { modelId, role };
    if (!credits.some((c) => sameCredit(c, credit))) onAdd(credit);
    setQuery("");
    setCreating(false);
    setInstagram("");
  };

  const create = async () => {
    if (!token || !query.trim()) return;
    try {
      const id = await saveModel({
        token,
        name: query.trim(),
        links: instagram.trim() ? [{ kind: "instagram", url: instagram.trim() }] : [],
        visibility: "link",
      });
      toast.success(`Created ${query.trim()}`);
      add(id);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't create the model");
    }
  };

  return (
    <Card className="bg-neutral-900/50 backdrop-blur-xl border-white/10 shadow-lg gap-0 py-3">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg uppercase tracking-wider text-amber-400 flex items-center gap-2">
          <UserRound className="w-4 h-4" /> People
        </CardTitle>
        <Link
          to="/dev/models"
          target="_blank"
          className="text-[11px] text-neutral-400 hover:text-amber-300 inline-flex items-center gap-1"
        >
          Manage models <ExternalLink className="w-3 h-3" />
        </Link>
      </CardHeader>
      <CardContent className="space-y-2">
        {note && <p className="text-[11px] text-neutral-500">{note}</p>}

        <div className="flex flex-wrap gap-1.5">
          {credits.length === 0 && <span className="text-xs text-neutral-500">Nobody credited</span>}
          {credits.map((c) => (
            <span
              key={`${c.modelId}-${c.role ?? "model"}`}
              className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 border border-amber-500/30 pl-2.5 pr-1 py-0.5 text-xs text-amber-200"
            >
              {nameOf.get(c.modelId) ?? "Unknown"}
              {c.role && c.role !== "model" && <span className="text-amber-200/50">· {ROLE_LABELS[c.role]}</span>}
              <button
                type="button"
                onClick={() => onRemove(c)}
                aria-label={`Remove ${nameOf.get(c.modelId) ?? "person"}`}
                className="p-0.5 rounded-full hover:bg-amber-500/20 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex gap-2">
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as CreditRole)}
            aria-label="Role"
            className="h-9 rounded-md bg-neutral-950/80 border border-white/10 px-2 text-xs text-neutral-200"
          >
            {CREDIT_ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABELS[r]}
              </option>
            ))}
          </select>
          <div className="relative flex-1">
            <Input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCreating(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && matches[0]) add(matches[0]._id);
                if (e.key === "Escape") setQuery("");
              }}
              placeholder={models ? "Add a person…" : "Loading models…"}
              className="bg-neutral-950/80 border-white/10 text-xs"
            />
            {q && !creating && (
              <div className="absolute z-50 mt-1 w-full rounded-md border border-white/10 bg-neutral-900 shadow-xl overflow-hidden">
                {matches.map((m) => (
                  <button
                    key={m._id}
                    type="button"
                    onClick={() => add(m._id)}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-left text-xs text-neutral-200 hover:bg-amber-500/10 cursor-pointer"
                  >
                    {m.name}
                    <span className="text-neutral-500">
                      {m.visibility !== "link" ? m.visibility : `${m.photoCount} photos`}
                    </span>
                  </button>
                ))}
                {!exactMatch && (
                  <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="flex w-full items-center gap-1.5 px-3 py-1.5 text-left text-xs text-amber-300 hover:bg-amber-500/10 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Create “{query.trim()}”
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {creating && (
          <div className="flex gap-2 items-center rounded-md border border-amber-500/30 bg-amber-500/5 p-2">
            <span className="text-xs text-amber-200 shrink-0">{query.trim()}</span>
            <Input
              autoFocus
              value={instagram}
              onChange={(e) => setInstagram(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void create()}
              placeholder="@instagram (optional)"
              className="h-8 bg-neutral-950/80 border-white/10 text-xs"
            />
            <Button size="sm" onClick={() => void create()} className="h-8 text-xs">
              Create
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
