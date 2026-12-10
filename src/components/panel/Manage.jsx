import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Mail, MailOpen, Pencil, Search, Trash2, X } from "lucide-react";
import { UserAvatar } from "../Avatar.jsx";
import { agoFrom, useContent, writes } from "../../lib/content.jsx";
import { inbox } from "../../lib/api.js";
import { useLang } from "../../lib/i18n.jsx";

/* ───────────────────────────────────────────────────────────────────────
 * Felipe's panel: the "keep things tidy" desks.
 *
 *   MessagesDesk  → what visitors wrote to him on /felipe (read, mark read, delete)
 *   LetterDesk    → who joined the caravan letter (copy the emails, remove one)
 *   PeopleDesk    → the accounts on the site (see them, delete one)
 *   PostedDesk    → everything already on the site: edit the words or delete it
 *
 * LIVE: through messages.php, newsletter.php, users.php and the content files.
 * DEMO: messages and letter emails sent in this browser show up here, and the
 *       sample stories can be "edited" or "deleted" on this page only.
 * ─────────────────────────────────────────────────────────────────────── */

const input = "h-12 w-full rounded-xl border border-dune bg-cream px-4 text-[17px] outline-none placeholder:text-bark/70 focus:border-gold focus:ring-2 focus:ring-gold/40";
const area = "w-full rounded-xl border border-dune bg-cream px-4 py-3 text-[17px] leading-relaxed outline-none placeholder:text-bark/70 focus:border-gold focus:ring-2 focus:ring-gold/40";

function Heading({ title, intro, children }) {
  const { t } = useLang();
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="h-display text-[clamp(28px,3.4vw,42px)]">{t(title)}</h1>
        <p className="mt-1 text-lg text-loam">{t(intro)}</p>
      </div>
      {children}
    </div>
  );
}

function ErrorLine({ error }) {
  const { t } = useLang();
  return error ? <p role="alert" className="rounded-xl bg-[#9A3412]/10 px-4 py-3 font-semibold text-[#9A3412]">{t(error)}</p> : null;
}

/* a list that comes from the server (or this browser, in the demo) */
function useList(load) {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const refresh = () =>
    load()
      .then(rows => { setList(rows); setError(""); })
      .catch(err => { setList([]); setError(err.message); });
  useEffect(() => { refresh(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return { list, setList, error, setError, refresh };
}

/* "Delete?" → "Yes, delete it" / "Cancel": two clicks, so nothing goes by accident */
function SureButton({ label = "Delete", onYes, busy }) {
  const { t } = useLang();
  const [asking, setAsking] = useState(false);
  if (!asking)
    return (
      <button type="button" onClick={() => setAsking(true)} className="pill min-h-[44px] border border-dune font-semibold hover:border-[#9A3412] hover:text-[#9A3412]">
        <Trash2 aria-hidden className="h-4 w-4" /> {t(label)}
      </button>
    );
  return (
    <span className="flex flex-wrap items-center gap-2">
      <button type="button" disabled={busy} onClick={async () => { await onYes(); setAsking(false); }} className="pill min-h-[44px] bg-[#9A3412] font-semibold text-bone disabled:opacity-50">
        <Check aria-hidden className="h-4 w-4" /> {t("Yes, delete it")}
      </button>
      <button type="button" onClick={() => setAsking(false)} className="pill min-h-[44px] border border-dune font-semibold hover:border-umber">
        <X aria-hidden className="h-4 w-4" /> {t("Cancel")}
      </button>
    </span>
  );
}

/* ───────── messages ───────── */

export function MessagesDesk({ onChange }) {
  const { t } = useLang();
  const { live } = useContent();
  const { list, setList, error, setError } = useList(inbox.messages.list);
  const [busy, setBusy] = useState(0);

  const act = async (id, fn, after) => {
    setBusy(id);
    setError("");
    try {
      await fn(id);
      setList(l => after(l));
      onChange?.();
    } catch (err) {
      setError(err.message);
    }
    setBusy(0);
  };
  const unread = (list || []).filter(m => !m.is_read).length;

  return (
    <div className="flex flex-col gap-6">
      <Heading title="Messages" intro="What your listeners wrote to you. Only you can read them." />
      <ErrorLine error={error} />
      {list === null && <p className="text-loam">{t("One moment…")}</p>}
      {list?.length === 0 && <p className="rounded-[20px] bg-bone p-6 text-lg text-loam ring-1 ring-dune">{t("No messages yet. When someone writes to you, it shows up here.")}</p>}
      {list?.length > 0 && <p className="text-[17px] text-loam"><strong className="text-umber">{unread}</strong> {t(unread === 1 ? "new message" : "new messages")}</p>}
      <ul className="flex flex-col gap-4">
        <AnimatePresence initial={false}>
          {(list || []).map(m => (
            <motion.li key={m.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
              className={`rounded-[20px] p-5 ring-1 ${m.is_read ? "bg-bone ring-dune" : "bg-cream ring-gold shadow-[0_10px_30px_rgba(43,29,23,0.10)]"}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {m.is_read ? <MailOpen aria-hidden className="h-5 w-5 text-bark" /> : <Mail aria-hidden className="h-5 w-5 text-gold" />}
                <p className="min-w-0 flex-1 text-sm text-bark">
                  <strong className="text-[16px] text-umber">{m.name}</strong>
                  {m.sender_town ? ` · ${m.sender_town}` : ""} · {t(agoFrom(m.created_at))}
                  {!m.is_read && <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-umber">{t("New")}</span>}
                </p>
              </div>
              <p className="mt-2 whitespace-pre-line text-[17px] leading-relaxed">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {m.sender_email && (
                  <a href={`mailto:${m.sender_email}`} className="pill-dark min-h-[44px]">
                    <Mail aria-hidden className="h-4 w-4" /> {t("Answer by email")}
                  </a>
                )}
                {!m.is_read && (
                  <button type="button" disabled={busy === m.id} onClick={() => act(m.id, inbox.messages.markRead, l => l.map(x => (x.id === m.id ? { ...x, is_read: true } : x)))}
                    className="pill min-h-[44px] border border-dune font-semibold hover:border-umber disabled:opacity-50">
                    <Check aria-hidden className="h-4 w-4" /> {t("Mark as read")}
                  </button>
                )}
                <SureButton busy={busy === m.id} onYes={() => act(m.id, inbox.messages.remove, l => l.filter(x => x.id !== m.id))} />
              </div>
              {!m.sender_email && <p className="mt-2 text-sm text-bark">{t("They wrote without an account, so there's no email to answer to.")}</p>}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!live && <p className="text-sm text-bark">{t("Demo: messages sent from this browser on Felipe's page show up here.")}</p>}
    </div>
  );
}

/* ───────── the caravan letter ───────── */

export function LetterDesk() {
  const { t } = useLang();
  const { live } = useContent();
  const { list, setList, error, setError } = useList(inbox.letter.list);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(0);

  const copyAll = async () => {
    const text = (list || []).map(x => x.email).join(", ");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError("Your browser didn't let me copy. Select the emails and copy them by hand.");
    }
  };
  const remove = async id => {
    setBusy(id);
    try {
      await inbox.letter.remove(id);
      setList(l => l.filter(x => x.id !== id));
    } catch (err) {
      setError(err.message);
    }
    setBusy(0);
  };

  return (
    <div className="flex flex-col gap-6">
      <Heading title="The caravan letter" intro="Everyone who asked to get your letter.">
        {list?.length > 0 && (
          <button type="button" onClick={copyAll} className="pill-dark min-h-[48px]">
            {copied ? <Check aria-hidden className="h-4 w-4" /> : <Mail aria-hidden className="h-4 w-4" />} {t(copied ? "Copied!" : "Copy all the emails")}
          </button>
        )}
      </Heading>
      <ErrorLine error={error} />
      {list === null && <p className="text-loam">{t("One moment…")}</p>}
      {list?.length === 0 && <p className="rounded-[20px] bg-bone p-6 text-lg text-loam ring-1 ring-dune">{t("Nobody on the list yet.")}</p>}
      {list?.length > 0 && (
        <>
          <p className="text-[17px] text-loam"><strong className="text-umber">{list.length}</strong> {t(list.length === 1 ? "person on the list" : "people on the list")}. {t("To send the letter, paste the emails in BCC so nobody sees the others.")}</p>
          <ul className="divide-y divide-dune overflow-hidden rounded-[20px] bg-bone ring-1 ring-dune">
            {list.map(x => (
              <li key={x.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <span className="min-w-0 flex-1 break-all text-[17px] font-semibold">{x.email}</span>
                <span className="text-sm text-bark">{t(agoFrom(x.created_at))}</span>
                <SureButton label="Remove" busy={busy === x.id} onYes={() => remove(x.id)} />
              </li>
            ))}
          </ul>
        </>
      )}
      {!live && <p className="text-sm text-bark">{t("Demo: emails left on the ticket in this browser show up here.")}</p>}
    </div>
  );
}

/* ───────── accounts ───────── */

export function PeopleDesk() {
  const { t } = useLang();
  const { live } = useContent();
  const { list, setList, error, setError } = useList(inbox.people.list);
  const [busy, setBusy] = useState(0);
  const [q, setQ] = useState("");

  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return (list || []).filter(u => !k || `${u.name} ${u.email} ${u.town || ""}`.toLowerCase().includes(k));
  }, [list, q]);

  const remove = async id => {
    setBusy(id);
    setError("");
    try {
      await inbox.people.remove(id);
      setList(l => l.filter(u => u.id !== id));
    } catch (err) {
      setError(err.message);
    }
    setBusy(0);
  };

  return (
    <div className="flex flex-col gap-6">
      <Heading title="Accounts" intro="Everyone who made an account. Delete one only if it's being used to cause trouble." />
      <ErrorLine error={error} />
      {list?.length > 3 && (
        <label className="relative">
          <span className="sr-only">{t("Search accounts")}</span>
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-bark" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("Search by name, email or town…")} className={`${input} pl-12`} />
        </label>
      )}
      {list === null && <p className="text-loam">{t("One moment…")}</p>}
      <ul className="flex flex-col gap-3">
        {shown.map(u => (
          <li key={u.id} className="flex flex-wrap items-center gap-4 rounded-[20px] bg-bone p-4 ring-1 ring-dune">
            <UserAvatar name={u.name} avatar={u.avatar} size={48} ring={false} />
            <div className="min-w-0 flex-1">
              <p className="text-[17px] font-bold text-umber">
                {u.name} {u.role === "felipe" && <span className="ml-1 rounded-full bg-gold px-2 py-0.5 text-xs font-bold">{t("You")}</span>}
              </p>
              <p className="break-all text-sm text-bark">{u.email}{u.town ? ` · ${u.town}` : ""}</p>
              <p className="text-sm text-bark">
                {t("Joined")} {t(agoFrom(u.created_at || u.member_since))} · {u.comment_count ?? 0} {t(Number(u.comment_count) === 1 ? "comment" : "comments")}
              </p>
            </div>
            {u.role !== "felipe" && <SureButton busy={busy === u.id} onYes={() => remove(u.id)} />}
          </li>
        ))}
      </ul>
      <p className="text-sm text-bark">{t("Deleting an account also deletes that person's comments, dedications and uploads.")}</p>
      {!live && <p className="text-sm text-bark">{t("Demo: the accounts made in this browser.")}</p>}
    </div>
  );
}

/* ───────── what's already on the site ───────── */

// for each kind: where it lives in the content, which words can be changed, and how they map to the database
const KINDS = {
  article: {
    label: "News",
    items: c => c.stories || [],
    fields: [["title", "Title"], ["summary", "Short summary", true], ["take", "Your take", true], ["source", "Source"]],
    toDb: f => ({ title: f.title, summary: f.summary, take: f.take, source: f.source }),
  },
  video: {
    label: "Videos",
    items: c => c.videos || [],
    fields: [["title", "Title"], ["description", "Description", true], ["note", "Your note", true]],
    toDb: f => ({ title: f.title, description: f.description, note: f.note }),
  },
  song: {
    label: "Songs",
    items: c => c.tracks || [],
    fields: [["title", "Song"], ["artist", "Artist"], ["album", "Album"]],
    toDb: f => ({ title: f.title, artist: f.artist, album: f.album }),
  },
  episode: {
    label: "Podcast",
    items: c => c.episodes || [],
    fields: [["title", "Title"], ["guest", "Guest"], ["summary", "Summary", true]],
    toDb: f => ({ title: f.title, guest: f.guest, summary: f.summary }),
  },
  desk: {
    label: "Notes",
    items: c => c.desk || [],
    fields: [],
    toDb: () => ({}),
  },
};

function EditForm({ kind, item, onSave, onCancel, busy }) {
  const { t } = useLang();
  const [f, setF] = useState(() => Object.fromEntries(KINDS[kind].fields.map(([k]) => [k, item[k] || ""])));
  return (
    <form
      onSubmit={e => { e.preventDefault(); onSave(f); }}
      className="mt-4 grid gap-4 rounded-2xl bg-cream p-4 ring-1 ring-dune"
    >
      {KINDS[kind].fields.map(([k, label, long]) => (
        <label key={k} className="flex flex-col gap-1.5">
          <span className="text-[15px] font-bold text-umber">{t(label)}</span>
          {long ? (
            <textarea rows={3} value={f[k]} onChange={e => setF(x => ({ ...x, [k]: e.target.value }))} className={area} />
          ) : (
            <input value={f[k]} onChange={e => setF(x => ({ ...x, [k]: e.target.value }))} className={input} />
          )}
        </label>
      ))}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy || !String(f[KINDS[kind].fields[0][0]]).trim()} className="pill-dark min-h-[48px] disabled:opacity-50">
          <Check aria-hidden className="h-4 w-4" /> {t("Save changes")}
        </button>
        <button type="button" onClick={onCancel} className="pill min-h-[48px] border border-dune font-semibold hover:border-umber">
          <X aria-hidden className="h-4 w-4" /> {t("Cancel")}
        </button>
      </div>
    </form>
  );
}

export function PostedDesk() {
  const { t } = useLang();
  const content = useContent();
  const { live, reload } = content;
  const [kind, setKind] = useState("article");
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  // DEMO: changes stay on this page (the sample content can't change)
  const [demoEdits, setDemoEdits] = useState({});
  const [demoGone, setDemoGone] = useState({});

  const items = KINDS[kind]
    .items(content)
    .filter(x => !demoGone[x.id])
    .map(x => ({ ...x, ...(demoEdits[x.id] || {}) }));

  const save = async (item, fields) => {
    setBusy(item.id);
    setError("");
    try {
      if (live) {
        await writes.update(kind, item.dbId, KINDS[kind].toDb(fields));
        await reload();
      } else {
        setDemoEdits(d => ({ ...d, [item.id]: fields }));
      }
      setEditing(null);
      setSaved(item.id);
      setTimeout(() => setSaved(""), 2500);
    } catch (err) {
      setError(err.message);
    }
    setBusy("");
  };
  const remove = async item => {
    setBusy(item.id);
    setError("");
    try {
      if (live) {
        await writes.remove(kind, item.dbId);
        await reload();
      } else {
        setDemoGone(g => ({ ...g, [item.id]: true }));
      }
    } catch (err) {
      setError(err.message);
    }
    setBusy("");
  };

  return (
    <div className="flex flex-col gap-6">
      <Heading title="On the site" intro="Everything already published. Fix a word or take something down." />
      <div role="group" aria-label={t("What to show")} className="flex flex-wrap gap-2">
        {Object.entries(KINDS).map(([k, v]) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setEditing(null); }}
            className={`min-h-[44px] rounded-full border px-4 text-[15px] font-semibold transition-colors ${kind === k ? "border-umber bg-umber text-bone" : "border-dune bg-cream hover:border-umber"}`}>
            {t(v.label)} <span className="opacity-70">({KINDS[k].items(content).length})</span>
          </button>
        ))}
      </div>
      <ErrorLine error={error} />
      {items.length === 0 && <p className="rounded-[20px] bg-bone p-6 text-lg text-loam ring-1 ring-dune">{t("Nothing here yet.")}</p>}
      <ul className="flex flex-col gap-3">
        <AnimatePresence initial={false}>
          {items.map(item => (
            <motion.li key={item.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -20 }} className="rounded-[20px] bg-bone p-4 ring-1 ring-dune">
              <div className="flex flex-wrap items-center gap-4">
                {item.photo && <img src={item.photo} alt="" className="h-16 w-20 flex-none rounded-lg object-cover" style={{ objectPosition: item.pos }} />}
                <div className="min-w-0 flex-1">
                  <p className="text-[17px] font-bold leading-snug text-umber">{kind === "desk" ? item.text : t(item.title)}</p>
                  <p className="text-sm text-bark">
                    {kind === "song" ? item.artist : kind === "episode" ? `Ep. ${item.number}` : kind === "article" ? t(item.category) : ""}
                    {item.ago ? ` · ${t(item.ago)}` : ""}
                    {saved === item.id && <span className="ml-2 font-semibold text-[#3F6212]">✓ {t("Saved")}</span>}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {KINDS[kind].fields.length > 0 && editing !== item.id && (
                    <button type="button" onClick={() => setEditing(item.id)} className="pill min-h-[44px] border border-dune font-semibold hover:border-umber">
                      <Pencil aria-hidden className="h-4 w-4" /> {t("Edit")}
                    </button>
                  )}
                  <SureButton busy={busy === item.id} onYes={() => remove(item)} />
                </div>
              </div>
              {editing === item.id && <EditForm kind={kind} item={item} busy={busy === item.id} onSave={f => save(item, f)} onCancel={() => setEditing(null)} />}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!live && <p className="text-sm text-bark">{t("Demo: changes and deletions stay on this page only.")}</p>}
    </div>
  );
}

/* how many unread messages (for the number on the menu) */
export function useUnreadCount() {
  const [n, setN] = useState(0);
  const refresh = () =>
    inbox.messages
      .list()
      .then(l => setN(l.filter(m => !m.is_read).length))
      .catch(() => setN(0));
  useEffect(() => { refresh(); }, []);
  return [n, refresh];
}
