import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
const groups = ["race", "age", "gender"];
const demo = location.hash === "#demo";
const sample = {
  race: {
    "east asian": 0.25258,
    "middle eastern": 0.23229,
    "south asian": 0.1426,
    white: 0.12802,
    black: 0.11957,
    "southeast asian": 0.06298,
    "latino hispanic": 0.06196,
  },
  age: {
    "20-29": 0.41,
    "30-39": 0.25,
    "40-49": 0.12,
    "10-19": 0.08,
    "50-59": 0.06,
    "60-69": 0.04,
    "70+": 0.02,
    "3-9": 0.015,
    "0-2": 0.005,
  },
  gender: { female: 0.52, male: 0.48 },
};
async function post(phase, payload) {
  if (demo) return { data: sample, SUCCUSS: "Demo" };
  const res = await fetch(
    "https://us-central1-api-skinstric-ai.cloudfunctions.net/skinstricPhase" +
      phase,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(25000),
    },
  );
  if (!res.ok) throw Error();
  return res.json();
}
function photo(source, w, h) {
  if (!w || !h) throw Error();
  const c = document.createElement("canvas"),
    scale = Math.min(1, 1280 / Math.max(w, h));
  c.width = w * scale;
  c.height = h * scale;
  c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.9);
}
function Camera({ done }) {
  const ref = useRef(null),
    [status, set] = useState("Opening camera…");
  useEffect(() => {
    let closed = false,
      stream;
    const stop = () => stream?.getTracks().forEach((t) => t.stop());
    async function open() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user" },
          audio: false,
        });
        if (closed) return stop();
        ref.current.srcObject = stream;
        await ref.current.play();
        set("");
      } catch {
        set(
          "Camera unavailable. Allow access on HTTPS or go back to upload a photo.",
        );
      }
    }
    open();
    return () => {
      closed = true;
      stop();
    };
  }, []);
  return (
    <>
      <video ref={ref} playsInline muted />
      <p role="status">
        {status ||
          "To get better results make sure to have • Neutral expression ◇ Frontal pose ◇ Adequate lighting"}
      </p>
      <button
        className="solid"
        disabled={!!status}
        onClick={() => {
          const v = ref.current;
          if (v.videoWidth) done(photo(v, v.videoWidth, v.videoHeight));
        }}
      >
        Take picture
      </button>
    </>
  );
}
function Arrow({ back, onClick, children }) {
  return (
    <button className={"arrow " + (back ? "left" : "right")} onClick={onClick}>
      <i>
        <span aria-hidden="true" className="pointer"></span>
      </i>
      {children}
    </button>
  );
}
function Results({ data, finish }) {
  const [group, setGroup] = useState("race"),
    [choices, choose] = useState({});
  const selected = (g) => choices[g] ?? data[g][0][0];
  const value = data[group].find(([k]) => k === selected(group))[1];
  return (
    <section>
      <b>A.I. analysis</b>
      <h2>Demographics</h2>
      <p>Predicted race &amp; age · Simulated scores</p>
      <div className="grid">
        <aside>
          {groups.map((g) => (
            <button
              key={g}
              aria-pressed={g === group}
              onClick={() => setGroup(g)}
            >
              {selected(g)}
              <strong>{g === "gender" ? "Sex" : g}</strong>
            </button>
          ))}
        </aside>
        <article>
          <big>
            {selected(group)}
            {group === "age" ? " y.o." : ""}
          </big>
          <div className="ring" key={group + selected(group)}>
            <svg viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="49"
                pathLength="100"
                strokeDasharray={value * 100 + " 100"}
              />
            </svg>
            {(value * 100).toFixed(2)}%
          </div>
        </article>
        <div className="list">
          <b>
            {group}
            <span>A.I. confidence</span>
          </b>
          {data[group].map(([k, v]) => (
            <button
              key={k}
              aria-pressed={selected(group) === k}
              onClick={() => choose({ ...choices, [group]: k })}
            >
              {selected(group) === k ? "◆" : "◇"} {k}
              <span>{(v * 100).toFixed(2)}%</span>
            </button>
          ))}
        </div>
      </div>
      <div className="actions">
        <button onClick={() => choose({})}>Reset</button>
        <button className="solid" onClick={finish}>
          Confirm
        </button>
      </div>
    </section>
  );
}
function Concerns() {
  const rows = [
    [
      "Crow’s feet wrinkles",
      96,
      "Fine lines at the outer corners of the eyes.",
    ],
    ["Eye bags", 46, "Puffiness beneath the eyes."],
    ["Frown lines", 32, "Vertical lines between the eyebrows."],
    [
      "Tear trough depression",
      21,
      "A hollow beneath the inner corner of the eye.",
    ],
    ["Forehead lines", 2, "Horizontal creases above the brows."],
    ["Under-eye dark circles", 1, "Darker areas beneath the eyes."],
    [
      "Smile lines",
      0,
      "Creases running from the nose to the corners of the mouth.",
    ],
    ["Under-eye fat pad", 0, "Fullness along the lower eyelid."],
  ];
  const [index, setIndex] = useState(0),
    [name, score, detail] = rows[index];
  return (
    <section>
      <b>A.I. analysis</b>
      <h2>Cosmetic concerns</h2>
      <p>
        Skin health &amp; aging · Example only · These values are not based on
        your photo.
      </p>
      <div className="grid concerns">
        <aside>
          {rows.map(([label, n], i) => (
            <button
              key={label}
              aria-pressed={index === i}
              onClick={() => setIndex(i)}
            >
              {label}
              <strong>{n}%</strong>
            </button>
          ))}
        </aside>
        <article>
          <b>A.I. confidence</b>
          <div className="ring" key={index}>
            <svg viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="49"
                pathLength="100"
                strokeDasharray={score + " 100"}
              />
            </svg>
            {score}%
          </div>
        </article>
        <div className="list">
          <b>{name}</b>
          <p>{detail}</p>
        </div>
      </div>
    </section>
  );
}
function App() {
  const [page, set] = useState(0),
    [fields, update] = useState(["", ""]),
    [image, pick] = useState(""),
    [data, save] = useState(null),
    [error, warn] = useState(""),
    [busy, wait] = useState(false),
    [camera, source] = useState(false);
  const file = useRef(null);
  function go(p) {
    warn("");
    set(p);
  }
  function reset() {
    update(["", ""]);
    pick("");
    save(null);
    go(0);
  }
  async function run(fn, msg) {
    wait(true);
    warn("");
    try {
      await fn();
    } catch {
      warn(msg);
    } finally {
      wait(false);
    }
  }
  function submit(e) {
    e.preventDefault();
    if (busy) return;
    const [name, location] = fields.map((s) => s.trim());
    if (
      !/^\p{L}[\p{L}\p{M}]*(?:[ .,’'\-]+\p{L}[\p{L}\p{M}]*)*\.?$/u.test(
        page === 1 ? name : location,
      ) ||
      /[.,’'\-]{2}/.test(fields[page - 1])
    )
      return warn(
        "Use letters and spaces, without numbers or repeated punctuation.",
      );
    if (page === 1) return go(2);
    run(async () => {
      const r = await post("One", { name, location });
      if (!(r.SUCCUSS || r.SUCCESS || r.success)) throw Error();
      go(3);
    }, "Could not save your details. Check your connection and retry.");
  }
  function preview(url, cam) {
    source(cam);
    pick(url);
    go(7);
  }
  function upload(e) {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    run(async () => {
      if (f.size > 15 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(f.type))
        throw Error();
      const bitmap = await createImageBitmap(f);
      try {
        preview(photo(bitmap, bitmap.width, bitmap.height), false);
      } finally {
        bitmap.close();
      }
    }, "Choose a readable JPG, PNG or WebP up to 15 MB.");
  }
  function scan() {
    run(async () => {
      const { data } = await post("Two", { image });
      const rows = {};
      for (const g of groups) {
        rows[g] = Object.entries(data[g]).sort((a, b) => b[1] - a[1]);
        if (
          !rows[g].length ||
          rows[g].some(([k, v]) => !k || !Number.isFinite(v) || v < 0 || v > 1)
        )
          throw Error();
      }
      save(rows);
      go(8);
    }, "The scan failed. Retry or choose another image.");
  }
  return (
    <>
      <header>
        <button disabled={busy} onClick={reset}>
          Skinstric
        </button>
        <span>
          [{" "}
          {demo
            ? "Offline demo"
            : page === 0
              ? "Intro"
              : page < 8
                ? "Intro"
                : "Analysis"}{" "}
          ]
        </span>
        <button disabled={busy} className="solid" onClick={() => go(10)}>
          Enter code
        </button>
      </header>
      <main
        data-step={page}
        key={page}
        onClickCapture={(e) => {
          if (busy) e.stopPropagation();
        }}
      >
        {page > 0 && page < 8 && <b className="label">To start analysis</b>}
        {page === 0 && (
          <div className="hero">
            <Arrow back onClick={() => go(11)}>
              Discover A.I.
            </Arrow>
            <h1>
              Sophisticated
              <br />
              skincare
            </h1>
            <Arrow onClick={() => go(1)}>Take test</Arrow>
            <small>
              Skinstric developed an A.I. that creates a highly personalized
              routine tailored to what your skin needs.
            </small>
          </div>
        )}
        {(page === 1 || page === 2) && (
          <form onSubmit={submit}>
            <div className="orbit" />
            <label>
              Click to type
              <input
                autoFocus
                maxLength={80}
                aria-label={page === 1 ? "Name" : "Location"}
                placeholder={
                  page === 1 ? "Introduce Yourself" : "Where are you from?"
                }
                value={fields[page - 1]}
                onChange={(e) => {
                  let next = [...fields];
                  next[page - 1] = e.target.value;
                  update(next);
                  warn("");
                }}
              />
            </label>
            <p>
              {demo
                ? "Demo mode • Nothing is sent."
                : page === 1
                  ? "Press Enter to continue"
                  : "Proceed sends your name and location to Skinstric."}
            </p>
            <Arrow>Proceed</Arrow>
          </form>
        )}
        {page === 3 && (
          <div>
            <div className="orbit" />
            <h3>Thank you, {fields[0].trim()}!</h3>
            <p>Your details are ready. Next, choose a photo.</p>
            <Arrow onClick={() => go(4)}>Proceed</Arrow>
          </div>
        )}
        {(page === 4 || page === 5) && (
          <div className="sources" inert={page === 5}>
            {[
              "Allow A.I. to scan your face",
              "Allow A.I. access to gallery",
            ].map((s, i) => (
              <button
                key={s}
                onClick={() => (i ? file.current.click() : go(5))}
              >
                <div className="orbit" />
                <svg viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="48" />
                  <circle cx="50" cy="50" r="43" />
                  {i ? (
                    <>
                      <circle cx="55" cy="40" r="10" fill="currentColor" />
                      <path
                        fill="currentColor"
                        d="M10 40L50 71L90 50A40 40 0 0 1 10 40"
                      />
                    </>
                  ) : (
                    Array.from({ length: 6 }, (_, j) => (
                      <path
                        key={j}
                        transform={"rotate(" + 60 * j + " 50 50)"}
                        fill={j % 2 ? "none" : "currentColor"}
                        d="M28 13A43 43 0 0 1 71 13L59 36H41Z"
                      />
                    ))
                  )}
                </svg>
                <span>{s}</span>
              </button>
            ))}
            <input
              hidden
              type="file"
              ref={file}
              accept="image/jpeg,image/png,image/webp"
              onChange={upload}
            />
          </div>
        )}
        {page === 5 && (
          <div className="dialog">
            <b>Allow A.I. to access your camera</b>

            <button onClick={() => go(4)}>Deny</button>
            <button onClick={() => go(6)}>Allow</button>
          </div>
        )}
        {page === 6 && <Camera done={(url) => preview(url, true)} />}
        {page === 7 && (
          <div>
            <img src={image} alt="Photo preview" />
            <h3>Great shot!</h3>
            <p>
              {demo
                ? "Offline demo • No upload"
                : "Submit sends this photo to Skinstric for simulated results."}
            </p>
            <button onClick={() => go(camera ? 6 : 4)}>
              {camera ? "Retake" : "Choose another"}
            </button>
            <button className="solid" onClick={scan}>
              Submit
            </button>
          </div>
        )}
        {page === 8 && (
          <div>
            <div className="label">
              <b>A.I. analysis</b>
              <p>
                A.I. has estimated the following. Fix estimated information if
                needed.
              </p>
            </div>
            <div className="orbit" />
            <div className="menu">
              {[
                "Demographics",
                "Cosmetic concerns",
                "Skin type details",
                "Weather",
              ].map((title, i) => (
                <button
                  key={title}
                  disabled={i > 1}
                  onClick={() => go(i ? 13 : 9)}
                >
                  <span>{title}</span>
                </button>
              ))}
            </div>
            <Arrow onClick={() => go(9)}>Get summary</Arrow>
          </div>
        )}
        {page === 13 && <Concerns />}
        {page === 9 && <Results data={data} finish={() => go(12)} />}
        {page === 10 && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (e.target.code.value.trim().toUpperCase() === "DEMO") {
                window.location.hash = "demo";
                window.location.reload();
              } else warn("Enter DEMO to try the offline version.");
            }}
          >
            <h3>Enter code</h3>
            <input aria-label="Code" name="code" placeholder="DEMO" />
            <p>Use DEMO for sample results without sending data.</p>
            <button className="solid">Continue</button>
          </form>
        )}
        {page === 11 && (
          <div>
            <h3>Discover A.I.</h3>
            <p>
              This prototype returns randomized demographic scores. They do not
              describe your appearance or skin health.
            </p>
            <button className="solid" onClick={() => go(1)}>
              Take test
            </button>
          </div>
        )}
        {page === 12 && (
          <div>
            <h3>Review complete</h3>
            <p>Your selections stayed in this session.</p>
            <button className="solid" onClick={reset}>
              Start again
            </button>
          </div>
        )}
        {page > 0 && (
          <Arrow
            back
            onClick={() =>
              go([0, 0, 1, 2, 3, 4, 4, camera ? 6 : 4, 4, 8, 0, 0, 8, 8][page])
            }
          >
            Back
          </Arrow>
        )}
        {error && <output role="alert">{error}</output>}
        {busy && (
          <div className="busy" role="status">
            {page === 7 ? "Preparing your analysis" : "Processing"}…
          </div>
        )}
      </main>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
