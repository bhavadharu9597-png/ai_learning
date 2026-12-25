import React, { useState, useEffect, Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Play, Sparkles } from "lucide-react";
import { api } from "./api";
const Python = lazy(() => import("./Editor"));
export default function Study({ t, page, h, go, load }) {
  const root = "topic/" + t.id;
  const [e, set] = useState(),
    [busy, wait] = useState(false),
    [error, err] = useState(""),
    [run, out] = useState(),
    [quiz, test] = useState(),
    [answers, choose] = useState([]),
    [result, grade] = useState(),
    [chat, add] = useState([]);
  const key = "draft:" + h.email + ":" + t.id;
  const [code, change] = useState(
    sessionStorage[key] || "# x is supplied. Print the answer below.\n",
  );
  const url = (p) => "/" + p + "/" + t.id;
  async function act(f) {
    wait(true);
    err("");
    try {
      await f();
    } catch (x) {
      err(x.message);
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    act(async () => {
      if (page === "lesson" && t.stage === 1) {
        await api(root + "/open", {});
        await load();
      }
      set(await api(root));
    });
    const timer = setInterval(() => {
      if (!document.hidden) api(root + "/tick", {}).catch(() => {});
    }, 30000);
    return () => clearInterval(timer);
  }, []);
  if (!e) return <p>{error || "Opening topic…"}</p>;
  const step = async () => {
    await api(root + "/finish", {});
    await load();
    go(url("code"));
  };
  const execute = (submit) =>
    act(async () => {
      out(null);
      const r = await api(root + "/run?submit=" + submit, { text: code });
      out({ ...r, submit });
      if (submit && r.passed) await load();
    });
  function start() {
    act(async () => {
      test(await api(root + "/quiz", {}));
      grade(null);
      choose([]);
    });
  }
  function send() {
    act(async () => {
      grade(
        await api(root + "/grade", { attempt: quiz.attempt, values: answers }),
      );
      await load();
      window.scrollTo(0, 0);
    });
  }
  const lesson = (
    <>
      <section className="card prose">
        <small>01　 /　 UNDERSTAND</small>
        <h2>{t.unit === 12 ? "Project brief" : "The idea"}</h2>
        <p>{e.concept}</p>
        <h3>Why use it?</h3>
        <p>{e.task}</p>
        <div className="flow">
          <div>
            Input<b>{e.sample.input}</b>
          </div>
          <ArrowRight />
          <div>
            Python<b>Process x</b>
          </div>
          <ArrowRight />
          <div>
            Output<b>{e.sample.output}</b>
          </div>
        </div>
        <small>02　 /　 WORKED EXAMPLE</small>
        <h2>Follow the data</h2>
        <pre>{e.example}</pre>
        <p>{e.walk}</p>
        {e.example.split("\n").map((l, i) => (
          <p key={i}>
            <b>Line {i + 1} · </b>
            {i === 0
              ? "The = sign assigns the sample value to the name x."
              : l.includes("print(")
                ? "Python evaluates the expression inside print and displays the result. " +
                  e.task
                : l.trim().startsWith("for ")
                  ? "Visit each whole number from 1 through x."
                  : l.includes("+=")
                    ? "Add the current number to the running total."
                    : l.includes("def ")
                      ? "Define a reusable function with one argument."
                      : l.includes("return")
                        ? "Send the computed area to the caller."
                        : l.includes("try")
                          ? "Attempt the indented calculation."
                          : l.includes("except")
                            ? "Handle division by zero without stopping the program."
                            : l.includes("import")
                              ? "Load the standard mathematics library."
                              : "Initialize the running total to zero."}
          </p>
        ))}
        <pre>Expected output　{e.sample.output}</pre>
        <div className="note">
          <b>Watch out</b>
          <p>{e.trap}</p>
        </div>
        <h3>{t.unit === 12 ? "Build and verify" : "Try it yourself"}</h3>
        <p>
          {t.unit === 12
            ? "Build the project locally. Document the inputs, implementation and a failure case. The online check covers the component below only."
            : "Change the input and predict the result before running the program. Explain why the result changes."}
        </p>
        <a className="link" href={e.url} target="_blank" rel="noreferrer">
          Further reading ↗
        </a>
      </section>
      <button className="primary" disabled={busy} onClick={() => act(step)}>
        {t.stage < 3 ? "Complete lesson & practice" : "Open practice"}{" "}
        <ArrowRight />
      </button>
    </>
  );
  const practice = (
    <>
      <section className="card">
        <small>PYTHON　 /　 PRACTICE</small>
        <h2>{e.task}</h2>
        <p>
          Use the supplied variable <b>x</b>. Do not assign it again. Print only
          the result.
        </p>
        <pre>
          x = {e.sample.input}
          {"\n"}Expected output: {e.sample.output}
        </pre>
        <Suspense fallback="Loading editor…">
          <Python
            code={code}
            set={(v) => {
              sessionStorage[key] = v;
              change(v);
              out(null);
            }}
          />
        </Suspense>
        <div className="actions">
          <button
            disabled={busy}
            className="primary"
            onClick={() => execute(true)}
          >
            Submit solution
          </button>
          <button
            disabled={busy}
            className="secondary"
            onClick={() => execute(false)}
          >
            <Play />
            Run code
          </button>
          <button
            className="link"
            onClick={() => {
              change("");
              delete sessionStorage[key];
              out(null);
            }}
          >
            Clear
          </button>
        </div>
        {busy && <p>Checking your code…</p>}
        {run && (
          <>
            <h3>
              {run.submit
                ? run.n + " / " + run.total + " tests passed"
                : "Console"}
            </h3>
            <pre>{run.error || run.output || "(no output)"}</pre>
            {!run.passed && (
              <p>
                Check the printed value, spelling and spacing. Make sure your
                expression works for different values of x.
              </p>
            )}
          </>
        )}
        <details>
          <summary>Show hint</summary>
          {e.trap}
        </details>
        <details>
          <summary>Reveal solution</summary>
          <pre>{e.example.split("\n").slice(1).join("\n")}</pre>
        </details>
      </section>
      {t.stage >= 4 && (
        <Link to={url("quiz")} className="primary">
          Open assessment <ArrowRight />
        </Link>
      )}
    </>
  );
  const assessment = result ? (
    <>
      <div className="card">
        <small>RESULT</small>
        <h2>
          {result.score}% · {result.score >= 80 ? "Passed" : "Review and retry"}
        </h2>
        <p>
          {result.score >= 80
            ? t.id === 136
              ? "Course complete!"
              : "The next lesson is available."
            : "Review the highlighted answers before your next attempt."}
        </p>
        <div className="actions">
          {result.score >= 80 && (
            <Link
              className="primary"
              to={t.id === 136 ? "/progress" : "/lesson/" + (t.id + 1)}
            >
              {t.id === 136 ? "See progress" : "Next lesson"} <ArrowRight />
            </Link>
          )}
          <button className="secondary" onClick={start}>
            Retake
          </button>
          <Link className="link" to={url("lesson")}>
            Review lesson
          </Link>
        </div>
      </div>
      {result.review.map((r, i) => (
        <section key={i} className="card">
          <small>
            {r.correct ? "CORRECT" : "REVIEW · " + quiz.questions[i].kind}
          </small>
          <h3 className="whitespace-pre-wrap">{r.prompt}</h3>
          <p>Your answer · {r.submitted}</p>
          <b>Correct answer · {r.answer}</b>
          <p>{r.why}</p>
        </section>
      ))}
    </>
  ) : !quiz ? (
    <section className="card">
      <h2>Knowledge check</h2>
      <p>5 questions · 4 correct to pass · Unlimited attempts</p>
      <button disabled={busy} className="primary mt-5" onClick={start}>
        Begin assessment
      </button>
    </section>
  ) : (
    <>
      {quiz.questions.map((q, i) => {
        function select(v) {
          const a = [...answers];
          a[i] = v;
          choose(a);
        }
        return (
          <section key={i} className="card">
            <small>
              {i + 1} / 5　 {q.kind}
            </small>
            <h3 className="whitespace-pre-wrap">{q.prompt}</h3>
            {q.options.length ? (
              q.options.map((v) => (
                <button
                  key={v}
                  className={"option " + (answers[i] === v ? "chosen" : "")}
                  onClick={() => select(v)}
                >
                  {v}
                </button>
              ))
            ) : (
              <input
                aria-label="Your answer"
                placeholder="Exact output, without surrounding quotes"
                value={answers[i] || ""}
                onChange={(e) => select(e.target.value)}
              />
            )}
          </section>
        );
      })}
      <button
        className="primary"
        disabled={busy || answers.filter((a) => a?.trim()).length !== 5}
        onClick={send}
      >
        Submit assessment
      </button>
    </>
  );
  const tutor = (
    <section className="card">
      <h2>Ask your tutor</h2>
      <p>Get topic-based help from the included lesson content.</p>
      {chat.map(([q, a], i) => (
        <div key={i}>
          <b>{q}</b>
          <p className="whitespace-pre-wrap">{a}</p>
        </div>
      ))}
      <form
            onSubmit={(ev) => {
              ev.preventDefault();
              const f = ev.target,
                v = f.prompt.value;
              act(async () => {
                const a = await api(root + "/tutor", { text: v });
                add([...chat, [v, a.reply]]);
                f.reset();
              });
            }}
          >
            <textarea
              name="prompt"
              required
              maxLength="4000"
              placeholder="Ask for an example or paste code for feedback…"
            />
            <button className="primary" disabled={busy}>
              {busy ? "Thinking…" : "Ask tutor"}
            </button>
      </form>
    </section>
  );
  return (
    <div className="study">
      <Link className="link" to={"/module/" + t.unit}>
        ← {e.chapter}
      </Link>
      <h1>{e.name}</h1>
      <div className="actions">
        {[
          ["lesson", "Lesson", 1],
          ["code", "Practice", 3],
          ["quiz", "Assessment", 4],
          ["tutor", "Tutor", 1],
        ].map(([p, l, min]) => (
          <button
            key={p}
            className={p === page ? "primary" : "secondary"}
            disabled={t.stage < min}
            onClick={() => go(url(p))}
          >
            {p === "tutor" && <Sparkles />}
            {l}
          </button>
        ))}
      </div>
      {error && <p role="alert">{error}</p>}
      {page === "lesson"
        ? lesson
        : page === "tutor"
          ? tutor
          : page === "code"
            ? t.stage >= 3
              ? practice
              : "Finish the lesson first."
            : t.stage >= 4
              ? assessment
              : "Pass the coding exercise first."}
    </div>
  );
}
