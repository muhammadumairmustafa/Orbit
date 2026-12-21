import {
  useState as state,
  useEffect as effect,
  useContext,
  createContext,
  useRef,
} from "react";
import { createRoot } from "react-dom/client";
import {
  Bookmark as BookmarkIcon,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Search,
  PanelLeft,
  Plus,
  Play,
  ArrowRight,
  ArrowUpRight,
  Ellipsis,
  CalendarDays,
  Check,
  Settings as Gear,
  Bell,
  Sun,
  Sunset,
  Moon,
  Menu,
  X,
  Star,
  ArrowUp,
  CircleCheck,
  Trash2,
  Flag,
  PenLine,
  Timer,
  Download,
  Trash,
  Copy,
  Target,
  Sparkles,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
  Sunrise,
  Layers,
  ExternalLink,
  CheckSquare2,
  CornerDownLeft,
} from "lucide-react";
import { marked } from "marked";
import DOMPurify from "dompurify";
import "@fontsource-variable/geist";
import "./style.css";
import {
  icons,
  groups,
  colors,
  symbols,
  kinds,
  relations,
  numberKeys,
  longKeys,
  ratings,
  score,
  labels,
  options,
  done,
  id,
  dateObj,
  iso,
  fmt,
  add,
  nowIn,
  minute,
  clock,
  money,
  am,
  nextDay,
  fresh,
  defaults,
  fields,
  pick,
  type Item,
} from "./model";
const C = createContext<any>(null),
  use = () => useContext(C);
const pages = [
  ...Object.values(groups).flat(),
  "Settings",
  "Milestones",
  "Favorites",
];
icons.Favorites = Star;
const bin = (i: Item) => !!i.deleted;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const period = (m: number) =>
  m >= 60
    ? Math.floor(m / 60) + "h" + (m % 60 ? " " + (m % 60) + "m" : "")
    : m + "m";
const sortTime = (a: Item, b: Item) =>
  ((a.date || "9999") + (a.time || "24")).localeCompare(
    (b.date || "9999") + (b.time || "24"),
  );
const calc = (x: Item[], status: string) =>
  x
    .filter((i) => i.kind === "Finances" && i.status === status)
    .reduce((s, i) => s + Number(i.amount) * Number(i.rate || 1), 0);
const priority = (i: Item) =>
  ["Urgent", "High", "Medium", "Low", "None"].indexOf(i.priority);
const validURL = (s: string) => /^https?:\/\//i.test(s || "");
function Icon({ name, ...p }: any) {
  const I = icons[name] || symbols[name] || Layers;
  return <I {...p} />;
}
function Badge({ item, small = false }: any) {
  if (!item) return null;
  return (
    <span
      className={small ? "badge tiny" : "badge"}
      style={{ "--c": colors[item.color] || "var(--accent)" } as any}
    >
      <Icon name={item.icon || item.kind} />
    </span>
  );
}
function Btn({ icon: I, title, click, cls = "", ...p }: any) {
  return (
    <button
      className={"icon " + cls}
      title={title}
      aria-label={title}
      onClick={click}
      type="button"
      {...p}
    >
      <I />
    </button>
  );
}
function Seg({ v, opts, set }: any) {
  return (
    <div className="seg">
      {opts.map((x) => (
        <button key={x} className={x === v ? "on" : ""} onClick={() => set(x)}>
          {x}
        </button>
      ))}
    </div>
  );
}
function Select({ value, on, opts, empty, ...attrs }: any) {
  return (
    <select {...attrs} value={value ?? ""} onChange={(e) => on(e.target.value)}>
      {empty && <option value="">{empty}</option>}
      {opts.map((x) => (
        <option key={x.id || x} value={x.id || x}>
          {x.title || x}
        </option>
      ))}
    </select>
  );
}
function Info({ label, value, extra }: any) {
  return (
    <div className="stat">
      <small>{label}</small>
      <strong>{value}</strong>
      {extra && <small>{extra}</small>}
    </div>
  );
}
function Bar({ n, c }: any) {
  return (
    <div className="bar">
      <i
        style={{ width: Math.max(0, Math.min(100, n)) + "%", background: c }}
      />
    </div>
  );
}
function Empty({ children = "Nothing here yet." }: any) {
  return <div className="empty">{children}</div>;
}
function Md({ text }: any) {
  return (
    <div
      className="markdown"
      dangerouslySetInnerHTML={{
        __html: DOMPurify.sanitize(marked.parse(text || "", { async: false }), {
          FORBID_TAGS: ["form", "input", "style", "iframe", "img"],
          FORBID_ATTR: ["style", "id", "class"],
        }),
      }}
    />
  );
}
function modal(content: any, close: any, style = "") {
  return (
    <div
      className={"shade " + style}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div role="dialog" aria-modal="true" className="modal">
        {content}
      </div>
    </div>
  );
}
function download(name: string, data: string, type = "text/plain") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
import { browserStorage } from "./browser";
import { sb, Gate, readCloud, saveCloud, observe } from "./cloud";
async function api(route: string, data: any) {
  const {
    data: { session },
  } = await sb!.auth.getSession();
  const res = await fetch("/api/" + route, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      Authorization: "Bearer " + session?.access_token,
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw Error("AI service unavailable or not authorized.");
  return res.json();
}
let pending = 0;
let workspaceId = "",
  rev = 0,
  chain = Promise.resolve(),
  fail = "",
  account = "",
  connected = false;
function queue(db: any) {
  pending++;
  const next = chain
    .then(async () => {
      if (fail) throw Error(fail);
      rev = await saveCloud(workspaceId, rev, db);
    })
    .catch((e) => {
      fail = e.message || "Cloud save failed";
      throw e;
    })
    .finally(() => {
      pending--;
    });
  chain = next.catch(() => {});
  return next;
}
function App({ init }: any) {
  const [db, set] = state(init),
    { prefs: p, items } = db,
    [route, nav] = state(
      location.hash.slice(1).replaceAll("%20", " ") || "Overview",
    ),
    [overlay, show] = state<any>(null),
    [thin, shrink] = state(innerWidth < 1100),
    [mobile, setMobile] = state(false),
    [msg, toast] = state(""),
    [saving, sync] = state("Saved"),
    [now, tick] = state(Date.now()),
    [prev, undo] = state<any>(null);
  const timer = useRef<any>(0);
  const [notice, noticeSet] = state("");
  const hold = useRef(false);
  hold.current = !!overlay;
  effect(() => {
    let disposed = false;
    async function refresh() {
      if (disposed || pending || fail) return;
      if (hold.current) {
        return;
      }
      const before = rev;
      try {
        const remote = await readCloud(workspaceId, before);
        if (disposed || hold.current || pending || fail || rev !== before)
          return;
        noticeSet("");
        if (remote && remote.rev > rev) {
          rev = remote.rev;
          undo(null);
          set({
            items: remote.db.items,
            prefs: { ...defaults, ...remote.db.prefs },
          });
          notify("Synced from another device");
        }
      } catch (e: any) {
        if (!disposed) noticeSet("Could not refresh cloud data. " + e.message);
      }
    }
    const off = observe(workspaceId, refresh);
    const onClose = () => void refresh();
    window.addEventListener("orbit-check", onClose);
    return () => {
      disposed = true;
      off();
      window.removeEventListener("orbit-check", onClose);
    };
  }, []);
  effect(() => {
    if (!overlay) window.dispatchEvent(new Event("orbit-check"));
  }, [overlay]);

  const live = items.filter((i) => !i.deleted),
    of = (k: string) => live.filter((i) => i.kind === k),
    get = (k: string) => live.find((i) => i.id === k);
  const [raw, detail] = route.split("/"),
    page = pages.includes(raw) ? raw : "Overview",
    current = get(detail);
  const local = nowIn(p.tz),
    today = local.slice(0, 10),
    time = local.slice(11, 16);
  const notify = (s: string) => {
    toast(s);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => toast(""), 4400);
  };
  const close = () => show(null);
  function go(s: string) {
    location.hash = s;
    nav(s);
    close();
    setMobile(false);
    window.scrollTo(0, 0);
  }
  function write(data: any, message = "") {
    undo(db);
    set(data);
    sync("Saving");
    queue(data)
      .then(() => {
        if (!pending) sync("Saved");
      })
      .catch((e) => {
        fail = e.message;
        sync("Unsaved");
      });
    if (message) notify(message);
  }
  const prefs = (v: any, m = "") => write({ ...db, prefs: { ...p, ...v } }, m);
  function put(input: Item | Item[], m = "", patch: any = {}) {
    const batch: Item[] = (Array.isArray(input) ? input : [input]).map((i) => ({
      ...i,
      updated: Date.now(),
    }));
    const added: Item[] = [];
    for (const i of batch) {
      if (i.deleted) continue;
      let old = get(i.id);
      if (old?.status === i.status) continue;
      if (i.status === "Completed" && !i.finished) i.finished = today;
      if (i.status !== "Completed") delete i.finished;
      if (
        i.repeat &&
        i.repeat !== "Never" &&
        i.date &&
        i.status === "Completed" &&
        !live.some((t) => t.repeatOf === i.id)
      )
        added.push({
          ...i,
          id: id(),
          date: nextDay(i.date, i.repeat),
          repeatOf: i.id,
          status: pick(kinds[i.kind][1])[0],
          finished: "",
          checks: [],
        });
      const trigger = (
        {
          TasksCompleted: "Task completed",
          ProjectsCompleted: "Project completed",
          CRMReplied: "Lead replied",
          FinancesRevenue: "Payment recorded",
          ResearchValidated: "Research validated",
          LabCompleted: "Experiment finished",
          LabSuccessful: "Experiment finished",
          LabFailed: "Experiment finished",
        } as any
      )[i.kind + i.status];
      for (const rule of of("Automations").filter(
        (r) =>
          r.status === "Enabled" &&
          r.trigger === trigger &&
          (!r.project || r.project === i.project || r.project === i.id),
      )) {
        const key = rule.id + i.id + trigger;
        if (!live.some((t) => t.automationKey === key))
          added.push(
            fresh(
              rule.action === "Review document" ? "Documents" : "Tasks",
              today,
              {
                title: rule.title + " · " + i.title,
                related: [i.id],
                project: i.project,
                automationKey: key,
                ...(rule.action === "Inbox reminder"
                  ? { status: "Inbox", date: "" }
                  : {}),
              },
            ),
          );
      }
    }
    const map = new Map(batch.map((i) => [i.id, i]));
    write(
      {
        prefs: { ...p, ...patch },
        items: [
          ...added,
          ...batch.filter((b) => !items.some((i) => i.id === b.id)),
          ...items.map((i) => map.get(i.id) || i),
        ],
      },
      added.length ? "Saved · " + added.length + " linked item added" : m,
    );
  }
  const edit = (item: any, tab = "Details") =>
    show({ kind: "editor", item, tab });
  const create = (kind: string, props: any = {}) =>
    edit(fresh(kind, today, props));
  const open = (i: Item) =>
    ["Projects", "Businesses", "Roadmaps"].includes(i.kind)
      ? go(i.kind + "/" + i.id)
      : edit(i);
  const del = (i: Item) => {
    put({ ...i, deleted: Date.now() }, "Moved to trash");
    close();
    if (detail === i.id) go(page);
  };
  const complete = (i: Item) => {
    if (
      !done(i) &&
      get(i.dependency) &&
      !done(get(i.dependency)) &&
      !confirm("A prerequisite is still open. Complete anyway?")
    )
      return;
    put(
      { ...i, status: done(i) ? pick(kinds[i.kind][1])[0] : "Completed" },
      done(i) ? "Reopened" : "Completed",
    );
  };
  const agenda = (day: string) =>
    live
      .filter(
        (i) =>
          ["Calendar", "Tasks"].includes(i.kind) &&
          i.date === day &&
          (i.kind === "Calendar" || i.time) &&
          i.status !== "Cancelled",
      )
      .sort(sortTime);
  function collision(i: Item) {
    return (
      i.date &&
      i.time &&
      !done(i) &&
      agenda(i.date).find(
        (t) =>
          t.id !== i.id &&
          t.time &&
          !done(t) &&
          minute(t.time) < minute(i.time) + Number(i.minutes) &&
          minute(i.time) < minute(t.time) + Number(t.minutes),
      )
    );
  }
  const progress = (i: Item) => {
    let linked = of(i.kind === "Roadmaps" ? "Milestones" : "Tasks").filter(
      (x) => x.project === i.id || x.roadmap === i.id,
    );
    return i.progress !== undefined && i.progress !== ""
      ? Number(i.progress)
      : linked.length
        ? Math.round((100 * linked.filter(done).length) / linked.length)
        : done(i)
          ? 100
          : 0;
  };
  function back() {
    if (!prev) return;
    write(prev);
    toast("");
  }
  effect(() => {
    let onHash = () =>
      nav(location.hash.slice(1).replaceAll("%20", " ") || "Overview");
    addEventListener("hashchange", onHash);
    const t = setInterval(() => tick(Date.now()), 1000);
    return () => {
      clearInterval(t);
      removeEventListener("hashchange", onHash);
    };
  }, []);
  effect(() => {
    document.title = (current?.title || page) + " · Orbit";
    document.documentElement.dataset.theme =
      p.theme === "System"
        ? matchMedia("(prefers-color-scheme:light)").matches
          ? "Light"
          : "Dark"
        : p.theme;
    document.documentElement.style.setProperty("--accent", colors[p.accent]);
    document.body.classList.toggle("compact", !!p.compact);
  }, [page, current, p]);
  effect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (saving !== "Saved") {
        e.preventDefault();
        e.returnValue = true;
      }
    };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [saving]);
  effect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Tab" && overlay) {
        const focusable = Array.from(
          document.querySelectorAll<HTMLElement>(
            ".modal button:not(:disabled), .modal input, .modal select, .modal textarea, .modal a[href]",
          ),
        ).filter((el) => el.getClientRects().length);
        const first = focusable[0],
          last = focusable.at(-1);
        if (!first || !last) return;
        if (
          !document.querySelector(".modal")?.contains(document.activeElement) ||
          (!e.shiftKey && document.activeElement === last)
        ) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      }
      if (e.key === "Escape") {
        if (overlay?.kind !== "editor") close();
        setMobile(false);
      }
      if (overlay?.kind === "editor") return;
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        show({ kind: "search" });
      }
      if (
        (e.target as HTMLElement).closest(
          "input,textarea,select,[contenteditable]",
        ) ||
        overlay
      )
        return;
      if (e.key === "n") show({ kind: "quick" });
      if (e.key === "f") show({ kind: "focus" });
      if (e.key === "/") {
        e.preventDefault();
        show({ kind: "search" });
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "z") {
        e.preventDefault();
        back();
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  });
  const overdue = of("Tasks").filter(
      (i) => !done(i) && i.date && i.date < today,
    ),
    alerts = [
      ...overdue,
      ...of("CRM").filter(
        (i) =>
          i.date && i.date <= today && !done(i) && i.permission !== "Opted out",
      ),
      ...agenda(today).filter(
        (i) =>
          !done(i) &&
          i.time &&
          minute(i.time) >= minute(time) &&
          minute(i.time) - minute(time) < 30,
      ),
    ];
  const value = {
    thin,
    db,
    p,
    prefs,
    write,
    live,
    of,
    get,
    put,
    edit,
    create,
    open,
    del,
    complete,
    agenda,
    progress,
    collision,
    close,
    show,
    page,
    current,
    go,
    today,
    time,
    now,
    notify,
    alerts,
    saving,
    back,
    undo: !!prev,
  };
  const pop = overlay?.kind;
  return (
    <C.Provider value={value}>
      <div
        className={"shell " + (thin ? "thin " : "") + (mobile ? "mobile" : "")}
      >
        {mobile && <div className="scrim" onClick={() => setMobile(false)} />}
        <Sidebar />
        <main>
          <header className="top">
            <Btn
              icon={PanelLeft}
              title="Toggle sidebar"
              cls="desktop"
              click={() => shrink(!thin)}
            />
            <Btn
              icon={Menu}
              title="Navigation"
              cls="phone"
              click={() => setMobile(true)}
            />
            <i className="divider" />
            <button className="crumb" onClick={() => go(page)}>
              {page}
            </button>
            {current && (
              <>
                <ChevronRight />
                <span className="ell">{current.title}</span>
              </>
            )}
            <span className="grow" />
            <button
              className="searchbtn"
              onClick={() => show({ kind: "search" })}
            >
              <Search />
              <span>Search</span>
              <kbd>⌘ K</kbd>
            </button>
            <Btn
              icon={Bell}
              title="Notifications"
              cls={alerts.length ? "dot" : ""}
              click={() => show({ kind: "alerts" })}
            />
            <i className="divider desktop" />
            <button className="primary" onClick={() => show({ kind: "quick" })}>
              <Plus /> Quick add
            </button>
          </header>
          {notice && !fail && <div className="warn">{notice}</div>}
          {fail && (
            <div className="warn">
              {fail}{" "}
              <button
                onClick={() => download("Orbit-draft.json", JSON.stringify(db))}
              >
                Export draft
              </button>{" "}
              ·{" "}
              <button
                onClick={() => {
                  if (!pending) {
                    fail = "";
                    write(db);
                  }
                }}
              >
                Retry save
              </button>{" "}
              ·{" "}
              <button
                onClick={() => {
                  if (
                    confirm(
                      "Discard unsaved changes and load the latest cloud version?",
                    )
                  ) {
                    sync("Saved");
                    setTimeout(() => location.reload(), 100);
                  }
                }}
              >
                Reload
              </button>
            </div>
          )}
          <div className="content" key={route}>
            {current ? (
              <Detail />
            ) : page === "Overview" ? (
              <Home />
            ) : page === "Calendar" ? (
              <Calendar />
            ) : page === "Settings" ? (
              <Settings />
            ) : page === "Analytics" ? (
              <Analytics />
            ) : page === "Assistant" ? (
              <Assistant />
            ) : (
              <Collection />
            )}
          </div>
        </main>
        <div className="bottom">
          {["Overview", "Today", "New", "Calendar", "Projects"].map((x) => (
            <button
              key={x}
              onClick={() => (x === "New" ? show({ kind: "quick" }) : go(x))}
              className={page === x ? "active" : ""}
            >
              {x === "New" ? <Plus /> : <Icon name={x} />}
              {x}
            </button>
          ))}
        </div>
        {p.focus && pop !== "focus" && (
          <button className="floating" onClick={() => show({ kind: "focus" })}>
            <Timer />
            {timerText(p.focus, now)}
          </button>
        )}
        {pop === "editor" ? (
          <Editor key={overlay.item.id} item={overlay.item} tab={overlay.tab} />
        ) : pop === "quick" || pop === "search" ? (
          <CommandBox key={pop} search={pop === "search"} />
        ) : pop === "focus" ? (
          <Focus task={overlay.task} />
        ) : pop === "alerts" ? (
          modal(
            <>
              <h2>Notifications</h2>
              {alerts.map((i) => (
                <Row key={i.id} i={i} />
              ))}
              {!alerts.length && (
                <Empty>
                  No overdue tasks, follow-ups or events starting in the next 30
                  minutes.
                </Empty>
              )}
            </>,
            close,
          )
        ) : pop === "custom" ? (
          <Customize />
        ) : null}
        {msg && (
          <div className="toast">
            <CircleCheck />
            {msg} {prev && <button onClick={back}>Undo</button>}
          </div>
        )}
      </div>
    </C.Provider>
  );
}
function Sidebar() {
  const { p, page, go, prefs, live, of, open, saving, thin } = use();
  const featured = live.filter((i) => i.pin);
  return (
    <aside>
      <div className="brand" onClick={() => go("Overview")}>
        <img src="/orbit.svg" />
        <b>Orbit</b>
      </div>
      <div className="sideScroll">
        {Object.entries(groups).map(([g, links]) => (
          <div key={g} className="navGroup">
            {g && (
              <button
                className="groupname"
                onClick={() =>
                  prefs({
                    collapsed: p.collapsed.includes(g)
                      ? p.collapsed.filter((x) => x !== g)
                      : [...p.collapsed, g],
                  })
                }
              >
                {g}
                {p.collapsed.includes(g) ? <ChevronRight /> : <ChevronDown />}
              </button>
            )}
            {(!p.collapsed.includes(g) || (innerWidth > 800 && thin)) &&
              links
                .filter((k) => !p.hidden.includes(k))
                .map((k) => (
                  <button
                    key={k}
                    title={k}
                    className={"nav " + (k === page ? "selected" : "")}
                    onClick={() => go(k)}
                  >
                    <Icon name={k} />
                    <span>{k}</span>
                    {k === "Inbox" &&
                      !!of("Tasks").filter((i) => i.status === "Inbox")
                        .length && (
                        <kbd>
                          {
                            of("Tasks").filter((i) => i.status === "Inbox")
                              .length
                          }
                        </kbd>
                      )}
                  </button>
                ))}
          </div>
        ))}
        {featured.length > 0 && (
          <>
            <button className="groupname" onClick={() => go("Favorites")}>
              Favorites
            </button>
            {featured.map((i) => (
              <button
                key={i.id}
                title={i.title}
                className="nav"
                onClick={() => open(i)}
              >
                <Star />
                <span className="ell">{i.title}</span>
              </button>
            ))}
          </>
        )}
      </div>
      <div className="profile">
        <button title="Workspace settings" onClick={() => go("Settings")}>
          <span className="avatar" />
          <span className="profileText">
            <b className="ell">{p.name || p.workspace}</b>
            <small>{saving === "Saved" ? "Cloud synced" : saving}</small>
          </span>
        </button>
        <Btn title="Settings" icon={Gear} click={() => go("Settings")} />
      </div>
    </aside>
  );
}
function Row({ i, extra = false, hide = false }: any) {
  const { open, complete, get, put, show } = use(),
    project = get(i.project),
    box = ["Tasks", "Milestones", "Calendar", "Learning"].includes(i.kind);
  const tag =
    i.kind === "Finances"
      ? money(i.amount * i.rate)
      : i.kind === "Ideas"
        ? score(i) + "/100"
        : i.kind === "Time tracking"
          ? period(+i.minutes)
          : "";
  return (
    <div
      className={"row " + (done(i) && box ? "done" : "")}
      draggable
      onDragStart={(e) => e.dataTransfer.setData("text/plain", i.id)}
      onContextMenu={(e) => {
        e.preventDefault();
        show({ kind: "editor", item: i });
      }}
    >
      {box ? (
        <button
          className="circle"
          title={done(i) ? "Reopen" : "Complete " + i.title}
          onClick={() => complete(i)}
        >
          {done(i) && <Check />}
        </button>
      ) : (
        <Badge item={i} small />
      )}
      <button className="rowBody" onClick={() => open(i)}>
        <span className="rowTitle">{i.title}</span>
        {extra && (
          <small className="meta">
            {[
              i.status,
              i.category,
              i.date && fmt(i.date),
              i.time && am(i.time),
              tag,
            ]
              .filter(Boolean)
              .join("  ·  ")}
          </small>
        )}
      </button>
      {i.pin && <Star className="pin" />}
      {project && !hide && (
        <button className="projectTag" onClick={() => open(project)}>
          <Badge item={project} small />
          <span>{project.title}</span>
        </button>
      )}
      {i.kind === "Tasks" ? (
        <button
          className={"flag " + i.priority}
          title={"Priority: " + i.priority + " · click to change"}
          onClick={() =>
            put({
              ...i,
              priority:
                options.priority[
                  (options.priority.indexOf(i.priority) + 1) %
                    options.priority.length
                ],
            })
          }
        >
          <Flag />
        </button>
      ) : (
        <Btn
          title={"Open " + i.title}
          icon={ChevronRight}
          click={() => open(i)}
        />
      )}
    </div>
  );
}
function ProjectCard({ i }: any) {
  const { progress, open, edit, of } = use(),
    n = progress(i),
    count = of("Tasks").filter((t) => t.project === i.id);
  return (
    <div className="projectCard panel" onClick={() => open(i)}>
      <div className="line">
        <Badge item={i} />
        <button
          className="strong ell"
          onClick={(e) => {
            e.stopPropagation();
            open(i);
          }}
        >
          {i.title}
        </button>
        <span className="grow" />
        <Btn
          icon={Ellipsis}
          title={"Edit " + i.title}
          click={(e) => {
            e.stopPropagation();
            edit(i);
          }}
        />
      </div>
      <div className="line subline">
        <span>
          {count.length
            ? count.filter(done).length + " of " + count.length + " tasks"
            : i.status}
        </span>
        <b>{n}%</b>
      </div>
      <Bar n={n} c={colors[i.color]} />
    </div>
  );
}
function Goal({ i }: any) {
  const { live, open, today } = use(),
    scope = live.filter(
      (t) =>
        (!i.business || i.business === t.business) &&
        (!i.start || (t.finished || t.date) >= i.start) &&
        (!i.date || (t.finished || t.date) <= i.date),
    ),
    v =
      i.metric === "Collected revenue"
        ? calc(scope, "Revenue")
        : i.metric === "Completed tasks"
          ? scope.filter((t) => t.kind === "Tasks" && t.status === "Completed")
              .length
          : i.metric === "Focus hours"
            ? scope
                .filter(
                  (t) =>
                    t.kind === "Time tracking" && t.status === "Deep focus",
                )
                .reduce((s, t) => s + Number(t.minutes), 0) / 60
            : +i.current || 0;
  const show = (n: number) =>
    i.metric === "Collected revenue"
      ? money(n)
      : Number(n.toFixed(2)).toLocaleString();
  return (
    <button className="goal panel" onClick={() => open(i)}>
      <div className="line">
        <Target />
        {i.title}
        <span className="grow" />
        <ArrowUpRight />
      </div>
      <div className="line subline">
        {show(v)} / {show(+i.target)}
        <span className="grow" />
        {+((100 * v) / (+i.target || 1)).toFixed(2)}%
      </div>
      <Bar n={(100 * v) / (+i.target || 1)} />
      {i.date && (
        <small style={{ display: "block", marginTop: 13 }}>
          {i.date < today
            ? "Ended " + fmt(i.date)
            : Math.round((+dateObj(i.date) - +dateObj(today)) / 86400000) +
              1 +
              " days left"}{" "}
          · {show(Math.max(0, i.target - v))} remaining
          {i.date >= today && i.metric === "Collected revenue"
            ? " · " +
              money(
                Math.max(0, i.target - v) /
                  (1 +
                    Math.round(
                      (+dateObj(i.date) - +dateObj(today)) / 86400000,
                    )),
              ) +
              " / day"
            : ""}
        </small>
      )}
    </button>
  );
}
function Habits({ list }: any) {
  const { today, put, edit } = use();
  return (
    <div className="panel pad">
      {list.map((i) => (
        <div key={i.id} className="habit">
          <button className="rowBody" onClick={() => edit(i)}>
            {i.title}
            <small className="meta">
              {
                (i.log || []).filter((d) => d >= add(today, -6) && d <= today)
                  .length
              }{" "}
              / {i.target} this week
            </small>
          </button>
          {Array.from({ length: 7 }, (_, j) => add(today, j - 6)).map((d) => (
            <button
              key={d}
              className={i.log?.includes(d) ? "hit" : ""}
              title={d}
              onClick={() =>
                put({
                  ...i,
                  log: i.log?.includes(d)
                    ? i.log.filter((x) => x !== d)
                    : [...(i.log || []), d],
                })
              }
            >
              {i.log?.includes(d) ? <Check /> : fmt(d, { weekday: "narrow" })}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
function Schedule({ day }: any) {
  const { agenda, open, create } = use(),
    a = agenda(day).filter((i) => !done(i));
  return (
    <div className="schedule">
      {a.map((i) => (
        <button
          className="slot"
          key={i.id}
          onClick={() => open(i)}
          style={{ "--c": colors[i.color] || colors.Blue } as any}
        >
          <small>{am(i.time)}</small>
          <i />
          <span className="ell">{i.title}</span>
          <small>{period(+i.minutes)}</small>
        </button>
      ))}
      {!a.length && <Empty>No remaining events</Empty>}
      <button
        className="addline"
        onClick={() => create("Calendar", { date: day })}
      >
        <Plus />
        Add event
      </button>
    </div>
  );
}
function Home() {
  const { of, today, time, go, create, show, p } = use(),
    h = +time.slice(0, 2),
    D = h < 6 || h >= 18 ? Moon : h < 12 ? Sunrise : h < 16 ? Sun : Sunset;
  const tasks = of("Tasks")
    .filter(
      (i) =>
        i.date === today && i.status !== "Cancelled" && i.status !== "Inbox",
    )
    .sort(
      (a, b) => Number(done(a)) - Number(done(b)) || priority(a) - priority(b),
    );
  const projects = of("Projects").filter(
    (i) => !done(i) && i.status !== "On hold",
  );
  const nodes = {
    Priorities: (
      <div className="panel work">
        <div className="panelhead">
          <CheckSquare2 />
          <h3>Today’s priorities</h3>
          <span className="counter">
            {tasks.filter(done).length}/{tasks.length}
          </span>
          <span className="grow" />
          <Btn
            icon={ArrowUpRight}
            title="Open today"
            click={() => go("Today")}
          />
        </div>
        <div className="rows">
          {tasks.slice(0, 5).map((i) => (
            <Row key={i.id} i={i} />
          ))}
          {!tasks.length && <Empty>Set a priority for today</Empty>}
        </div>
        <button className="addline" onClick={() => create("Tasks")}>
          <Plus />
          Add task
        </button>
      </div>
    ),
    Schedule: (
      <div className="panel plan">
        <div className="panelhead">
          <CalendarDays />
          <h3>Schedule</h3>
          <span className="grow" />
          <Btn
            icon={ArrowUpRight}
            title="Open calendar"
            click={() => go("Calendar")}
          />
        </div>
        <Schedule day={today} />
      </div>
    ),
    Projects: (
      <section>
        <div className="sectionTitle">
          <h3>Active projects</h3>
          <button onClick={() => go("Projects")}>
            View all <ArrowRight />
          </button>
        </div>
        <div className="cards">
          {projects.slice(0, 3).map((i) => (
            <ProjectCard i={i} key={i.id} />
          ))}
          {!projects.length && (
            <button className="addline" onClick={() => create("Projects")}>
              <Plus />
              New project
            </button>
          )}
        </div>
      </section>
    ),
    Goals: (
      <section>
        <div className="sectionTitle">
          <h3>Goals</h3>
          <Btn icon={Plus} title="New goal" click={() => create("Goals")} />
        </div>
        {of("Goals").map((i) => (
          <Goal i={i} key={i.id} />
        ))}
      </section>
    ),
    Habits: (
      <section>
        <div className="sectionTitle">
          <h3>Habits</h3>
          <Btn icon={Plus} title="New habit" click={() => create("Habits")} />
        </div>
        {!!of("Habits").length && <Habits list={of("Habits")} />}
      </section>
    ),
  };
  return (
    <>
      <div className="hero">
        <div className="date">
          <D />
          {fmt(today, { weekday: "long", month: "long", day: "numeric" })}
        </div>
        <h1>
          Good {h < 12 ? "morning" : h < 18 ? "afternoon" : "evening"}
          {p.name ? ", " + p.name : ""}
        </h1>
        <button className="focusStart" onClick={() => show({ kind: "focus" })}>
          <Play fill="currentColor" />{" "}
          {p.focus ? "Resume focus" : "Start focus"}
        </button>
        <Btn
          icon={SlidersHorizontal}
          title="Customize overview"
          cls="custom"
          click={() => show({ kind: "custom" })}
        />
      </div>
      <div className="dashboard">
        {p.widgets.map((w) => (
          <div className={"widget " + w} key={w}>
            {nodes[w]}
          </div>
        ))}
      </div>
    </>
  );
}
function Customize() {
  const { p, prefs, close } = use();
  const all = [
    ...p.widgets,
    ...defaults.widgets.filter((x) => !p.widgets.includes(x)),
  ];
  return modal(
    <>
      <h2>Customize overview</h2>
      {all.map((x, j) => (
        <div className="row" key={x}>
          <input
            type="checkbox"
            checked={p.widgets.includes(x)}
            onChange={(e) =>
              prefs({
                widgets: e.target.checked
                  ? [...p.widgets, x]
                  : p.widgets.filter((k) => k !== x),
              })
            }
          />
          {x}
          <span className="grow" />
          {j > 0 && p.widgets.includes(x) && (
            <Btn
              icon={ArrowUp}
              title="Move up"
              click={() => {
                let a = [...p.widgets];
                a.splice(j, 1);
                a.splice(j - 1, 0, x);
                prefs({ widgets: a });
              }}
            />
          )}
        </div>
      ))}
      <button className="primary" onClick={close}>
        Done
      </button>
    </>,
    close,
  );
}
function Editor({ item, tab }: any) {
  const {
      get,
      live,
      close,
      of,
      del,
      put,
      edit,
      today,
      collision,
      p,
      show,
      open,
    } = use(),
    exists = !!get(item.id),
    k = item.kind;

  const [i, set] = state<any>(item),
    [view, change] = state(tab),
    [error, warn] = state("");
  const draftKey = "orbit.draft." + workspaceId + "." + (exists ? item.id : k);
  const [recover, R] = state(() => {
    try {
      return JSON.parse(sessionStorage.getItem(draftKey) || "null");
    } catch {
      return null;
    }
  });
  const clearDraft = () => {
    sessionStorage.removeItem(draftKey);
    R(null);
  };
  const patch = (v: any) => {
    set({ ...i, ...v });
    warn("");
  };
  const dirty = JSON.stringify(i) !== JSON.stringify(item);
  effect(() => {
    if (dirty) {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(i));
      } catch {
        warn("Browser draft storage full. Save changes to keep them.");
      }
    }
  }, [i]);
  const cancel = () => {
    if (!dirty) return close();
    if (confirm("Discard unsaved changes?")) {
      clearDraft();
      close();
    }
  };
  effect(() => {
    const esc = (e: any) => {
      if (e.key === "Escape") cancel();
    };
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  });
  const f = fields(k),
    isDoc = [
      "Documents",
      "Research",
      "Journal",
      "Templates",
      "Reviews",
    ].includes(k);
  function field(name: string) {
    const label =
        labels[name] ||
        (name === "date" &&
        [
          "Calendar",
          "Time tracking",
          "Journal",
          "Activities",
          "Finances",
        ].includes(k)
          ? "Date"
          : cap(name)),
      numeric = numberKeys.includes(name);
    const type = ["date", "start"].includes(name)
      ? "date"
      : name === "time"
        ? "time"
        : numeric
          ? "number"
          : name === "url"
            ? "url"
            : name === "email"
              ? "email"
              : "text";
    let opts =
      options[name] ||
      (name === "status"
        ? pick(kinds[k][1])
        : relations[name]
          ? live.filter(
              (t) => pick(relations[name]).includes(t.kind) && t.id !== i.id,
            )
          : null);
    const update = (v: string) =>
      patch({
        [name]: v,
        ...(name === "currency" ? { rate: v === "USD" ? 1 : "" } : {}),
      });
    const required =
      ["minutes", "target", "amount", "rate"].includes(name) ||
      (name === "date" &&
        ["Calendar", "Finances", "Time tracking"].includes(k));
    if (name === "rate" && i.currency === "USD") return null;
    return (
      <label key={name} className={longKeys.includes(name) ? "wide" : ""}>
        {label}
        {ratings.includes(name) ? " / 10" : ""}
        {opts ? (
          <Select
            value={i[name]}
            opts={opts}
            on={update}
            empty={relations[name] ? "Unlinked" : undefined}
          />
        ) : longKeys.includes(name) ? (
          <textarea
            rows={3}
            value={i[name] || ""}
            onChange={(e) => update(e.target.value)}
          />
        ) : (
          <input
            type={type}
            required={required}
            min={
              numeric
                ? name === "rate"
                  ? 0.00000001
                  : name === "amount" || k === "Time tracking"
                    ? 0.01
                    : required
                      ? 1
                      : 0
                : undefined
            }
            max={
              ratings.includes(name)
                ? 10
                : name === "progress"
                  ? 100
                  : name === "minutes"
                    ? 1440
                    : undefined
            }
            step={name === "minutes" && k !== "Time tracking" ? 1 : "any"}
            placeholder={name === "url" ? "https://" : ""}
            value={i[name] ?? ""}
            onChange={(e) => update(e.target.value)}
          />
        )}
      </label>
    );
  }
  function save(e: any) {
    e.preventDefault();
    if (!i.title.trim()) return warn("Enter a title.");
    if (i.start && i.date && i.date < i.start)
      return warn("The deadline precedes the start date.");
    if (i.repeat && i.repeat !== "Never" && !i.date)
      return warn("Set a date for repeat scheduling.");
    if (i.time && (!i.date || minute(i.time) + +i.minutes > 1440))
      return warn("Add a date and keep the time block within one day.");
    if (
      k === "Projects" &&
      !exists &&
      of(k).filter((t) => !done(t) && t.status !== "On hold").length >=
        p.limit &&
      !confirm(
        "Active project limit reached. What commitment will this replace? Continue only if you have evidence and capacity.",
      )
    )
      return;
    if (
      k === "Activities" &&
      get(i.lead)?.permission === "Opted out" &&
      ["Message sent", "Follow-up"].includes(i.status)
    )
      return warn("This contact opted out.");
    if (i.dependency) {
      let seen = new Set([i.id]),
        t = i;
      while (t?.dependency) {
        if (seen.has(t.dependency)) return warn("Circular dependency.");
        seen.add(t.dependency);
        t = get(t.dependency);
      }
    }
    const clash = collision(i);
    if (clash && !confirm("Overlaps “" + clash.title + "”. Keep both?")) return;
    let history = i.history || [];
    if (item.notes && item.notes !== i.notes)
      history = [{ date: Date.now(), notes: item.notes }, ...history].slice(
        0,
        10,
      );
    clearDraft();
    put(
      { ...i, title: i.title.trim(), history },
      exists ? "Changes saved" : cap(kinds[k][0]) + " added",
    );
    close();
  }
  const links = live.filter(
    (t) =>
      t.id !== i.id &&
      (t.related?.includes(i.id) ||
        i.related?.includes(t.id) ||
        Object.keys(relations).some((r) => t[r] === i.id || i[r] === t.id)),
  );
  const note = (
    <NoteEditor
      long={isDoc}
      value={i.notes || ""}
      set={(notes) => patch({ notes })}
    />
  );
  function convert(to: string) {
    if (dirty)
      return warn("Save your changes before creating a linked record.");
    const body = [
      i.notes,
      ...f
        .filter((x) => i[x] && !relations[x])
        .map((x) => "**" + cap(x) + "** " + i[x]),
    ]
      .filter(Boolean)
      .join("\n\n");
    edit(
      fresh(to, today, {
        title: i.title,
        related: exists ? [i.id] : [],
        notes: body,
        project: k === "Projects" ? i.id : i.project,
        url: i.url,
      }),
    );
  }
  return modal(
    <form onSubmit={save} className="editform">
      <div className="line">
        <Icon name={k} />
        <b>
          {exists ? "Edit" : "New"} {kinds[k][0]}
        </b>
        <span className="grow" />
        <Btn
          icon={Star}
          title={i.pin ? "Unpin" : "Favorite"}
          cls={i.pin ? "gold" : ""}
          click={() => patch({ pin: !i.pin })}
        />
        <Btn icon={X} title="Close" click={cancel} />
      </div>
      {recover && !dirty && (
        <div className="line">
          <small>Unsaved draft available</small>
          <button
            type="button"
            onClick={() => {
              set({ ...recover, id: item.id });
              R(null);
            }}
          >
            Restore
          </button>
          <button type="button" onClick={clearDraft}>
            Discard
          </button>
        </div>
      )}
      <input
        className="titleInput"
        autoFocus
        value={i.title}
        placeholder={cap(kinds[k][0]) + " title"}
        onChange={(e) => patch({ title: e.target.value })}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            save(e);
          }
        }}
      />
      <div className="tabs">
        {["Details", "Notes", "Links", "Preview"].map((x) => (
          <button
            key={x}
            type="button"
            onClick={() => change(x)}
            className={x === view ? "current" : ""}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="editbody">
        <div
          className="formgrid"
          style={{ display: view === "Details" ? "grid" : "none" }}
        >
          {field("status")}
          {f.map(field)}
          {k === "Ideas" && <b>Weighted score {score(i)} / 100</b>}
          {i.repeat && i.repeat !== "Never" && (
            <small className="wide">
              Completing this occurrence creates the next one.
            </small>
          )}
          {i.steps && (
            <div className="wide">
              {i.steps
                .split("\n")
                .filter(Boolean)
                .map((x) => (
                  <label className="check" key={x}>
                    <input
                      type="checkbox"
                      checked={!!i.checks?.includes(x)}
                      onChange={(e) =>
                        patch({
                          checks: e.target.checked
                            ? [...(i.checks || []), x]
                            : i.checks.filter((a) => a !== x),
                        })
                      }
                    />
                    {x}
                  </label>
                ))}
            </div>
          )}
          {note}
          <label className="wide">
            Tags
            <input
              placeholder="Comma separated"
              value={i.tags || ""}
              onChange={(e) => patch({ tags: e.target.value })}
            />
          </label>
          <div className="wide">
            {(i.custom || []).map((entry, j) => (
              <div className="line extra" key={j}>
                <input
                  placeholder="Field name"
                  value={entry.name}
                  onChange={(e) =>
                    patch({
                      custom: i.custom.map((x, n) =>
                        n === j ? { ...x, name: e.target.value } : x,
                      ),
                    })
                  }
                />
                <input
                  placeholder="Value"
                  value={entry.value}
                  onChange={(e) =>
                    patch({
                      custom: i.custom.map((x, n) =>
                        n === j ? { ...x, value: e.target.value } : x,
                      ),
                    })
                  }
                />
                <Btn
                  title="Remove field"
                  icon={X}
                  click={() =>
                    patch({ custom: i.custom.filter((x, n) => n !== j) })
                  }
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                patch({
                  custom: [...(i.custom || []), { name: "", value: "" }],
                })
              }
            >
              <Plus />
              Custom field
            </button>
          </div>
        </div>
        {view === "Notes" && (
          <>
            {note}
            <div className="line">
              <button
                type="button"
                className="secondary"
                onClick={() =>
                  download(
                    "Orbit.md",
                    "# " + i.title + "\n\n" + (i.notes || ""),
                  )
                }
              >
                Export Markdown
              </button>
              <label className="upload">
                Import text
                <input
                  hidden
                  type="file"
                  accept=".txt,.md"
                  onChange={async (e) => {
                    let file = e.target.files?.[0];
                    if (file && file.size < 300000)
                      patch({ notes: await file.text() });
                  }}
                />
              </label>
            </div>
            {(i.history || []).map((h) => (
              <button
                type="button"
                key={h.date}
                className="row"
                onClick={() => patch({ notes: h.notes })}
              >
                Restore notes from {new Date(h.date).toLocaleString()}
              </button>
            ))}
          </>
        )}
        {view === "Links" && (
          <>
            <h3>Linked records</h3>
            {links.map((t) => (
              <div key={t.id} className="row">
                <Icon name={t.kind} />
                <button
                  type="button"
                  className="rowBody"
                  onClick={() => (dirty ? warn("Save first.") : open(t))}
                >
                  {t.title}
                </button>
                {i.related?.includes(t.id) && (
                  <Btn
                    title="Unlink"
                    icon={X}
                    click={() =>
                      patch({ related: i.related.filter((x) => x !== t.id) })
                    }
                  />
                )}
              </div>
            ))}
            <Select
              empty="Link another record…"
              opts={live.filter((t) => t.id !== i.id && !links.includes(t))}
              value=""
              on={(x) => x && patch({ related: [...(i.related || []), x] })}
            />
            <h3>Attachment</h3>
            <input
              type="file"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                if (file.size > 750000)
                  return warn("Use a file smaller than 750 KB or add a URL.");
                let r = new FileReader();
                r.onload = () => patch({ file: r.result, fileName: file.name });
                r.readAsDataURL(file);
              }}
            />
            {i.file && (
              <div className="line">
                <a download={i.fileName} href={i.file}>
                  {i.fileName}
                </a>
                <Btn
                  icon={X}
                  title="Remove attachment"
                  click={() => patch({ file: null })}
                />
              </div>
            )}
          </>
        )}
        {view === "Preview" && (
          <>
            <h2>{i.title}</h2>
            {validURL(i.url) && (
              <a href={i.url} target="_blank" rel="noreferrer">
                {i.url}
              </a>
            )}
            {f.map((n) =>
              i[n] && n !== "url" ? (
                <p key={n}>
                  <small>{labels[n] || cap(n)}</small>
                  <br />
                  {get(i[n])?.title || i[n]}
                </p>
              ) : null,
            )}
            {(i.custom || []).map((t, j) => (
              <p key={j}>
                <small>{t.name}</small>
                <br />
                {t.value}
              </p>
            ))}
            <Md text={i.notes} />
          </>
        )}
      </div>
      {error && <p className="warn">{error}</p>}
      <div className="line foot">
        {exists && (
          <>
            <Btn
              title="Move to trash"
              icon={Trash2}
              click={() => {
                clearDraft();
                del(i);
              }}
            />
            <Btn
              title="Duplicate"
              icon={Copy}
              click={() =>
                dirty
                  ? warn("Save changes before duplicating.")
                  : edit({
                      ...i,
                      id: id(),
                      title: i.title + " copy",
                      starter: false,
                    })
              }
            />
          </>
        )}
        {k === "Tasks" && exists && (
          <Btn
            icon={Play}
            title="Focus on task"
            click={() =>
              dirty
                ? warn("Save your task first.")
                : show({ kind: "focus", task: i.id })
            }
          />
        )}
        {exists && (
          <select
            aria-label="Create linked item"
            value=""
            onChange={(e) => convert(e.target.value)}
          >
            <option value="" disabled>
              Convert to…
            </option>
            {Object.keys(kinds).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        )}
        <span className="grow" />
        <button type="submit" className="primary">
          {exists ? "Save changes" : "Create " + kinds[k][0]}
        </button>
      </div>
    </form>,
    cancel,
    "drawer",
  );
}
function CommandBox({ search }: any) {
  const { live, open, go, create, show, close, today, page, put } = use(),
    [q, Q] = state(""),
    [index, idx] = state(0),
    [k, K] = state(page === "Inbox" ? "Tasks" : kinds[page] ? page : "Tasks");
  const actions = [
    ...pages.map((x) => ({ name: x, icon: x, run: () => go(x) })),
    ...Object.keys(kinds).map((x) => ({
      name: "New " + kinds[x][0],
      icon: x,
      run: () => create(x),
    })),
    {
      name: "Start focus session",
      icon: "Focus",
      run: () => show({ kind: "focus" }),
    },
  ];
  const found = [
    ...live
      .slice()
      .sort((a, b) => b.updated - a.updated)
      .map((i) => ({
        name: i.title,
        desc: [
          i.kind,
          i.notes,
          i.tags,
          i.category,
          i.findings,
          i.sources,
          i.prompt,
        ].join(" "),
        icon: i.kind,
        run: () => open(i),
      })),
    ...actions,
  ];
  const terms = q.toLowerCase().trim().split(/\s+/);
  const matches = found
    .filter((i) =>
      terms.every((t) =>
        (i.name + " " + (i.desc || "")).toLowerCase().includes(t),
      ),
    )
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase() === q.toLowerCase()) -
        Number(a.name.toLowerCase() === q.toLowerCase()),
    )
    .slice(0, q ? 30 : 9);
  const parsed = () => {
    let title = q.trim(),
      data: any = {};
    if (k === "Tasks" || k === "Calendar") {
      let match = title.match(/\b(?:at )?(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/i);
      if (match && +match[1] <= 12) {
        data.time = clock(
          ((+match[1] % 12) + (match[3].toLowerCase() === "pm" ? 12 : 0)) * 60 +
            Number(match[2] || 0),
        );
        title = title.replace(match[0], "");
      }
      if (/\btomorrow\b/i.test(title)) {
        data.date = add(today, 1);
        title = title.replace(/\btomorrow\b/i, "");
      } else if (page === "Inbox" && k === "Tasks")
        Object.assign(data, { date: "", status: "Inbox" });
    }
    return { ...data, title: title.trim() };
  };
  const enter = () => {
    if (search) {
      matches[index]?.run();
      return;
    }
    const d = parsed();
    if (
      !d.title ||
      !["Tasks", "Ideas", "Documents", "Research"].includes(k) ||
      d.time
    )
      return create(k, d);
    put(fresh(k, today, d), "Added to " + k);
    close();
  };
  return modal(
    <>
      <div className="line bigInput">
        {search ? <Search /> : <Plus />}
        <input
          autoFocus
          placeholder={
            search ? "Search Orbit or jump to…" : "What’s on your mind?"
          }
          value={q}
          onChange={(e) => {
            Q(e.target.value);
            idx(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") enter();
            if (e.key === "ArrowDown")
              idx(Math.min(matches.length - 1, index + 1));
            if (e.key === "ArrowUp") idx(Math.max(0, index - 1));
          }}
        />
        <Btn title="Close" icon={X} click={close} />
      </div>
      {search ? (
        <div className="suggest">
          {!q && <small>Recent items</small>}
          {matches.map((m, j) => (
            <button
              className={"line " + (index === j ? "on" : "")}
              ref={(el) => {
                if (index === j) el?.scrollIntoView({ block: "nearest" });
              }}
              key={j}
              onMouseMove={() => idx(j)}
              onClick={m.run}
            >
              <Icon name={m.icon} />
              <span className="ell">{m.name}</span>
              <span className="grow" />
              <small>{m.icon}</small>
            </button>
          ))}
          {!matches.length && (
            <button onClick={() => create("Tasks", { title: q })}>
              Create task “{q}”
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="chips">
            {[
              "Tasks",
              "Calendar",
              "Projects",
              "Research",
              "Ideas",
              "Lab",
              "Documents",
            ].map((x) => (
              <button
                key={x}
                className={x === k ? "on" : ""}
                onClick={() => K(x)}
              >
                <Icon name={x} />
                {cap(kinds[x][0])}
              </button>
            ))}
          </div>
          <div className="line">
            <Select opts={Object.keys(kinds)} value={k} on={K} />
            <span className="grow" />
            <button onClick={() => create(k, parsed())}>Details</button>
            <button className="primary" onClick={enter}>
              Continue <CornerDownLeft />
            </button>
          </div>
        </>
      )}
    </>,
    close,
    "palette",
  );
}
function timerText(f: any, now: number) {
  let n = Math.max(
    0,
    Math.ceil((f.remain - (f.since ? now - f.since : 0)) / 1000),
  );
  return (
    String(Math.floor(n / 60)).padStart(2, "0") +
    ":" +
    String(n % 60).padStart(2, "0")
  );
}
function Focus({ task }: any) {
  const { p, prefs, of, get, put, today, close, now } = use(),
    f = p.focus,
    [t, T] = state(f?.task || task || ""),
    [minutes, M] = state(25),
    [note, N] = state(""),
    [title, H] = state("Deep work"),
    [finish, F] = state(false);
  const left = f ? Math.max(0, f.remain - (f.since ? now - f.since : 0)) : 0;
  const stop = () => {
    const i = get(f.task);
    put(
      fresh("Time tracking", today, {
        title: i?.title || f.title,
        status: "Deep focus",
        task: f.task,
        project: i?.project,
        category: i?.category,
        minutes: Math.round((f.total - left) / 600) / 100,
        notes: note,
      }),
      "Session logged",
      { focus: null },
    );
    close();
  };
  return modal(
    <div className="focus">
      <div className="line">
        <Timer />
        Focus session
        <span className="grow" />
        <Btn title="Minimize" icon={X} click={close} />
      </div>
      {f ? (
        <>
          <h2>{get(f.task)?.title || f.title}</h2>
          <div className="digits">{timerText(f, now)}</div>
          <Bar n={100 * (1 - left / f.total)} />
          {finish || !left ? (
            <>
              <textarea
                value={note}
                onChange={(e) => N(e.target.value)}
                placeholder="What did you finish? What comes next?"
              />
              <button className="primary" onClick={stop}>
                Save session
              </button>
            </>
          ) : (
            <div className="line">
              <button
                className="primary"
                onClick={() =>
                  prefs({
                    focus: {
                      ...f,
                      remain: left,
                      since: f.since ? 0 : Date.now(),
                    },
                  })
                }
              >
                {f.since ? "Pause" : "Resume"}
              </button>
              <button
                onClick={() => {
                  prefs({ focus: { ...f, remain: left, since: 0 } });
                  F(true);
                }}
              >
                Finish
              </button>
            </div>
          )}
          <button
            onClick={() => {
              if (confirm("Discard this session?")) {
                prefs({ focus: null });
                close();
              }
            }}
          >
            Discard
          </button>
        </>
      ) : (
        <>
          <Select
            value={t}
            on={T}
            empty="Independent focus session"
            opts={of("Tasks").filter((i) => !done(i))}
          />
          {!t && <input value={title} onChange={(e) => H(e.target.value)} />}
          <Seg opts={[15, 25, 45, 60, 90]} v={minutes} set={M} />
          <label>
            Minutes
            <input
              type="number"
              min="1"
              max="720"
              value={minutes}
              onChange={(e) => M(+e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={
              !Number.isInteger(minutes) || minutes < 1 || minutes > 720
            }
            onClick={() =>
              prefs({
                focus: {
                  task: t,
                  title,
                  remain: minutes * 60000,
                  total: minutes * 60000,
                  since: Date.now(),
                },
              })
            }
          >
            <Play />
            Start timer
          </button>
        </>
      )}
    </div>,
    close,
  );
}
function Collection() {
  const {
    page,
    db,
    put,
    get,
    p,
    prefs,
    of,
    live,
    edit,
    open,
    today,
    show,
    create,
    write,
    go,
  } = use();
  const k = ["Today", "Inbox"].includes(page) ? "Tasks" : page,
    config = kinds[k],
    trash = k === "Trash";
  const reading = [
      "Research",
      "Ideas",
      "Lab",
      "Documents",
      "Resources",
      "Learning",
      "Journal",
      "Reviews",
    ].includes(k),
    taskPage = k === "Tasks",
    [filter, F] = state(""),
    [v, V] = state(k === "CRM" ? "Board" : reading ? "Gallery" : "List"),
    [status, S] = state(""),
    [sort, O] = state(k === "Ideas" ? "Score" : "Default"),
    [selected, A] = state<string[]>([]),
    [project, P] = state("");
  const raw = trash
    ? db.items.filter(bin)
    : k === "Favorites"
      ? live.filter((i) => i.pin)
      : of(k);
  const items = raw.filter((i) =>
    page === "Today"
      ? i.date === today
      : page === "Inbox"
        ? i.status === "Inbox"
        : true,
  );
  const list = items.filter(
    (i) =>
      (!project || i.project === project) &&
      (!status ||
        i.status === status ||
        (status === "Overdue" && i.date && i.date < today && !done(i))) &&
      [i.title, i.notes, i.tags, i.category, i.email, i.folder]
        .join(" ")
        .toLowerCase()
        .includes(filter.toLowerCase()),
  );
  if (sort === "Date") list.sort(sortTime);
  if (sort === "Priority") list.sort((a, b) => priority(a) - priority(b));
  if (sort === "Score") list.sort((a, b) => score(b) - score(a));
  if (sort === "Recently updated") list.sort((a, b) => b.updated - a.updated);
  if (sort === "Default" && k === "Tasks")
    list.sort((a, b) => Number(done(a)) - Number(done(b)));
  const statuses = config ? pick(config[1]) : [];
  const views = p.views?.[page] || [];
  function saveView() {
    const title = prompt("Name this view")?.trim();
    if (!title) return;
    prefs({
      views: {
        ...p.views,
        [page]: [
          ...views.filter((t) => t.title !== title),
          { title, v, filter, status, project, sort },
        ],
      },
    });
  }
  const removeView = (title) =>
    prefs({
      views: { ...p.views, [page]: views.filter((t) => t.title !== title) },
    });
  function applyView(t) {
    V(t.v);
    F(t.filter);
    S(t.status);
    P(t.project);
    O(t.sort);
  }
  const addItem = (o = {}) =>
    create(k, {
      ...(page === "Inbox" ? { status: "Inbox", date: "" } : {}),
      ...(project ? { project } : {}),
      ...o,
    });
  const exportCsv = () => {
    const keys = ["title", "status", ...fields(k), "tags", "notes"];
    const esc = (v: any) =>
      '"' +
      String(v ?? "")
        .replace(/^[=+@-]/, "'$&")
        .replaceAll('"', '""') +
      '"';
    download(
      k + ".csv",
      [
        keys.join(","),
        ...list.map((i) => keys.map((x) => esc(i[x])).join(",")),
      ].join("\n"),
      "text/csv",
    );
  };
  const imported = async (e) => {
    let file = e.target.files?.[0];
    if (!file) return;
    const txt = await file.text();
    const data = [...txt.matchAll(/(?:^|,|\r?\n)("(?:[^"]|"")*"|[^",\r\n]*)/g)];
    let rows = [[]] as any;
    for (let m of data) {
      if (/^\r?\n/.test(m[0])) rows.push([]);
      rows.at(-1).push(m[1].replace(/^"|"$/g, "").replaceAll('""', '"'));
    }
    const keys = rows.shift().map((n) => n.trim().toLowerCase());
    const a = rows
      .map((r) =>
        Object.fromEntries(
          keys
            .map((key, j) => [key, r[j] || ""])
            .filter(([x]) =>
              ["title", "status", "tags", "notes", ...fields(k)].includes(x),
            ),
        ),
      )
      .filter((o) => o.title && (!o.status || statuses.includes(o.status)));
    if (!a.length) return alert("Include a title column and valid stages.");
    if (confirm("Import " + a.length + " records?"))
      put(
        a
          .filter((i) => !items.some((t) => i.email && i.email === t.email))
          .map((o) => fresh(k, today, o)),
        "Imported",
      );
    e.target.value = "";
  };
  return (
    <>
      <div className="heading">
        <div>
          <small>
            {page === "Today"
              ? fmt(today, { weekday: "long", month: "long", day: "numeric" })
              : p.workspace +
                " / " +
                (Object.keys(groups).find((g) => groups[g].includes(page)) ||
                  "Workspace")}
          </small>
          <h1>
            {page}
            <sup>{items.length}</sup>
          </h1>
        </div>
        <span className="grow" />
        {k === "Time tracking" && (
          <button className="secondary" onClick={() => show({ kind: "focus" })}>
            <Timer />
            Focus
          </button>
        )}
        {config && (
          <button className="primary" onClick={() => addItem()}>
            <Plus />
            New {config[0]}
          </button>
        )}
      </div>
      {[
        "Finances",
        "CRM",
        "Time tracking",
        "Lab",
        "Activities",
        "Businesses",
      ].includes(k) && <Stats kind={k} list={items} />}
      {k === "Today" && (
        <div className="line space">
          <button className="secondary" onClick={() => show({ kind: "focus" })}>
            <Play />
            Start focus
          </button>
          <button className="secondary" onClick={() => go("Calendar")}>
            <CalendarDays />
            Plan day
          </button>
        </div>
      )}
      <div className="filters">
        <div className="inputIcon">
          <Search />
          <input
            value={filter}
            onChange={(e) => F(e.target.value)}
            placeholder="Filter by keyword…"
          />
        </div>
        {!!config && (
          <>
            <Select
              value={status}
              on={S}
              empty="All statuses"
              opts={[...statuses, "Overdue"]}
            />
            {fields(k).includes("project") && (
              <Select
                value={project}
                on={P}
                empty="All projects"
                opts={of("Projects")}
              />
            )}
            <Select
              value={sort}
              on={O}
              opts={[
                "Default",
                "Date",
                "Recently updated",
                ...(k === "Tasks" ? ["Priority"] : []),
                ...(k === "Ideas" ? ["Score"] : []),
              ]}
            />
            <span className="grow" />
            <Seg
              v={v}
              set={V}
              opts={[
                ...(reading ? ["Gallery"] : []),
                "List",
                "Board",
                "Table",
                ...(taskPage ? ["Matrix"] : []),
                ...(["Lab", "Research", "Ideas"].includes(k)
                  ? ["Compare"]
                  : []),
              ]}
            />
            <Btn icon={BookmarkIcon} title="Save view" click={saveView} />
            <Btn icon={Download} title="Export CSV" click={exportCsv} />
            {k === "CRM" && (
              <label className="upload">
                Import CSV
                <input hidden type="file" accept=".csv" onChange={imported} />
              </label>
            )}
          </>
        )}
      </div>
      {!!views.length && (
        <div className="chips">
          {views.map((t) => (
            <span key={t.title} className="line">
              <button onClick={() => applyView(t)}>{t.title}</button>
              <Btn
                title="Remove view"
                icon={X}
                click={() => removeView(t.title)}
              />
            </span>
          ))}
        </div>
      )}
      {trash ? (
        <div className="panel pad">
          {list.map((i) => (
            <div className="row" key={i.id}>
              <Icon name={i.kind} />
              <span className="grow">{i.title}</span>
              <button onClick={() => put({ ...i, deleted: 0 }, "Restored")}>
                Restore
              </button>
              <Btn
                icon={Trash}
                title="Delete permanently"
                click={() => {
                  if (confirm("Permanently delete this record?"))
                    write(
                      { ...db, items: db.items.filter((t) => t.id !== i.id) },
                      "Deleted",
                    );
                }}
              />
            </div>
          ))}
        </div>
      ) : v === "Gallery" ? (
        <Gallery list={list} k={k} />
      ) : v === "Compare" ? (
        <Compare list={list} k={k} />
      ) : v === "Matrix" ? (
        <Matrix list={list} />
      ) : v === "Board" ? (
        <div className="board">
          {statuses.map((s) => (
            <div
              key={s}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                const t = get(e.dataTransfer.getData("text/plain"));
                if (t && t.kind === k)
                  put({ ...t, status: s }, "Moved to " + s);
              }}
            >
              <div className="line">
                <b>{s}</b>
                <small>{list.filter((i) => i.status === s).length}</small>
                <span className="grow" />
                <Btn
                  icon={Plus}
                  title={"New in " + s}
                  click={() => addItem({ status: s })}
                />
              </div>
              {list
                .filter((i) => i.status === s)
                .map((i) => (
                  <button
                    key={i.id}
                    className="boardItem"
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData("text/plain", i.id)
                    }
                    onClick={() => open(i)}
                  >
                    {i.title}
                    <small>
                      {[
                        i.date && fmt(i.date),
                        i.priority,
                        i.value && money(+i.value),
                        get(i.project)?.title,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </button>
                ))}
            </div>
          ))}
        </div>
      ) : v === "Table" ? (
        <>
          <div className="line space">
            {!!selected.length && (
              <>
                <span>{selected.length} selected</span>
                <Select
                  value=""
                  empty="Change status"
                  opts={statuses}
                  on={(x) => {
                    if (x)
                      put(
                        items
                          .filter((i) => selected.includes(i.id))
                          .map((i) => ({ ...i, status: x })),
                      );
                    A([]);
                  }}
                />
                <button
                  onClick={() => {
                    if (confirm("Move selected to trash?")) {
                      put(
                        items
                          .filter((i) => selected.includes(i.id))
                          .map((i) => ({ ...i, deleted: Date.now() })),
                        "Moved to trash",
                      );
                      A([]);
                    }
                  }}
                >
                  Trash
                </button>
              </>
            )}
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th></th>
                  {["Title", "Status", ...fields(k)].map((x) => (
                    <th key={x}>{labels[x] || cap(x)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selected.includes(i.id)}
                        onChange={(e) =>
                          A(
                            e.target.checked
                              ? [...selected, i.id]
                              : selected.filter((x) => x !== i.id),
                          )
                        }
                      />
                    </td>
                    <td>
                      <button onClick={() => edit(i)}>{i.title}</button>
                    </td>
                    <td>
                      <Select
                        value={i.status}
                        opts={statuses}
                        on={(x) => put({ ...i, status: x })}
                      />
                    </td>
                    {fields(k).map((x) => (
                      <td key={x}>{get(i[x])?.title || i[x]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : k === "Projects" ? (
        <div className="cards">
          {list.map((i) => (
            <ProjectCard key={i.id} i={i} />
          ))}
        </div>
      ) : k === "Goals" ? (
        list.map((i) => <Goal key={i.id} i={i} />)
      ) : k === "Habits" && list.length ? (
        <Habits list={list} />
      ) : (
        <div className="panel pad">
          {list.map((i) => (
            <div key={i.id} className="withActions">
              <Row i={i} extra />
              {k === "Templates" && (
                <button
                  className="secondary"
                  onClick={() =>
                    create(i.type, { notes: i.notes, title: i.title })
                  }
                >
                  Use
                </button>
              )}
              {k === "Resources" && validURL(i.url) && (
                <a href={i.url} target="_blank" rel="noreferrer">
                  <ExternalLink />
                </a>
              )}
              {k === "Resources" && i.prompt && (
                <Btn
                  icon={Copy}
                  title="Copy prompt"
                  click={() => navigator.clipboard.writeText(i.prompt)}
                />
              )}
            </div>
          ))}
        </div>
      )}
      {!list.length && v !== "Board" && (
        <Empty>
          {items.length ? (
            "No matching entries."
          ) : trash ? (
            "Trash is empty."
          ) : k === "Favorites" ? (
            "Use the star on any record to pin it."
          ) : (
            <button onClick={() => addItem()}>
              <Plus /> Add your first {config[0]}
            </button>
          )}
        </Empty>
      )}
      {k === "Finances" && <Forecast />}
    </>
  );
}
function Detail() {
  const { current: i, live, create, edit, page, progress, get } = use();
  const [tab, T] = state(page === "Roadmaps" ? "Milestones" : "Overview");
  const key =
    page === "Projects"
      ? "project"
      : page === "Roadmaps"
        ? "roadmap"
        : "business";
  const children = live.filter(
    (t) =>
      t[key] === i.id ||
      t.related?.includes(i.id) ||
      i.related?.includes(t.id) ||
      (key === "business" && get(t.project)?.business === i.id),
  );
  const opts = [
    "Overview",
    ...new Set([
      ...Object.keys(kinds).filter((x) => fields(x).includes(key)),
      ...children.map((t) => t.kind),
    ]),
  ];
  const filtered = children
    .filter((t) => tab === "Overview" || t.kind === tab)
    .sort(sortTime);
  const plus = () =>
    create(
      tab === "Overview"
        ? key === "roadmap"
          ? "Milestones"
          : key === "business"
            ? "Projects"
            : "Tasks"
        : tab,
      { [key]: i.id, ...(key === "roadmap" ? { project: i.project } : {}) },
    );
  return (
    <>
      <div className="heading">
        <Badge item={i} />
        <h1>{i.title}</h1>
        <span className="grow" />
        <button className="secondary" onClick={() => edit(i)}>
          <PenLine />
          Edit
        </button>
        <button className="primary" onClick={plus}>
          <Plus />
          Add {tab === "Overview" ? "item" : kinds[tab][0]}
        </button>
      </div>
      <div className="panel pad description">
        <small>
          {[i.status, i.start && fmt(i.start), i.date && "Due " + fmt(i.date)]
            .filter(Boolean)
            .join(" · ")}
        </small>
        <p>{i.objective || i.offer}</p>
        {i.next && <p>Next · {i.next}</p>}
        {i.blocker && <p>Blocked by {i.blocker}</p>}
        <Md text={i.notes} />
        {key !== "business" && (
          <>
            <small>{progress(i)}% complete</small>
            <Bar n={progress(i)} c={colors[i.color]} />
          </>
        )}
      </div>
      {key === "business" && <Stats kind="Finances" list={children} />}
      <div className="tabs">
        {opts.map((x) => (
          <button
            key={x}
            className={x === tab ? "current" : ""}
            onClick={() => T(x)}
          >
            {x}
          </button>
        ))}
      </div>
      {tab === "Milestones" && <Timeline list={filtered} parent={i} />}
      <div className="panel pad">
        {filtered.map((t) => (
          <Row key={t.id} i={t} extra hide />
        ))}
        {!filtered.length && (
          <Empty>
            <button onClick={plus}>Add a linked record</button>
          </Empty>
        )}
      </div>
    </>
  );
}
function Timeline({ list, parent }: any) {
  const { today, put, get, edit } = use(),
    [scale, Z] = state(26);
  let min = [today, parent.start, ...list.map((i) => i.start || i.date)]
      .filter(Boolean)
      .sort()[0],
    max = [today, parent.date, ...list.map((i) => i.date)]
      .filter(Boolean)
      .sort()
      .at(-1);
  const days = (s: string) =>
      Math.round((+dateObj(s) - +dateObj(min)) / 86400000),
    width = Math.min(days(max) + 5, 730);
  return (
    <div className="panel pad space">
      <div className="line">
        <h3>Timeline</h3>
        <span className="grow" />
        <Btn
          icon={ZoomOut}
          title="Zoom out"
          click={() => Z(Math.max(4, scale / 2))}
        />
        <Btn
          icon={ZoomIn}
          title="Zoom in"
          click={() => Z(Math.min(104, scale * 2))}
        />
      </div>
      <div className="scroll">
        <div
          style={{ width: width * scale }}
          className="timeline"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const m = get(e.dataTransfer.getData("text/plain"));
            if (!m) return;
            let day = add(
              min,
              Math.floor(
                (e.clientX - e.currentTarget.getBoundingClientRect().left) /
                  scale,
              ),
            );
            put(
              {
                ...m,
                start: day,
                date: add(
                  day,
                  Math.max(
                    0,
                    days(m.date || m.start) - days(m.start || m.date),
                  ),
                ),
              },
              "Rescheduled",
            );
          }}
        >
          {Array.from({ length: width }, (_, j) =>
            j % Math.ceil(80 / scale) === 0 ? (
              <small key={j} style={{ left: j * scale }}>
                {fmt(add(min, j))}
              </small>
            ) : null,
          )}
          {list
            .filter((m) => m.start || m.date)
            .map((m) => (
              <button
                key={m.id}
                draggable
                onDragStart={(e) => e.dataTransfer.setData("text/plain", m.id)}
                onClick={() => edit(m)}
                style={{
                  marginLeft: days(m.start || m.date) * scale,
                  width:
                    Math.max(
                      1,
                      days(m.date || m.start) - days(m.start || m.date) + 1,
                    ) * scale,
                }}
              >
                {m.phase} {m.title}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
function Stats({ kind, list }: any) {
  const count = (s) => list.filter((i) => i.status === s).length,
    rev = calc(list, "Revenue"),
    cost = calc(list, "Expense");
  const sum = (x, k) => x.reduce((a, i) => a + Number(i[k] || 0), 0);
  const groups: any = {
    CRM: [
      ["Leads", list.length],
      [
        "Open pipeline",
        money(
          sum(
            list.filter((i) => !done(i)),
            "value",
          ),
        ),
      ],
      [
        "Won",
        money(
          sum(
            list.filter((i) => i.status === "Won"),
            "value",
          ),
        ),
      ],
      [
        "Win rate",
        Math.round((100 * count("Won")) / (count("Won") + count("Lost") || 1)) +
          "%",
      ],
    ],
    Finances: [
      ["Collected", money(rev)],
      ["Expenses", money(cost)],
      ["Cash margin", money(rev - cost)],
      ["Open invoices", money(calc(list, "Invoice"))],
      ["MRR", money(calc(list, "MRR"))],
      ["ARR", money(calc(list, "MRR") * 12)],
    ],
    Lab: [
      ["Running", count("Running")],
      ["Successful", count("Successful")],
      ["Failed", count("Failed")],
      ["Spent", money(sum(list, "cost"))],
    ],
    "Time tracking": [
      ["Logged hours", (sum(list, "minutes") / 60).toFixed(2)],
      [
        "Deep focus",
        period(
          Math.round(
            sum(
              list.filter((i) => i.status === "Deep focus"),
              "minutes",
            ),
          ),
        ),
      ],
      ["Sessions", list.length],
    ],
    Activities: pick(kinds.Activities[1]).map((x) => [x, count(x)]),
    Businesses: [
      ["Active businesses", count("Active")],
      ["Budget", money(sum(list, "budget"))],
    ],
  };
  return (
    <div className="stats">
      {groups[kind].map(([k, v]) => (
        <Info label={k} value={v} key={k} />
      ))}
    </div>
  );
}
function Forecast() {
  const { p, prefs } = use(),
    [s, S] = state("Realistic");
  const a = p.scenarios?.[s] || {
    projects: 0,
    price: 150,
    monthly: 300,
    conversion: 0,
    churn: 0,
    cost: 0,
  };
  let active = 0,
    total = 0;
  return (
    <div className="panel pad description">
      <h3>12-month forecast</h3>
      <p>
        Monthly assumptions in USD. Existing retainers start at zero. New plans
        begin one month after a project.
      </p>
      <Seg opts={["Conservative", "Realistic", "Aggressive"]} v={s} set={S} />
      <div className="formgrid">
        {Object.keys(a).map((k) => (
          <label key={k}>
            {cap(k)}
            {["conversion", "churn"].includes(k) ? " %" : ""}
            <input
              type="number"
              min="0"
              value={a[k]}
              onChange={(e) =>
                prefs({
                  scenarios: {
                    ...p.scenarios,
                    [s]: {
                      ...a,
                      [k]: Math.max(
                        0,
                        Math.min(
                          ["conversion", "churn"].includes(k) ? 100 : 1e9,
                          +e.target.value,
                        ),
                      ),
                    },
                  },
                })
              }
            />
          </label>
        ))}
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              {[
                "Month",
                "Plans",
                "MRR",
                "Income",
                "After monthly cost",
                "Total revenue",
              ].map((x) => (
                <th key={x}>{x}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 12 }, (_, i) => {
              if (i)
                active =
                  active * (1 - a.churn / 100) +
                  (a.projects * a.conversion) / 100;
              let r = a.projects * a.price + active * a.monthly;
              total += r;
              return (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{active.toFixed(2)}</td>
                  <td>{money(active * a.monthly)}</td>
                  <td>{money(r)}</td>
                  <td>{money(r - a.cost)}</td>
                  <td>{money(total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
function Analytics() {
  const { today, live, p, of } = use(),
    [a, A] = state(add(today, -6)),
    [b, B] = state(today);
  const list = live.filter(
      (i) => (i.finished || i.date) >= a && (i.finished || i.date) <= b,
    ),
    tasks = list.filter((i) => i.kind === "Tasks"),
    sessions = list.filter((i) => i.kind === "Time tracking"),
    acts = list.filter((i) => i.kind === "Activities"),
    msgs = acts.filter((i) => i.status === "Message sent").length;
  let buckets: any = {};
  sessions.forEach((i) => {
    const cat = i.category || "Uncategorized";
    buckets[cat] = (buckets[cat] || 0) + Number(i.minutes);
  });
  return (
    <>
      <h1>Analytics</h1>
      <div className="line space">
        <input type="date" value={a} onChange={(e) => A(e.target.value)} /> to{" "}
        <input type="date" value={b} onChange={(e) => B(e.target.value)} />
      </div>
      <div className="stats">
        <Info
          label="Tasks completed"
          value={tasks.filter((i) => i.status === "Completed").length}
        />
        <Info
          label="Replies / messages"
          value={
            msgs
              ? Math.round(
                  (100 *
                    acts.filter((i) =>
                      ["Reply", "Positive reply"].includes(i.status),
                    ).length) /
                    msgs,
                ) + "%"
              : "—"
          }
        />
        <Info label="Weekly message goal" value={p.weekly} />
      </div>
      <Trends list={list} a={a} b={b} />
      <h3>Finances</h3>
      <Stats list={list} kind="Finances" />
      <h3>Sales activity</h3>
      <Stats list={acts} kind="Activities" />
      <h3>Time by category</h3>
      <div className="panel pad">
        {!sessions.length && (
          <Empty>Log sessions to see your time allocation.</Empty>
        )}
        {Object.entries(buckets).map(([k, v]: any) => (
          <div className="space" key={k}>
            {k} · {period(Math.round(v))}
            <Bar
              n={
                (v * 100) / Math.max(1, ...(Object.values(buckets) as number[]))
              }
            />
          </div>
        ))}
      </div>
      <h3>Project portfolio · all time</h3>
      <div className="stats">
        {["Active", "Completed", "Abandoned"].map((x) => (
          <Info
            key={x}
            label={x}
            value={of("Projects").filter((i) => i.status === x).length}
          />
        ))}
      </div>
    </>
  );
}
function Calendar() {
  const {
    p,
    agenda,
    of,
    get,
    put,
    today,
    time,
    open,
    create,
    collision,
    edit,
    notify,
  } = use();
  function overlap(i, all) {
    const set = all.filter(
      (t) =>
        t.id === i.id ||
        (!t.time && !i.time) ||
        (t.time &&
          i.time &&
          minute(i.time) < minute(t.time) + +t.minutes &&
          minute(t.time) < minute(i.time) + +i.minutes),
    );
    return set.length > 1
      ? {
          width: "calc(" + 100 / set.length + "% - 5px)",
          left: (set.indexOf(i) * 100) / set.length + "%",
        }
      : {};
  }
  const [d, D] = state(today),
    [mode, V] = state(innerWidth < 700 ? "Day" : "Week"),
    [task, T] = state("");
  const month = mode === "Month",
    week = mode === "Week";
  const anchor = month ? d.slice(0, 8) + "01" : d,
    start =
      month || week ? add(anchor, -((dateObj(anchor).getUTCDay() + 6) % 7)) : d;
  const days = Array.from(
    {
      length: month
        ? 42
        : week || mode === "Agenda"
          ? 7
          : mode === "3 days"
            ? 3
            : 1,
    },
    (_, i) => add(start, i),
  );
  function step(m) {
    if (mode === "Year") D(String(+d.slice(0, 4) + m) + "-01-01");
    else if (month) {
      let val = dateObj(anchor);
      val.setUTCMonth(val.getUTCMonth() + m);
      D(iso(val));
    } else D(add(d, m * days.length));
  }
  function schedule(day: string, hour: string, request = "") {
    let i = get(request || task);
    if (!i) return create("Calendar", { date: day, time: hour });
    const t = {
      ...i,
      date: day,
      time: hour || i.time || "09:00",
      status: i.status === "Inbox" ? "Planned" : i.status,
    };
    if (minute(t.time) + +t.minutes > 1440)
      return notify("Block runs past midnight");
    const hit = collision(t);
    if (hit && !confirm("Overlaps " + hit.title + ". Schedule anyway?")) return;
    put(t, "Scheduled");
    T("");
  }
  function suggest() {
    const i = get(task);
    if (!i) return;
    for (let n = 0; n < 14; n++) {
      const day = add(today, n);
      for (
        let t = Number(p.start) * 60;
        t + Number(i.minutes) <= Number(p.end) * 60;
        t += 15
      ) {
        if (day === today && t < minute(time)) continue;
        const event = { ...i, time: clock(t), date: day };
        if (!collision(event)) {
          edit(event);
          return;
        }
      }
    }
    notify("No free block in the next 14 days");
  }
  const pool = of("Tasks").filter((i) => !done(i) && !i.time);
  const events = days.map((day) => agenda(day));
  const times = events.flat().filter((i) => i.time),
    first = Math.min(8, ...times.map((i) => Math.floor(minute(i.time) / 60))),
    last = Math.max(
      19,
      ...times.map((i) => Math.ceil((minute(i.time) + Number(i.minutes)) / 60)),
    );
  const ics = () => {
    const rows = of("Calendar")
      .filter((i) => i.date && !done(i))
      .map((i) =>
        [
          "BEGIN:VEVENT",
          "UID:" + i.id + "@orbit",
          "DTSTAMP:" +
            new Date().toISOString().replace(/[-:]/g, "").split(".")[0] +
            "Z",
          "SUMMARY:" +
            i.title.replace(/[\r\n]/g, " ").replace(/[,;]/g, (x) => "\\" + x),
          i.time
            ? "DTSTART;TZID=" +
              p.tz +
              ":" +
              i.date.replaceAll("-", "") +
              "T" +
              i.time.replace(":", "") +
              "00"
            : "DTSTART;VALUE=DATE:" + i.date.replaceAll("-", ""),
          i.time ? "DURATION:PT" + i.minutes + "M" : "DURATION:P1D",
          "END:VEVENT",
        ].join("\r\n"),
      );
    download(
      "Orbit.ics",
      [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Orbit//EN",
        ...rows,
        "END:VCALENDAR",
      ].join("\r\n"),
      "text/calendar",
    );
  };
  async function imp(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    let txt = await file.text(),
      items: Item[] = [];
    for (const block of txt.split("BEGIN:VEVENT").slice(1)) {
      let s = block.match(
          /DTSTART(?:;[^:]*)?:(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d)?(Z)?/,
        ),
        name = block.match(/SUMMARY:(.+)/)?.[1]?.trim();
      if (!s || !name) continue;
      let day = s[1] + "-" + s[2] + "-" + s[3],
        tm = s[4] ? s[4] + ":" + s[5] : "";
      if (s[6]) {
        const loc = new Date(day + "T" + tm + ":00Z").toLocaleString("sv-SE", {
          timeZone: p.tz,
        });
        day = loc.slice(0, 10);
        tm = loc.slice(11, 16);
      }
      if (iso(dateObj(day)) !== day) continue;
      if (!agenda(day).some((i) => i.title === name && i.time === tm))
        items.push(
          fresh("Calendar", today, {
            title: name,
            date: day,
            time: tm,
            minutes: +block.match(/DURATION:PT(\d+)M/)?.[1] || 30,
          }),
        );
    }
    if (!items.length) notify("No new events");
    else if (
      confirm(
        "Import " +
          items.length +
          " events? Simple ICS only. Local times use your workspace zone, recurrence is ignored and unspecified duration defaults to 30 min.",
      )
    )
      put(items, "Events imported");
    e.target.value = "";
  }
  return (
    <>
      <div className="heading">
        <div>
          <small>
            {p.tz} · {am(time)}
          </small>
          <h1>
            {mode === "Year"
              ? d.slice(0, 4)
              : fmt(d, { month: "long", year: "numeric" })}
          </h1>
        </div>
        <span className="grow" />
        <button
          className="primary"
          onClick={() => create("Calendar", { date: d })}
        >
          <Plus />
          New event
        </button>
      </div>
      <div className="filters">
        <Btn icon={ChevronLeft} title="Previous" click={() => step(-1)} />
        <button onClick={() => D(today)}>Today</button>
        <Btn icon={ChevronRight} title="Next" click={() => step(1)} />
        <span className="grow" />
        <Seg
          opts={["Day", "3 days", "Week", "Month", "Year", "Agenda"]}
          v={mode}
          set={V}
        />
        <Btn icon={Download} title="Export ICS" click={ics} />
        <label className="upload">
          Import ICS
          <input hidden type="file" accept=".ics" onChange={imp} />
        </label>
      </div>
      <div className="filters">
        <Select
          opts={pool}
          value={task}
          on={T}
          empty="Schedule an unscheduled task…"
        />
        {task && (
          <button className="secondary" onClick={suggest}>
            <Sparkles />
            Suggest a time
          </button>
        )}
      </div>
      {mode === "Year" ? (
        <YearGrid
          year={d.slice(0, 4)}
          select={(day) => {
            D(day);
            V("Day");
          }}
        />
      ) : mode === "Agenda" ? (
        days.map((day) => (
          <div key={day}>
            <h3>
              {fmt(day, { weekday: "short", day: "numeric", month: "long" })}
            </h3>
            {agenda(day).map((i) => (
              <Row key={i.id} i={i} extra />
            ))}
          </div>
        ))
      ) : (
        <div className="scroll calwrap">
          <div
            className={month ? "month" : "week"}
            style={{ minWidth: Math.min(7, days.length) * 108 + 58 }}
          >
            {!month && (
              <div className="hourcol">
                <div className="dayHead" />
                {Array.from({ length: last - first }, (_, n) => (
                  <small key={n}>
                    {am(clock((first + n) * 60)).replace(":00", "")}
                  </small>
                ))}
              </div>
            )}
            {days.map((day, j) => (
              <div
                className={"day " + (day === today ? "today" : "")}
                key={day}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  let y =
                    e.clientY -
                    e.currentTarget.getBoundingClientRect().top -
                    70;
                  schedule(
                    day,
                    month
                      ? ""
                      : clock(
                          Math.min(
                            1425,
                            Math.max(0, first * 60 + Math.round(y / 16) * 15),
                          ),
                        ),
                    e.dataTransfer.getData("text/plain"),
                  );
                }}
              >
                <button
                  className="dayHead"
                  onClick={() => {
                    D(day);
                    V("Day");
                  }}
                >
                  {fmt(day, { weekday: "short" })}
                  <b>{day.slice(8)}</b>
                </button>
                {month ? (
                  <button
                    className="cell"
                    title={"Add on " + day}
                    onClick={() => schedule(day, "")}
                  />
                ) : (
                  Array.from({ length: last - first }, (_, n) => (
                    <button
                      className="cell"
                      key={n}
                      aria-label={day + " " + clock((first + n) * 60)}
                      onClick={() => schedule(day, clock((first + n) * 60))}
                    />
                  ))
                )}
                {events[j].map((i, ind) => (
                  <button
                    key={i.id}
                    className="event"
                    draggable
                    onDragStart={(e) =>
                      e.dataTransfer.setData("text/plain", i.id)
                    }
                    onClick={() => open(i)}
                    style={
                      {
                        "--c": colors[i.color] || colors.Blue,
                        ...(!month
                          ? {
                              ...overlap(i, events[j]),
                              ...{
                                top: i.time
                                  ? 70 +
                                    ((minute(i.time) - first * 60) * 64) / 60
                                  : 41,
                                height: i.time
                                  ? Math.max(25, (+i.minutes * 64) / 60 - 2)
                                  : 23,
                              },
                            }
                          : {}),
                        opacity: done(i) ? 0.5 : 1,
                      } as any
                    }
                    title={am(i.time) + " · " + i.title}
                  >
                    {i.title}
                    {!month && +i.minutes >= 50 && i.time && (
                      <small>{am(i.time)}</small>
                    )}
                  </button>
                ))}
                {!month &&
                  today === day &&
                  minute(time) >= first * 60 &&
                  minute(time) < last * 60 && (
                    <div
                      className="now"
                      style={{
                        top: 70 + ((minute(time) - first * 60) * 64) / 60,
                      }}
                    />
                  )}
              </div>
            ))}
          </div>
        </div>
      )}
      <h3>Unscheduled tasks</h3>
      <div className="panel pad">
        {pool.map((i) => (
          <Row i={i} key={i.id} extra />
        ))}
        {!pool.length && <Empty>No tasks waiting</Empty>}
      </div>
    </>
  );
}
function Settings() {
  const { db, p, prefs, write, saving, back, undo, show, put } = use();
  const [error, E] = state("");
  async function logout() {
    await chain;
    if (fail) return E("Export or resolve unsaved changes before signing out.");
    const { error } = await sb!.auth.signOut({ scope: "local" });
    if (error) E(error.message);
  }
  async function migrate() {
    try {
      const local = await browserStorage("load", {});
      if (!local.prefs)
        return E(
          "No previous data found on this domain. Use Restore backup instead.",
        );
      if (
        confirm(
          "Replace your current cloud workspace with " +
            local.items.length +
            " records from this browser? Export a backup first.",
        )
      )
        write({ prefs: { ...defaults, ...local.prefs }, items: local.items });
    } catch (e: any) {
      E(e.message);
    }
  }
  async function restore(e) {
    try {
      let file = e.target.files?.[0];
      if (!file) return;
      let v = JSON.parse(await file.text());
      if (
        !v.prefs ||
        !Array.isArray(v.items) ||
        !v.items.every(
          (i) =>
            kinds[i.kind] &&
            typeof i.title === "string" &&
            typeof i.id === "string",
        ) ||
        new Set(v.items.map((i) => i.id)).size !== v.items.length
      )
        throw Error("Unrecognized file");
      nowIn(v.prefs.tz);
      if (
        confirm("Replace all current records and preferences with this backup?")
      )
        write(
          { items: v.items, prefs: { ...defaults, ...v.prefs } },
          "Restored backup",
        );
    } catch {
      E("Invalid Orbit backup.");
    }
    e.target.value = "";
  }
  return (
    <div className="settings">
      <div className="heading">
        <h1>Settings</h1>
        <span className="grow" />
        <small>{saving}</small>
      </div>
      <section className="panel pad">
        <h3>Workspace</h3>
        <div className="formgrid">
          <label>
            Your name
            <input
              value={p.name}
              maxLength={32}
              placeholder="Add a name"
              onChange={(e) => prefs({ name: e.target.value })}
            />
          </label>
          <label>
            Workspace name
            <input
              value={p.workspace}
              onChange={(e) => prefs({ workspace: e.target.value })}
            />
          </label>
          <label>
            Theme
            <Select
              value={p.theme}
              opts={["Dark", "Light", "System"]}
              on={(theme) => prefs({ theme })}
            />
          </label>
          <label>
            Accent
            <Select
              value={p.accent}
              opts={Object.keys(colors)}
              on={(accent) => prefs({ accent })}
            />
          </label>
          <label>
            Time zone
            <Select
              value={p.tz}
              opts={["UTC", ...Intl.supportedValuesOf("timeZone")]}
              on={(tz) => prefs({ tz })}
            />
          </label>
          <label>
            Density
            <Select
              value={p.compact ? "Compact" : "Comfortable"}
              opts={["Compact", "Comfortable"]}
              on={(v) => prefs({ compact: v === "Compact" })}
            />
          </label>
          {Object.entries({
            limit: "Active project limit",
            weekly: "Sales messages / week",
            experiment: "Lab hours / week",
            start: "Working day starts (0–23)",
            end: "Working day ends (1–24)",
          }).map(([x, l]) => (
            <label key={x}>
              {l}
              <input
                type="number"
                min="0"
                value={p[x]}
                onChange={(e) =>
                  prefs({
                    [x]: Math.max(
                      0,
                      Math.min(
                        ["start", "end"].includes(x) ? 24 : 100000,
                        +e.target.value,
                      ),
                    ),
                  })
                }
              />
            </label>
          ))}
        </div>
        <button className="secondary" onClick={() => show({ kind: "custom" })}>
          Customize overview
        </button>
      </section>
      <section className="panel pad">
        <h3>Account</h3>
        <div className="line">
          <span className="ell">{account}</span>
          <span className="grow" />
          <button className="secondary" onClick={logout}>
            Sign out
          </button>
        </div>
        {error && <p className="warn">{error}</p>}
      </section>
      <section className="panel pad">
        <h3>Data & backups</h3>
        <button className="secondary" onClick={migrate}>
          Import previous browser workspace
        </button>
        <p>
          Your workspace syncs through Supabase. Restore only trusted Orbit JSON
          files.
        </p>
        <div className="filters">
          <button
            className="secondary"
            onClick={() =>
              download(
                "Orbit-backup.json",
                JSON.stringify(db),
                "application/json",
              )
            }
          >
            Export backup
          </button>
          <label className="upload">
            Restore backup
            <input hidden type="file" accept=".json" onChange={restore} />
          </label>
          {undo && <button onClick={back}>Undo last change</button>}
        </div>
        {db.items.some((i) => i.starter && !i.deleted) && (
          <button
            onClick={() => {
              if (
                confirm(
                  "Move all starter records, including edited ones, to Trash?",
                )
              )
                put(
                  db.items
                    .filter((i) => i.starter)
                    .map((i) => ({ ...i, deleted: Date.now() })),
                  "Starter records moved to trash",
                );
            }}
          >
            Remove starter records
          </button>
        )}
      </section>
      <section className="panel pad">
        <h3>Sidebar</h3>
        <div className="chips">
          {Object.values(groups)
            .flat()
            .filter((x) => x !== "Overview")
            .map((x) => (
              <button
                key={x}
                className={!p.hidden.includes(x) ? "on" : ""}
                onClick={() =>
                  prefs({
                    hidden: p.hidden.includes(x)
                      ? p.hidden.filter((a) => a !== x)
                      : [...p.hidden, x],
                  })
                }
              >
                {x}
              </button>
            ))}
        </div>
      </section>
      <section className="panel pad">
        <h3>Integrations</h3>
        <p>AI provider · {connected ? "Configured" : "Not configured"}</p>
        <p>Calendar · ICS files only</p>
        <p>
          Keyboard · ⌘ / Ctrl K to search, N to capture, F to focus, Esc to
          close, Ctrl Z to undo the last saved action.
        </p>
      </section>
    </div>
  );
}
function Assistant() {
  const { live, create } = use(),
    [q, Q] = state(""),
    [selected, S] = state<string[]>([]),
    [answer, A] = state(""),
    [busy, B] = state(false);
  async function ask() {
    if (
      !confirm(
        "Send the question and selected record titles, notes, status and dates to the configured provider?",
      )
    )
      return;
    B(true);
    try {
      A(
        await api("ask", {
          prompt:
            q +
            "\n" +
            JSON.stringify(
              live
                .filter((i) => selected.includes(i.id))
                .map(({ kind, title, status, date, notes }) => ({
                  kind,
                  title,
                  status,
                  date,
                  notes,
                })),
            ),
        }),
      );
    } catch (e: any) {
      A(e.message);
    } finally {
      B(false);
    }
  }
  return (
    <div className="settings">
      <h1>Assistant</h1>
      <div className="panel pad description">
        <h3>Workspace context</h3>
        <p>
          {!connected
            ? "No AI provider connected. Set AI_URL and AI_MODEL on the server and optionally AI_KEY for an OpenAI-compatible endpoint. You can still prepare a prompt locally."
            : !account
              ? "Create a login to use the configured provider."
              : "Only selected context is shared after confirmation."}
        </p>
        <Select
          opts={live.filter((t) => !selected.includes(t.id))}
          empty="Include a record…"
          value=""
          on={(x) => x && S([...selected, x])}
        />
        <div className="chips">
          {selected.map((x) => (
            <button key={x} onClick={() => S(selected.filter((t) => t !== x))}>
              {live.find((t) => t.id === x)?.title}
              <X />
            </button>
          ))}
        </div>
        <textarea
          rows={6}
          value={q}
          onChange={(e) => Q(e.target.value)}
          placeholder="Ask about your priorities, research or plans…"
        />
        <div className="line">
          <button
            className="secondary"
            onClick={() =>
              download(
                "Prompt.md",
                q +
                  "\n\n" +
                  live
                    .filter((i) => selected.includes(i.id))
                    .map((i) => [i.title, i.status, i.date, i.notes].join("\n"))
                    .join("\n\n"),
              )
            }
          >
            Export prompt
          </button>
          {connected && account && (
            <button className="primary" disabled={busy || !q} onClick={ask}>
              {busy ? "Thinking…" : "Ask"}
            </button>
          )}
        </div>
        {answer && (
          <>
            <Md text={answer} />
            <button
              className="secondary"
              onClick={() => create("Documents", { title: q, notes: answer })}
            >
              Save as document
            </button>
          </>
        )}
      </div>
    </div>
  );
}
async function start() {
  const root = createRoot(document.getElementById("root")!);
  if (!sb) {
    root.render(<Gate />);
    return;
  }
  const reset =
    new URLSearchParams(location.search).get("reset") === "1" ||
    location.hash.includes("type=recovery");
  root.render(<div className="login">Opening Orbit…</div>);
  try {
    const {
      data: { session },
      error,
    } = await sb!.auth.getSession();
    if (error) throw error;
    if (!session || reset) {
      root.render(<Gate reset={reset && !!session} />);
      return;
    }
    workspaceId = session.user.id;
    account = session.user.email || "Supabase user";
    connected = import.meta.env.VITE_ORBIT_AI === "true";
    sb!.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_OUT" || (s && s.user.id !== workspaceId)) {
        for (const key of Object.keys(sessionStorage))
          if (key.startsWith("orbit.draft." + workspaceId))
            sessionStorage.removeItem(key);
        root.render(<Gate />);
        location.replace(location.origin + "/");
      }
    });
    const cloud = await readCloud(workspaceId);
    function enter(saved: any) {
      rev = saved.rev;
      root.render(
        <App
          init={{
            items: saved.db.items,
            prefs: { ...defaults, ...saved.db.prefs },
          }}
        />,
      );
    }
    if (cloud) enter(cloud);
    else
      root.render(
        <Welcome
          finish={async (name: string) => {
            const db = { prefs: { ...defaults, name }, items: [] };
            try {
              const initialRev = await saveCloud(workspaceId, 0, db);
              enter({ rev: initialRev, db });
            } catch (err) {
              // Another device may have completed setup first.
              const existing = await readCloud(workspaceId);
              if (existing) enter(existing);
              else throw err;
            }
          }}
        />,
      );
  } catch (e: any) {
    root.render(
      <div style={{ color: "white", padding: 60 }}>
        Orbit could not open. {e.message} Check the project URL, publishable key
        and supabase.sql setup.{" "}
        <button onClick={() => location.reload()}>Retry</button>
      </div>,
    );
  }
}
start();
function NoteEditor({ long, value, set }: any) {
  const ref = useRef<HTMLTextAreaElement>(null);
  function format(a, b) {
    const el = ref.current!,
      start = el.selectionStart,
      end = el.selectionEnd;
    const content = value.slice(start, end) || "Text";
    set(value.slice(0, start) + a + content + b + value.slice(end));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + a.length, start + a.length + content.length);
    });
  }
  return (
    <div className="wide note">
      <small>Notes · Markdown</small>
      {long && (
        <div className="line">
          {[
            ["H2", "## ", ""],
            ["Bold", "**", "**"],
            ["Italic", "*", "*"],
            ["List", "- ", ""],
            ["Task", "- [ ] ", ""],
            ["Link", "[", "](https://)"],
            ["Code", "`", "`"],
          ].map(([n, a, b]) => (
            <button type="button" key={n} onClick={() => format(a, b)}>
              {n}
            </button>
          ))}
        </div>
      )}
      <textarea
        ref={ref}
        rows={long ? 10 : 4}
        aria-label="Notes"
        placeholder="Write notes, links or a checklist…"
        value={value}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && e.key === "b") {
            e.preventDefault();
            format("**", "**");
          }
        }}
      />
    </div>
  );
}
function Gallery({ list, k }: any) {
  const { edit, get, put, notify } = use();
  return (
    <div className="gallery">
      {list.map((i) => (
        <div
          className="panel reading"
          key={i.id}
          style={
            {
              "--c":
                colors[
                  (
                    {
                      Lab: "Green",
                      Research: "Violet",
                      Ideas: "Yellow",
                      Documents: "Blue",
                      Resources: "Orange",
                      Learning: "Cyan",
                      Journal: "Rose",
                    } as any
                  )[k]
                ] || colors.Blue,
            } as any
          }
        >
          <div className="line">
            <Icon name={k} />
            <span className="pill">{i.status}</span>
            <span className="grow" />
            <Btn
              title="Favorite"
              icon={Star}
              cls={i.pin ? "gold" : ""}
              click={() => put({ ...i, pin: !i.pin })}
            />
          </div>
          <button onClick={() => edit(i)}>
            <b>{i.title}</b>
            <span>
              {i.question ||
                i.hypothesis ||
                i.problem ||
                i.next ||
                i.notes ||
                i.prompt ||
                i.category ||
                i.folder ||
                i.url ||
                "Add notes…"}
            </span>
          </button>
          {i.findings && <p>{i.findings}</p>}
          {i.criteria && <p>{i.criteria}</p>}
          <div className="line">
            <small className="ell">
              {[get(i.project)?.title, i.category, i.date && fmt(i.date)]
                .filter(Boolean)
                .join(" · ") || "Updated " + fmt(iso(new Date(i.updated)))}
            </small>
            <span className="grow" />
            {k === "Ideas" && <b>{score(i)}/100</b>}
            {i.prompt && (
              <Btn
                title="Copy prompt"
                icon={Copy}
                click={async () => {
                  try {
                    await navigator.clipboard.writeText(i.prompt);
                    notify("Copied");
                  } catch {
                    edit(i);
                  }
                }}
              />
            )}
            {validURL(i.url) && (
              <a
                title="Open source"
                href={i.url}
                target="_blank"
                rel="noreferrer"
              >
                <ExternalLink />
              </a>
            )}
            <Btn title="Open entry" icon={ArrowUpRight} click={() => edit(i)} />
          </div>
        </div>
      ))}
    </div>
  );
}
function Compare({ list, k }: any) {
  const { edit, get } = use(),
    [chosen, S] = state(list.slice(0, 3).map((t) => t.id));
  const items = list.filter((t) => chosen.includes(t.id));
  return (
    <>
      <div className="chips">
        {list.map((t) => (
          <button
            key={t.id}
            className={chosen.includes(t.id) ? "on" : ""}
            onClick={() =>
              S(
                chosen.includes(t.id)
                  ? chosen.filter((x) => x !== t.id)
                  : [...chosen, t.id],
              )
            }
          >
            {t.title}
          </button>
        ))}
      </div>
      {!!items.length && (
        <div className="scroll">
          <table className="compare">
            <thead>
              <tr>
                <th>Compare</th>
                {items.map((i) => (
                  <th key={i.id}>
                    <button onClick={() => edit(i)}>{i.title}</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                "status",
                ...(k === "Ideas" ? ["score"] : []),
                ...fields(k),
                "notes",
              ].map((key) => (
                <tr key={key}>
                  <td>{labels[key] || cap(key)}</td>
                  {items.map((i) => (
                    <td key={i.id}>
                      {key === "score"
                        ? score(i)
                        : get(i[key])?.title || i[key] || "—"}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
function Matrix({ list }: any) {
  const { today, put, get } = use();
  return (
    <div className="matrix">
      {["Do first", "Schedule", "Delegate", "Reconsider"].map((label, j) => (
        <div
          className="panel pad"
          key={j}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const i = get(e.dataTransfer.getData("text/plain"));
            if (i)
              put(
                {
                  ...i,
                  priority: j < 2 ? "High" : "Low",
                  date: j % 2 ? add(today, 1) : today,
                },
                "Updated priority and date",
              );
          }}
        >
          <h3>{label}</h3>
          <small>
            {j < 2 ? "High priority" : "Lower priority"} ·{" "}
            {j % 2 ? "later or unscheduled" : "due now"}
          </small>
          {list
            .filter(
              (i) =>
                !done(i) &&
                priority(i) < 2 === j < 2 &&
                !!(i.date && i.date <= today) === (j % 2 === 0),
            )
            .map((i) => (
              <Row i={i} key={i.id} />
            ))}
        </div>
      ))}
    </div>
  );
}
function YearGrid({ year, select }: any) {
  const { today, agenda } = use();
  return (
    <div className="cards">
      {Array.from({ length: 12 }, (_, j) => {
        let s = year + "-" + String(j + 1).padStart(2, "0") + "-01";
        return (
          <section key={s} className="panel pad">
            <h3>{fmt(s, { month: "long" })}</h3>
            <div className="year">
              {"MTWTFSS".split("").map((c, i) => (
                <small key={i}>{c}</small>
              ))}
              {Array.from({ length: 31 }, (_, i) => {
                let d = add(s, i);
                if (d.slice(0, 7) !== s.slice(0, 7)) return null;
                return (
                  <button
                    key={i}
                    style={{
                      gridColumnStart: i
                        ? undefined
                        : ((dateObj(s).getUTCDay() + 6) % 7) + 1,
                    }}
                    title={d}
                    className={
                      today === d ? "today" : agenda(d).length ? "busy" : ""
                    }
                    onClick={() => select(d)}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
function Trends({ list, a, b }: any) {
  const [metric, M] = state("Revenue");
  if (!a || !b || a > b) return <p>Choose a valid date range.</p>;
  let n = Math.round((+dateObj(b) - +dateObj(a)) / 86400000) + 1,
    step = Math.ceil(n / 30);
  let values = Array.from({ length: Math.ceil(n / step) }, (_, j) => {
    let date = add(a, j * step),
      end = add(date, step),
      x = list.filter(
        (i) => (i.finished || i.date) >= date && (i.finished || i.date) < end,
      );
    return {
      date,
      value:
        metric === "Tasks"
          ? x.filter((i) => i.kind === "Tasks" && i.status === "Completed")
              .length
          : metric === "Minutes"
            ? x
                .filter((i) => i.kind === "Time tracking")
                .reduce((s, i) => s + Number(i.minutes), 0)
            : calc(x, metric),
    };
  });
  let max = Math.max(...values.map((v) => v.value));
  return (
    <div className="panel pad space">
      <div className="filters">
        <h3>Trends</h3>
        <span className="grow" />
        <Seg
          opts={["Revenue", "Expense", "Tasks", "Minutes"]}
          v={metric}
          set={M}
        />
      </div>
      {max > 0 ? (
        <>
          <div className="plot">
            {values.map((v) => (
              <div key={v.date} title={v.date + " · " + v.value}>
                <i style={{ height: (100 * v.value) / max + "%" }} />
              </div>
            ))}
          </div>
          <div className="line">
            <small>{fmt(a)}</small>
            <span className="grow" />
            <small>
              {step} day intervals · peak {max.toLocaleString()}
            </small>
            <span className="grow" />
            <small>{fmt(b)}</small>
          </div>
        </>
      ) : (
        <Empty>No {metric.toLowerCase()} recorded in this period.</Empty>
      )}
    </div>
  );
}

const tour = [
  {
    title: "Welcome to Orbit",
    body: "Keep your projects, plans and ideas together. Here’s how a project can look.",
    icon: "Projects",
    example: "Launch a portfolio",
    detail: "2 of 5 tasks complete",
  },
  {
    title: "Plan your day",
    body: "Use Quick add to capture a task, then schedule it on your calendar.",
    icon: "Calendar",
    example: "Review homepage sketches",
    detail: "Today · 10:00 AM · 30 min",
  },
  {
    title: "Try out an idea",
    body: "Save a question in Research. Turn it into a linked experiment in Lab when you’re ready.",
    icon: "Lab",
    example: "Compare two homepage layouts",
    detail: "Experiment · Proposed",
  },
];
function Welcome({ finish }: { finish: (name: string) => Promise<void> }) {
  const [step, S] = state(0),
    [name, N] = state(""),
    [busy, B] = state(false),
    [error, E] = state("");
  const page = tour[step];
  async function done() {
    B(true);
    try {
      await finish(name.trim());
    } catch (e: any) {
      E(e.message || "Could not save. Please retry.");
      B(false);
    }
  }
  return (
    <main className="login welcome">
      <form
        className="panel"
        onSubmit={(e) => {
          e.preventDefault();
          if (step < tour.length - 1) S(step + 1);
          else done();
        }}
      >
        <div className="line">
          <div className="brand">
            <img src="/orbit.svg" alt="" />
            <b>Orbit</b>
          </div>
          <span className="grow" />
          <button type="button" disabled={busy} onClick={done}>
            Skip tour
          </button>
        </div>
        <div className="steps" aria-label={"Step " + (step + 1) + " of 3"}>
          {tour.map((t, j) => (
            <i key={t.icon} className={step >= j ? "lit" : ""} />
          ))}
        </div>
        <div aria-live="polite">
          <h2>{page.title}</h2>
          <p>{page.body}</p>
        </div>
        <section className="demo">
          <small>Example only · Won’t be saved</small>
          <div className="line">
            <Badge
              item={{
                kind: page.icon,
                color: ["Blue", "Violet", "Green"][step],
              }}
            />
            <div>
              <b>{page.example}</b>
              <br />
              <small>{page.detail}</small>
            </div>
          </div>
          {!step && <Bar n={40} />}
        </section>
        {step === 0 && (
          <label>
            Your name (optional)
            <input
              autoComplete="given-name"
              value={name}
              maxLength={32}
              onChange={(e) => N(e.target.value)}
              placeholder="How should Orbit greet you?"
            />
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <div className="line">
          {step > 0 && (
            <button type="button" disabled={busy} onClick={() => S(step - 1)}>
              Back
            </button>
          )}
          <span className="grow" />
          <button className="primary" type="submit" disabled={busy}>
            {busy ? "Opening…" : step === 2 ? "Open empty workspace" : "Next"}
            <ArrowRight />
          </button>
        </div>
      </form>
    </main>
  );
}
