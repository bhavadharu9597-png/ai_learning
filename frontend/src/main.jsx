import React, { useState as state, useEffect as effect } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  Layers,
  LayoutDashboard,
  Map,
  BookOpen,
  Code2,
  ChartColumn,
  Settings,
  Moon,
  Sun,
  ArrowRight,
  Flame,
  Clock,
  CheckCircle2,
  Lock,
  ChevronRight,
  Menu,
  Star,
  Sparkles,
  ClipboardCheck,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
import { api } from "./api";
import { Art } from "./Art";
import Study from "./Study";
import "./style.css";
const labels = [
  "Locked",
  "Available",
  "In progress",
  "Lesson completed",
  "Assessment pending",
  "Passed",
];
const Brand = () => (
  <div className="brand">
    <i>
      <Layers />
    </i>
    AI Academy
  </div>
);
const dateKey = (d) => d.toISOString().slice(0, 10);
function App() {
  const [h, update] = state(),
    [error, err] = state(""),
    [dark, theme] = state(localStorage.theme === "dark"),
    [open, menu] = state(false);
  const loc = useLocation(),
    go = useNavigate();
  const [page, num] = loc.pathname.slice(1).split("/");
  async function load() {
    try {
      update(await api("home"));
      err("");
    } catch (e) {
      err(e.message);
    }
  }
  effect(() => { load(); }, []);
  effect(() => {
    menu(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  effect(() => {
    document.body.classList.toggle("dark", dark);
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);

  if (!h)
    return (
      <main>
        {error || "Opening your workspace…"}
        {error && <button onClick={load}>Reload</button>}
      </main>
    );
  const ts = h.topics,
    done = ts.filter((t) => t.stage === 5).length,
    cur = ts[done] || ts.at(-1),
    pct = Math.round((100 * done) / ts.length);
  const modules = Array.from({ length: 12 }, (_, i) =>
    ts.filter((t) => t.unit === i + 1),
  );
  const days = new globalThis.Map(h.days.map((d) => [d.day.slice(0, 10), d.seconds]));
  const ago = (i) => new Date(Date.now() - 86400000 * i);
  let streak = 0;
  for (
    let i = days.has(dateKey(ago(0))) ? 0 : 1;
    days.has(dateKey(ago(i)));
    i++
  )
    streak++;
  const time = Math.floor(h.days.reduce((a, b) => a + b.seconds, 0) / 60);
  const week = Array.from({ length: 7 }, (_, i) => ({
    name: ago(6 - i).toLocaleDateString("en", {
      weekday: "short",
      timeZone: "UTC",
    }),
    minutes: (days.get(dateKey(ago(6 - i))) || 0) / 60,
  }));
  const links = [
    ["", "Dashboard", LayoutDashboard],
    ["course", "My course", BookOpen],
    ["roadmap", "Roadmap", Map],
    ["practice", "Coding practice", Code2],
    ["assessments", "Assessments", ClipboardCheck],
    ["progress", "My progress", ChartColumn],
    ["tutor", "AI tutor", Sparkles],
    ["settings", "Settings", Settings],
  ];
  const topicRows = (rows) =>
    rows.map((t, i) => {
      const unlocked = t.stage > 0,
        ok = t.stage === 5;
      return (
        <React.Fragment key={t.id}>
          {rows[i - 1]?.chapter !== t.chapter && (
            <h3 className="chapter">{t.chapter}</h3>
          )}
          <button
            className="row w-full"
            disabled={!unlocked}
            onClick={() => go("/lesson/" + t.id)}
          >
            <i className={ok ? "green" : ""}>
              {ok ? <CheckCircle2 /> : unlocked ? <BookOpen /> : <Lock />}
            </i>
            <b>{t.name}</b>
            <span>{labels[t.stage]}</span>
            {unlocked && <ChevronRight />}
          </button>
        </React.Fragment>
      );
    });
  const hero = (
    <div className="hero">
      <Art />
      <div>
        <small>
          MODULE {String(cur.unit).padStart(2, "0")}　 /　 {cur.chapter}
        </small>
        <h2>{cur.name}</h2>
        <p>{cur.module}</p>
        <Link className="primary" to={"/lesson/" + cur.id}>
          {done === ts.length
            ? "Review lesson"
            : cur.stage === 1 && !done
              ? "Start learning"
              : "Continue learning"}{" "}
          <ArrowRight />
        </Link>
      </div>
    </div>
  );
  const stats = (
    <div className="stats">
      {[
        [CheckCircle2, done + " / " + ts.length, "Topics passed"],
        [Flame, streak + " day" + (streak === 1 ? "" : "s"), "Learning streak"],
        [Clock, Math.floor(time / 60) + "h " + (time % 60) + "m", "Study time"],
        [
          Star,
          h.history.length
            ? Math.round(
                h.history.reduce((a, b) => a + b.score, 0) / h.history.length,
              ) + "%"
            : "—",
          "Average score",
        ],
      ].map(([I, n, l]) => (
        <div className="card flex items-center gap-3" key={l}>
          <i>
            <I />
          </i>
          <div>
            <strong>{n}</strong>
            <p>{l}</p>
          </div>
        </div>
      ))}
    </div>
  );
  const chart = (
    <section className="card">
      <h3>Study activity</h3>
      <p>Minutes over the last 7 days · UTC</p>
      <ResponsiveContainer width="100%" height={185}>
        <BarChart data={week} margin={{ top: 20, right: 8, left: -30 }}>
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            fontSize={11}
          />
          <YAxis
            domain={[0, (d) => Math.max(5, d)]}
            tickLine={false}
            axisLine={false}
            fontSize={11}
          />
          <Tooltip contentStyle={{ color: "#252341" }} />
          <Bar
            dataKey="minutes"
            fill="#8264ef"
            radius={[6, 6, 0, 0]}
            barSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
  const roadmap = (ms) =>
    ms.map((rows) => {
      const t = rows[0],
        n = rows.filter((v) => v.stage === 5).length;
      return (
        <Link className="card module" key={t.unit} to={"/module/" + t.unit}>
          <i>{String(t.unit).padStart(2, "0")}</i>
          <div className="grow">
            <b>{t.module}</b>
            <p>
              {n} of {rows.length} topics passed
            </p>
            <progress value={n} max={rows.length} />
          </div>
          {t.stage ? <ChevronRight /> : <Lock />}
        </Link>
      );
    });
  const activity = (
    <section className="card">
      <h3>Recent activity</h3>
      {!h.recent.length && (
        <p>Open your first lesson to start your activity log.</p>
      )}
      {h.recent.map((a) => (
        <div className="row" key={a.id}>
          <div>
            {a.label}
            <p>{ts[a.topicId - 1].name}</p>
          </div>
          <span>{new Date(a.at).toLocaleDateString()}</span>
        </div>
      ))}
    </section>
  );
  const selected = ts[Number(num || cur.id) - 1];
  function body() {
    if (["lesson", "code", "quiz", "tutor"].includes(page))
      return selected?.stage ? (
        <Study key={loc.pathname} {...{ page, load, go, t: selected, h }} />
      ) : (
        <p>Complete earlier topics to unlock this lesson.</p>
      );
    if (page === "module") {
      let group = modules[+num - 1];
      return group ? (
        <>
          <Link className="link" to="/roadmap">
            ← Roadmap
          </Link>
          <h1>{group[0].module}</h1>
          <section className="card">{topicRows(group)}</section>
        </>
      ) : (
        <p>Module unavailable</p>
      );
    }
    if (page === "course" || page === "roadmap")
      return (
        <>
          <h1>
            {page === "course" ? "AI developer course" : "Learning roadmap"}
          </h1>
          <p>
            12 modules · 36 chapters · 136 topics · Pass each check with 80% to
            advance.
          </p>
          {page === "course" && hero}
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            {roadmap(modules)}
          </div>
        </>
      );
    if (page === "practice" || page === "assessments") {
      const code = page === "practice",
        available = ts.filter((t) => t.stage >= (code ? 3 : 4));
      return (
        <>
          <h1>{code ? "Coding practice" : "Assessments"}</h1>
          <p>
            {code
              ? "Finish a lesson to open its Python workspace."
              : "Pass practice to open a five-question assessment."}
          </p>
          {hero}
          <section className="card">
            <h3>
              Unlocked {code ? "exercises" : "tests"} · {available.length}
            </h3>
            {available.map((t) => (
              <Link
                key={t.id}
                className="row"
                to={"/" + (code ? "code" : "quiz") + "/" + t.id}
              >
                {t.name}
                <span>
                  {code
                    ? labels[t.stage]
                    : "Best " +
                      (t.best ?? "—") +
                      " · Latest " +
                      (t.latest ?? "—")}
                </span>
                <ChevronRight />
              </Link>
            ))}
          </section>
        </>
      );
    }
    if (page === "progress")
      return (
        <>
          <h1>My progress</h1>
          {stats}
          <div className="cols">
            {chart}
            {activity}
          </div>
          <section className="card">
            <h3>Assessment history</h3>
            {!h.history.length && <p>Completed attempts will appear here.</p>}
            {h.history.map((a) => (
              <div className="row" key={a.id}>
                {ts[a.assessmentId - 1].name}
                <span>{new Date(a.at).toLocaleString()}</span>
                <b>{a.score}%</b>
              </div>
            ))}
          </section>
        </>
      );
    if (page === "settings")
      return (
        <>
          <h1>Profile & settings</h1>
          <form
            className="card"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                await api("profile", { text: e.target.display.value });
                await load();
                go("/");
              } catch (e) {
                err(e.message);
              }
            }}
          >
            <p>{h.email}</p>
            <label>
              Display name
              <input
                name="display"
                defaultValue={h.name}
                required
                maxLength="50"
              />
            </label>
            <button className="primary">Save changes</button>
          </form>
          <button className="secondary" onClick={() => theme(!dark)}>
            Use {dark ? "light" : "dark"} theme
          </button>
        </>
      );
    return (
      <>
        <h1>
          {done ? "Welcome back" : "Welcome"}, {h.name.split(" ")[0]}
        </h1>
        <p>
          1 course · 12 modules · {ts.length - done} topics pending ·{" "}
          {ts.filter((t) => !t.stage).length} locked
        </p>
        {hero}
        {stats}
        <div className="cols">
          <section className="card">
            <div className="flex justify-between">
              <h3>Learning path</h3>
              <Link className="link" to="/roadmap">
                View all <ArrowRight />
              </Link>
            </div>
            {roadmap(modules.slice(cur.unit - 1, cur.unit + 2))}
          </section>
          <div className="space-y-5">
            {chart}
            {activity}
          </div>
        </div>
      </>
    );
  }
  return (
    <>
      <aside className={open ? "shown" : ""}>
        <Brand />
        <small>WORKSPACE</small>
        {links.map(([url, title, I]) => (
          <NavLink key={url} end to={"/" + url}>
            <I />
            {title}
          </NavLink>
        ))}
        <div className="grow" />
        <div className="overall">
          <b>Course progress　{pct}%</b>
          <progress value={done} max={ts.length} />
          <p>
            {done} of {ts.length} topics
          </p>
        </div>

      </aside>
      {open && <div className="shade" onClick={() => menu(false)} />}
      <main>
        <header>
          <button
            className="md:hidden"
            aria-label="Menu"
            onClick={() => menu(true)}
          >
            <Menu />
          </button>
          <b>{links.find((l) => l[0] === page)?.[1] || "Study space"}</b>
          <div className="grow" />
          <button aria-label="Toggle theme" onClick={() => theme(!dark)}>
            {dark ? <Sun /> : <Moon />}
          </button>
          <Link to="/settings">
            <i>{h.name[0].toUpperCase()}</i>
            {h.name}
          </Link>
        </header>
        <article>
          {error && <p role="alert">{error}</p>}
          {body()}
        </article>
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
);
