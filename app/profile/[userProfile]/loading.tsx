"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Frame = {
  a: number[];
  n?: number;
  c?: number[];
  d?: number[];
  r?: [number, number];
  bs?: number;
  lo?: number;
  hi?: number;
  mid?: number;
  found?: number;
};

type Phase = {
  l: string;
  t: string;
  g: () => Frame[];
  ms: number;
};

const INIT = [5, 2, 8, 1, 7, 3, 6, 4];
const N = 8;
const TARGET = 7;
const MIN_SHOW = 1400;

const phases: Phase[] = [
  {
    l: "O(n²)",
    t: "Bubble sort",
    g: bubble,
    ms: 120,
  },
  {
    l: "O(n log n)",
    t: "Merge sort",
    g: merge,
    ms: 150,
  },
  {
    l: "O(log n)",
    t: "Binary search",
    g: bsearch,
    ms: 850,
  },
];

function sleep(ms: number, shouldStop: () => boolean) {
  return new Promise<void>((resolve, reject) => {
    const end = Date.now() + ms;

    const tick = () => {
      if (shouldStop()) {
        reject("STOP");
        return;
      }

      const left = end - Date.now();

      if (left <= 0) {
        resolve();
        return;
      }

      setTimeout(tick, Math.min(40, left));
    };

    tick();
  });
}

function F(a: number[], o: Omit<Frame, "a">): Frame {
  return {
    a: a.slice(),
    ...o,
  };
}

function bubble(): Frame[] {
  const a = INIT.slice();
  const frames: Frame[] = [];

  let n = 0;
  const d: number[] = [];

  frames.push(
    F(a, {
      n: 0,
      d: [],
    }),
  );

  for (let p = 0; p < N - 1; p++) {
    for (let j = 0; j < N - 1 - p; j++) {
      n++;

      if (a[j] > a[j + 1]) {
        const t = a[j];

        a[j] = a[j + 1];
        a[j + 1] = t;
      }

      frames.push(
        F(a, {
          c: [j, j + 1],
          n,
          d: d.slice(),
        }),
      );
    }

    d.push(N - 1 - p);
  }

  d.push(0);

  frames.push(
    F(a, {
      n,
      d: d.slice(),
    }),
  );

  return frames;
}

function merge(): Frame[] {
  const a = INIT.slice();
  const frames: Frame[] = [];

  let n = 0;

  frames.push(
    F(a, {
      n: 0,
    }),
  );

  function ms(l: number, r: number) {
    if (l >= r) return;

    const m = (l + r) >> 1;

    ms(l, m);
    ms(m + 1, r);

    const L = a.slice(l, m + 1);
    const R = a.slice(m + 1, r + 1);

    let x = 0;
    let y = 0;
    let k = l;

    while (x < L.length && y < R.length) {
      n++;

      a[k] =
        L[x] <= R[y]
          ? L[x++]
          : R[y++];

      frames.push(
        F(a, {
          c: [k],
          r: [l, r],
          n,
        }),
      );

      k++;
    }

    while (x < L.length) {
      a[k] = L[x++];

      frames.push(
        F(a, {
          c: [k],
          r: [l, r],
          n,
        }),
      );

      k++;
    }

    while (y < R.length) {
      a[k] = R[y++];

      frames.push(
        F(a, {
          c: [k],
          r: [l, r],
          n,
        }),
      );

      k++;
    }
  }

  ms(0, N - 1);

  const d = Array.from(
    { length: N },
    (_, i) => i,
  );

  frames.push(
    F(a, {
      n,
      d,
    }),
  );

  return frames;
}

function bsearch(): Frame[] {
  const a = INIT.slice().sort(
    (x, y) => x - y,
  );

  const frames: Frame[] = [];

  let lo = 0;
  let hi = N - 1;
  let n = 0;

  frames.push({
    a: a.slice(),
    bs: 1,
    lo: 0,
    hi: N - 1,
    mid: -1,
    n: 0,
  });

  while (lo <= hi) {
    const m = (lo + hi) >> 1;

    n++;

    if (a[m] === TARGET) {
      frames.push({
        a: a.slice(),
        bs: 1,
        lo,
        hi,
        mid: m,
        n,
      });

      frames.push({
        a: a.slice(),
        bs: 1,
        lo: m,
        hi: m,
        mid: m,
        found: 1,
        n,
      });

      break;
    }

    frames.push({
      a: a.slice(),
      bs: 1,
      lo,
      hi,
      mid: m,
      n,
    });

    if (a[m] < TARGET) {
      lo = m + 1;
    } else {
      hi = m - 1;
    }
  }

  return frames;
}

export default function Loading() {
  const [ready, setReady] = useState(false);
  const [stageShow, setStageShow] =
    useState(false);

  const [bars, setBars] = useState<Frame>({
    a: INIT.slice(),
  });

  const [label, setLabel] = useState("");
  const [caption, setCaption] =
    useState("");

  const [hint, setHint] =
    useState("Loading your data");

  const [loadedTime, setLoadedTime] =
    useState("");

  const runId = useRef(0);
  const stopRequested = useRef(false);

  const startTime = useRef(0);

  const messageTimer =
    useRef<ReturnType<typeof setInterval> | null>(
      null,
    );

  const finishTimer =
    useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );

  const simulationTimer =
    useRef<ReturnType<typeof setTimeout> | null>(
      null,
    );

  const updateFrame = useCallback(
    (frame: Frame) => {
      setBars({
        ...frame,
        a: frame.a.slice(),
      });
    },
    [],
  );

  const updateMessage = useCallback(() => {
    const seconds =
      (Date.now() - startTime.current) /
      1000;

    if (seconds < 3) {
      setHint("Loading your data");
    } else if (seconds < 8) {
      setHint("Organizing your data");
    } else if (seconds < 20) {
      setHint("Still working on it");
    } else {
      setHint(
        "This is taking longer than usual. Thanks for waiting",
      );
    }
  }, []);

  const stopEverything = useCallback(() => {
    stopRequested.current = true;

    if (messageTimer.current) {
      clearInterval(messageTimer.current);
      messageTimer.current = null;
    }

    if (finishTimer.current) {
      clearTimeout(finishTimer.current);
      finishTimer.current = null;
    }

    if (simulationTimer.current) {
      clearTimeout(simulationTimer.current);
      simulationTimer.current = null;
    }
  }, []);

  const runAnimation = useCallback(
    async (id: number) => {
      let sorted: number[] | null = null;

      try {
        while (true) {
          for (let p = 0; p < phases.length; p++) {
            if (
              id !== runId.current ||
              stopRequested.current
            ) {
              return;
            }

            const phase = phases[p];
            const frames = phase.g();

            updateFrame(
              p === 2 && sorted
                ? { a: sorted }
                : { a: INIT },
            );

            setStageShow(false);

            await sleep(
              p === 2 ? 700 : 900,
              () =>
                id !== runId.current ||
                stopRequested.current,
            );

            for (
              let k = 0;
              k < frames.length;
              k++
            ) {
              if (
                id !== runId.current ||
                stopRequested.current
              ) {
                return;
              }

              updateFrame(frames[k]);

              await sleep(
                phase.ms,
                () =>
                  id !== runId.current ||
                  stopRequested.current,
              );
            }

            if (p === 1) {
              sorted =
                frames[
                  frames.length - 1
                ].a.slice();
            }

            const finalFrame =
              frames[
                frames.length - 1
              ];

            setLabel(phase.l);

            setCaption(
              `${phase.t} · ${
                finalFrame.n ?? 0
              } comparisons`,
            );

            await sleep(
              450,
              () =>
                id !== runId.current ||
                stopRequested.current,
            );

            setStageShow(true);

            await sleep(
              1700,
              () =>
                id !== runId.current ||
                stopRequested.current,
            );

            const next =
              (p + 1) % phases.length;

            updateFrame(
              next === 2 && sorted
                ? { a: sorted }
                : { a: INIT },
            );

            setStageShow(false);

            await sleep(
              600,
              () =>
                id !== runId.current ||
                stopRequested.current,
            );
          }
        }
      } catch (error) {
        if (error !== "STOP") {
          console.error(error);
        }
      }
    },
    [updateFrame],
  );

  const finish = useCallback(() => {
    const elapsed =
      Date.now() - startTime.current;

    const remaining = Math.max(
      0,
      MIN_SHOW - elapsed,
    );

    if (finishTimer.current) {
      clearTimeout(finishTimer.current);
    }

    finishTimer.current = setTimeout(() => {
      stopRequested.current = true;

      if (messageTimer.current) {
        clearInterval(messageTimer.current);
        messageTimer.current = null;
      }

      const sorted =
        INIT.slice().sort(
          (a, b) => a - b,
        );

      updateFrame({
        a: sorted,
        d: Array.from(
          { length: N },
          (_, i) => i,
        ),
      });

      setStageShow(false);
      setHint("Ready");

      setTimeout(() => {
        const seconds =
          (Date.now() -
            startTime.current) /
          1000;

        setLoadedTime(
          `Loaded in ${seconds.toFixed(
            1,
          )} seconds`,
        );

        setReady(true);
      }, 650);
    }, remaining);
  }, [updateFrame]);

  const startLoader = useCallback(
    (duration: number) => {
      // Stop previous animation completely.
      stopEverything();

      // New animation run.
      runId.current++;

      const currentId = runId.current;

      stopRequested.current = false;

      startTime.current = Date.now();

      setReady(false);
      setStageShow(false);
      setLoadedTime("");
      setLabel("");
      setCaption("");
      setHint("Loading your data");

      updateFrame({
        a: INIT,
      });

      // Update loading text.
      messageTimer.current =
        setInterval(
          updateMessage,
          500,
        );

      // duration === 0 means NEVER END.
      if (duration > 0) {
        simulationTimer.current =
          setTimeout(() => {
            if (
              currentId === runId.current
            ) {
              finish();
            }
          }, duration + 120);
      }

      runAnimation(currentId);
    },
    [
      finish,
      runAnimation,
      stopEverything,
      updateFrame,
      updateMessage,
    ],
  );

  /*
   * IMPORTANT:
   *
   * The page starts automatically in
   * NEVER END mode.
   *
   * 0 = never ends
   */
  useEffect(() => {
    startLoader(0);

    return () => {
      stopEverything();
      runId.current++;
    };
  }, [startLoader, stopEverything]);

  const handleSimulation = (
    duration: number,
  ) => {
    startLoader(duration);
  };

  const getBarClass = (
    index: number,
  ) => {
    let classes =
      "w-[18px] rounded-[6px] transition-[height,background,opacity] duration-[220ms] ease-in-out";

    if (bars.bs) {
      if (
        index < (bars.lo ?? 0) ||
        index > (bars.hi ?? N - 1)
      ) {
        classes += " opacity-[0.16]";
      } else if (
        bars.found &&
        index === bars.mid
      ) {
        classes +=
          " bg-[var(--tile)] opacity-100";
      } else if (
        index === bars.mid
      ) {
        classes +=
          " bg-[var(--tile)] opacity-100";
      } else {
        classes +=
          " bg-[var(--tile)] opacity-50";
      }
    } else {
      if (
        bars.d?.includes(index)
      ) {
        classes +=
          " bg-[var(--ink)] opacity-[0.9]";
      } else if (
        bars.c?.includes(index)
      ) {
        classes +=
          " bg-[var(--tile)] opacity-100";
      } else if (
        bars.r &&
        index >= bars.r[0] &&
        index <= bars.r[1]
      ) {
        classes +=
          " bg-[var(--tile)] opacity-50";
      } else {
        classes +=
          " bg-[var(--mute)] opacity-50";
      }
    }

    return classes;
  };

  return (
    <>
      <style jsx global>{`
        :root {
          --bg: #fff;
          --card: #f4f2ea;
          --line: #e6e3d8;
          --ink: #141413;
          --mute: #8a877c;
          --tile: #c5623f;
          --tileink: #fff;
        }

        @media (prefers-color-scheme: dark) {
          :root:not([data-theme="light"]) {
            // --bg: #161314;
            --card: #201c1d;
            --line: #3a3536;
            --ink: #f3eeee;
            --mute: #9b9494;
            --tile: #dc7a5a;
          }
        }

        :root[data-theme="dark"] {
        //   --bg: #161314;
          --card: #201c1d;
          --line: #3a3536;
          --ink: #f3eeee;
          --mute: #9b9494;
          --tile: #dc7a5a;
        }

        @keyframes BigOh-breathe {
          50% {
            transform: scale(0.94);
          }
        }

        @keyframes BigOh-dot {
          0%,
          80%,
          100% {
            opacity: 0.2;
            transform: translateY(0);
          }

          40% {
            opacity: 1;
            transform: translateY(-3px);
          }
        }

        @keyframes BigOh-slide {
          0% {
            transform: translateX(-100%);
          }

          100% {
            transform: translateX(300%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .BigOh-pulse,
          .BigOh-dot,
          .BigOh-progress {
            animation: none !important;
          }
        }
      `}</style>

      <main className="mx-auto w-full h-full max-w-[640px] px-4 pb-10 pt-6 font-['Segoe_UI',system-ui,-apple-system,Roboto,sans-serif] text-[var(--text)] ">
        {/* <h1 className="mb-1 text-[22px] font-semibold">
          BigOh complexity loader
        </h1>

        <p className="mb-5 text-[14px] text-[var(--mute)]">
          It loops until your data is ready,
          whether that takes 1 second or 1
          minute. Try the buttons below.
        </p> */}

        <div
          aria-live="polite"
          className="relative grid min-h-[400px] overflow-hidden rounded-[24px]  border-[var(--line)] "
        >
          {/* LOADER */}

          <section
            role="status"
            aria-label="Loading BigOh"
            className={`col-start-1 row-start-1 flex flex-col items-center justify-center gap-[30px] px-6 pb-9 pt-12 transition-opacity duration-[450ms] ${
              ready
                ? "pointer-events-none opacity-0"
                : "opacity-100"
            }`}
          >
            <div className="flex flex-wrap items-center justify-center gap-6">
              {/* <div
                className="grid h-[84px] w-[84px] flex-none place-items-center rounded-[24px] bg-[var(--tile)] text-[32px] font-bold text-[var(--tileink)]"
                style={{
                  animation:
                    "BigOh-breathe 1.8s ease-in-out infinite",
                }}
              >
                O(
              </div> */}

              <div className="grid min-h-[120px] items-center">
                {/* BARS */}

                <div
                  className={`col-start-1 row-start-1 flex h-[110px] items-end gap-[7px] transition-[opacity,transform] duration-[350ms] ${
                    stageShow
                      ? "translate-x-[10px] opacity-0"
                      : "translate-x-0 opacity-100"
                  }`}
                >
                  {bars.a.map(
                    (value, index) => (
                      <b
                        key={index}
                        className={getBarClass(
                          index,
                        )}
                        style={{
                          height: `${
                            value * 11 + 10
                          }px`,
                        }}
                      />
                    ),
                  )}
                </div>

                {/* RESULT */}

                <div
                  className={`col-start-1 row-start-1 whitespace-nowrap transition-[opacity,transform] duration-[400ms] ${
                    stageShow
                      ? "translate-x-0 opacity-100"
                      : "-translate-x-[10px] opacity-0"
                  }`}
                >
                  <strong className="block text-[44px] font-semibold leading-[1.1] tracking-[-0.5px]">
                    {label}
                  </strong>

                  <span className="mt-[6px] block text-[14px] text-[var(--mute)]">
                    {caption}
                  </span>
                </div>
              </div>
            </div>

            {/* STATUS */}

            <div className="w-full max-w-[340px] text-center">
              <div className="text-[16px] font-semibold">
                Loading
                <i
                  className="BigOh-dot inline-block not-italic"
                  style={{
                    animation:
                      "BigOh-dot 1.2s infinite both",
                  }}
                >
                  .
                </i>

                <i
                  className="BigOh-dot inline-block not-italic"
                  style={{
                    animation:
                      "BigOh-dot 1.2s 0.2s infinite both",
                  }}
                >
                  .
                </i>

                <i
                  className="BigOh-dot inline-block not-italic"
                  style={{
                    animation:
                      "BigOh-dot 1.2s 0.4s infinite both",
                  }}
                >
                  .
                </i>
              </div>

              {/* <div className="mt-[14px] h-[6px] overflow-hidden rounded-[6px] bg-[var(--line)]">
                <i
                  className="BigOh-progress block h-full w-[34%] rounded-[6px] bg-[var(--tile)]"
                  style={{
                    animation:
                      "BigOh-slide 1.5s ease-in-out infinite",
                  }}
                />
              </div>

              <div className="mt-[10px] min-h-[18px] text-[13px] text-[var(--mute)]">
                {hint}
              </div> */}
            </div> 
          </section>

          {/* READY */}

          <section
            className={`col-start-1 row-start-1 flex flex-col items-center justify-center gap-4 px-6 pb-9 pt-12 text-center transition-opacity duration-[450ms] ${
              ready
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <div className="grid h-[84px] w-[84px] place-items-center rounded-[24px] bg-[var(--tile)] text-[32px] font-bold text-[var(--tileink)]">
              O(
            </div>

            <h2 className="m-0 text-[22px] font-semibold">
              Your data is ready
            </h2>

            <p className="m-0 text-[14px] text-[var(--mute)]">
              {loadedTime}
            </p>

            <button
              type="button"
              onClick={() =>
                handleSimulation(3000)
              }
              className="cursor-pointer rounded-[12px] border border-[var(--tile)] bg-[var(--tile)] px-[14px] py-2 text-[14px] text-[var(--tileink)] hover:border-[var(--tile)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--tile)] focus-visible:outline-offset-2"
            >
              Load again
            </button>
          </section>
        </div>

        {/* CONTROLS */}

        {/* <div className="mt-[18px] flex flex-wrap items-center gap-2">
          <span className="mr-1 text-[13px] text-[var(--mute)]">
            Simulate a request:
          </span>

          <button
            type="button"
            onClick={() =>
              handleSimulation(1500)
            }
            className="cursor-pointer rounded-[12px] border border-[var(--line)] bg-[var(--card)] px-[14px] py-2 text-[14px] text-[var(--ink)] hover:border-[var(--tile)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--tile)] focus-visible:outline-offset-2"
          >
            Fast (1.5s)
          </button>

          <button
            type="button"
            onClick={() =>
              handleSimulation(6000)
            }
            className="cursor-pointer rounded-[12px] border border-[var(--line)] bg-[var(--card)] px-[14px] py-2 text-[14px] text-[var(--ink)] hover:border-[var(--tile)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--tile)] focus-visible:outline-offset-2"
          >
            Medium (6s)
          </button>

          <button
            type="button"
            onClick={() =>
              handleSimulation(20000)
            }
            className="cursor-pointer rounded-[12px] border border-[var(--line)] bg-[var(--card)] px-[14px] py-2 text-[14px] text-[var(--ink)] hover:border-[var(--tile)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--tile)] focus-visible:outline-offset-2"
          >
            Slow (20s)
          </button>

          <button
            type="button"
            onClick={() =>
              handleSimulation(0)
            }
            className="cursor-pointer rounded-[12px] border border-[var(--line)] bg-[var(--card)] px-[14px] py-2 text-[14px] text-[var(--ink)] hover:border-[var(--tile)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--tile)] focus-visible:outline-offset-2"
          >
            Never ends
          </button>
        </div> */}
      </main>
    </>
  );
}
