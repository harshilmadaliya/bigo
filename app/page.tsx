"use client"
import Link from "next/link";

import {
  FiArrowRight,
  FiBarChart2,
  FiCheck,
  FiChevronRight,
  FiCode,
  FiRefreshCw,
  FiTrendingUp,
  FiUsers,
} from "react-icons/fi";

const Page = () => {
  return (
    <main
      className="min-h-screen overflow-hidden"
      style={{
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* ===================================================== */}
      {/* HERO */}
      {/* ===================================================== */}

      <section className="relative">
        {/* Ambient background */}
        <div
          className="pointer-events-none absolute left-1/2 top-[-180px] h-[500px] w-[700px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "color-mix(in srgb, var(--timeline-accent) 7%, transparent)",
          }}
        />

        <div
          className="pointer-events-none absolute right-[-180px] top-[180px] h-[360px] w-[360px] rounded-full blur-3xl"
          style={{
            background:
              "color-mix(in srgb, var(--lc) 5%, transparent)",
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 sm:pb-20 sm:pt-28 lg:px-8 lg:pb-24">
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            {/* ================= LEFT ================= */}

            <div className="max-w-2xl">
              {/* Badge */}
              <div
                className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1.5"
                style={{
                  background:
                    "color-mix(in srgb, var(--timeline-accent) 6%, var(--panel))",
                  borderColor:
                    "color-mix(in srgb, var(--timeline-accent) 20%, var(--border))",
                }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{
                    background: "var(--success)",
                  }}
                />

                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.13em]"
                  style={{
                    color: "var(--text-dim)",
                  }}
                >
                  Your coding command center
                </span>

                <FiChevronRight
                  size={12}
                  style={{
                    color: "var(--text-faint)",
                  }}
                />
              </div>

              {/* Heading */}
              <h1
                className="text-[42px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-[58px] lg:text-[68px]"
                style={{
                  color: "var(--text)",
                }}
              >
                Your entire
                <br />

                <span
                  style={{
                    color: "var(--timeline-accent)",
                  }}
                >
                  coding journey.
                </span>

                <br />

                One place.
              </h1>

              {/* Description */}
              <p
                className="mt-6 max-w-xl text-[15px] leading-7 sm:text-[16px]"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Bring your LeetCode and Codeforces progress together.
                Track contests, ratings, streaks, submissions, and
                compete with friends from one focused dashboard.
              </p>

              {/* CTA */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/login"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-[12px] font-semibold transition-colors duration-200 ease-out"
                  style={{
                    background: "var(--btn-primary-bg)",
                    borderColor: "var(--btn-primary-bg)",
                    color: "var(--btn-primary-text)",
                    boxShadow: "var(--shadow-sm)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "var(--btn-primary-hover)";
                    e.currentTarget.style.borderColor =
                      "var(--btn-primary-hover)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background =
                      "var(--btn-primary-bg)";
                    e.currentTarget.style.borderColor =
                      "var(--btn-primary-bg)";
                  }}
                >
                  Start tracking

                  <FiArrowRight
                    size={14}
                    className="transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </Link>

                <Link
                  href="/contest"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-[12px] font-semibold transition-colors duration-200 ease-out"
                  style={{
                    background: "var(--panel)",
                    borderColor: "var(--border)",
                    color: "var(--text-dim)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "var(--panel-2)";
                    e.currentTarget.style.borderColor =
                      "var(--hover-border)";
                    e.currentTarget.style.color =
                      "var(--text)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background =
                      "var(--panel)";
                    e.currentTarget.style.borderColor =
                      "var(--border)";
                    e.currentTarget.style.color =
                      "var(--text-dim)";
                  }}
                >
                  Explore contests
                </Link>
              </div>

              {/* Platform indicators */}
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: "var(--lc)",
                    }}
                  />

                  <span
                    className="text-[11px] font-medium"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    LeetCode
                  </span>
                </div>

                <div
                  className="h-3.5 w-px"
                  style={{
                    background: "var(--border)",
                  }}
                />

                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: "var(--cf)",
                    }}
                  />

                  <span
                    className="text-[11px] font-medium"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Codeforces
                  </span>
                </div>

                <div
                  className="h-3.5 w-px"
                  style={{
                    background: "var(--border)",
                  }}
                />

                <div className="flex items-center gap-2">
                  <FiUsers
                    size={13}
                    style={{
                      color: "var(--text-faint)",
                    }}
                  />

                  <span
                    className="text-[11px] font-medium"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Friends
                  </span>
                </div>
              </div>
            </div>

            {/* ================================================= */}
            {/* DASHBOARD PREVIEW */}
            {/* ================================================= */}

            <div className="relative mx-auto w-full max-w-[540px] lg:ml-auto">
              {/* Outer glow */}
              <div
                className="pointer-events-none absolute inset-8 rounded-[32px] blur-3xl"
                style={{
                  background:
                    "color-mix(in srgb, var(--timeline-accent) 8%, transparent)",
                }}
              />

              <div
                className="relative rounded-[24px] border p-2"
                style={{
                  background:
                    "color-mix(in srgb, var(--panel) 90%, transparent)",
                  borderColor: "var(--border)",
                  boxShadow: "var(--shadow-lg)",
                }}
              >
                <div
                  className="overflow-hidden rounded-[18px] border"
                  style={{
                    background: "var(--bg)",
                    borderColor: "var(--border-soft)",
                  }}
                >
                  {/* Preview header */}
                  <div
                    className="flex items-center justify-between border-b px-4 py-3.5"
                    style={{
                      background: "var(--panel)",
                      borderColor: "var(--border-soft)",
                    }}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-7 w-7 items-center justify-center rounded-lg"
                        style={{
                          background:
                            "color-mix(in srgb, var(--timeline-accent) 10%, var(--panel-2))",
                          color:
                            "var(--timeline-accent)",
                        }}
                      >
                        <FiCode size={14} />
                      </div>

                      <div>
                        <p
                          className="text-[10px] font-bold"
                          style={{
                            color: "var(--text)",
                          }}
                        >
                          Coding Overview
                        </p>

                        <p
                          className="text-[8px]"
                          style={{
                            color: "var(--text-faint)",
                          }}
                        >
                          Your current progress
                        </p>
                      </div>
                    </div>

                    <span
                      className="rounded-md border px-2 py-1 text-[8px] font-semibold"
                      style={{
                        background: "var(--panel-2)",
                        borderColor: "var(--border-soft)",
                        color: "var(--text-faint)",
                      }}
                    >
                      This year
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2 p-3.5">
                    {[
                      {
                        label: "Solved",
                        value: "486",
                        icon: <FiCheck size={12} />,
                      },
                      {
                        label: "Rating",
                        value: "1,446",
                        icon: <FiTrendingUp size={12} />,
                      },
                      {
                        label: "Streak",
                        value: "24d",
                        icon: <FiRefreshCw size={12} />,
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-xl border p-3"
                        style={{
                          background: "var(--panel)",
                          borderColor:
                            "var(--border-soft)",
                        }}
                      >
                        <div
                          className="mb-2 flex items-center justify-between"
                          style={{
                            color:
                              "var(--text-faint)",
                          }}
                        >
                          <span className="text-[8px] font-medium">
                            {stat.label}
                          </span>

                          {stat.icon}
                        </div>

                        <p
                          className="text-[17px] font-bold tracking-tight"
                          style={{
                            color: "var(--text)",
                          }}
                        >
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Chart */}
                  <div
                    className="mx-3.5 mb-3.5 rounded-xl border p-3.5"
                    style={{
                      background: "var(--panel)",
                      borderColor: "var(--border-soft)",
                    }}
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p
                          className="text-[9px] font-semibold"
                          style={{
                            color: "var(--text-dim)",
                          }}
                        >
                          Rating progress
                        </p>

                        <p
                          className="mt-0.5 text-[8px]"
                          style={{
                            color: "var(--text-faint)",
                          }}
                        >
                          Last 6 months
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1 text-[8px]">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              background:
                                "var(--lc)",
                            }}
                          />
                          <span
                            style={{
                              color:
                                "var(--text-faint)",
                            }}
                          >
                            LC
                          </span>
                        </span>

                        <span className="flex items-center gap-1 text-[8px]">
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              background:
                                "var(--cf)",
                            }}
                          />
                          <span
                            style={{
                              color:
                                "var(--text-faint)",
                            }}
                          >
                            CF
                          </span>
                        </span>
                      </div>
                    </div>

                    {/* Fake chart */}
                    <div className="relative h-[125px]">
                      <div
                        className="absolute inset-x-0 top-0 border-t border-dashed"
                        style={{
                          borderColor:
                            "var(--border-soft)",
                        }}
                      />

                      <div
                        className="absolute inset-x-0 top-1/2 border-t border-dashed"
                        style={{
                          borderColor:
                            "var(--border-soft)",
                        }}
                      />

                      <div
                        className="absolute inset-x-0 bottom-0 border-t border-dashed"
                        style={{
                          borderColor:
                            "var(--border-soft)",
                        }}
                      />

                      {/* LC line */}
                      <svg
                        viewBox="0 0 500 125"
                        className="absolute inset-0 h-full w-full overflow-visible"
                        preserveAspectRatio="none"
                      >
                        <path
                          d="M0 98 C55 94 65 82 105 86 C145 90 165 61 205 67 C245 73 260 49 305 53 C350 57 365 30 405 38 C440 45 460 23 500 18"
                          fill="none"
                          stroke="var(--lc)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />

                        <path
                          d="M0 108 C55 106 75 96 115 100 C155 104 175 87 215 91 C255 95 280 72 315 79 C355 87 375 60 410 66 C445 72 465 50 500 55"
                          fill="none"
                          stroke="var(--cf)"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                        />
                      </svg>

                      <div className="absolute bottom-0 left-0 right-0 flex justify-between pt-2">
                        {[
                          "Apr",
                          "May",
                          "Jun",
                          "Jul",
                          "Aug",
                          "Sep",
                        ].map((month) => (
                          <span
                            key={month}
                            className="text-[7px]"
                            style={{
                              color:
                                "var(--text-faint)",
                            }}
                          >
                            {month}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom activity */}
                  <div className="grid grid-cols-2 gap-2 px-3.5 pb-3.5">
                    <div
                      className="rounded-xl border p-3"
                      style={{
                        background: "var(--panel)",
                        borderColor:
                          "var(--border-soft)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[8px] font-medium"
                          style={{
                            color:
                              "var(--text-faint)",
                          }}
                        >
                          Current streak
                        </span>

                        <FiTrendingUp
                          size={11}
                          style={{
                            color:
                              "var(--success)",
                          }}
                        />
                      </div>

                      <p
                        className="mt-1.5 text-[14px] font-bold"
                        style={{
                          color: "var(--text)",
                        }}
                      >
                        24 days
                      </p>
                    </div>

                    <div
                      className="rounded-xl border p-3"
                      style={{
                        background: "var(--panel)",
                        borderColor:
                          "var(--border-soft)",
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="text-[8px] font-medium"
                          style={{
                            color:
                              "var(--text-faint)",
                          }}
                        >
                          Contests
                        </span>

                        <FiBarChart2
                          size={11}
                          style={{
                            color:
                              "var(--timeline-accent)",
                          }}
                        />
                      </div>

                      <p
                        className="mt-1.5 text-[14px] font-bold"
                        style={{
                          color: "var(--text)",
                        }}
                      >
                        18 attended
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating platform badge */}
              <div
                className="absolute -left-3 top-12 hidden rounded-xl border px-3 py-2 shadow-[var(--shadow-md)] sm:block"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: "var(--lc)",
                    }}
                  />

                  <span
                    className="text-[9px] font-semibold"
                    style={{
                      color: "var(--text-dim)",
                    }}
                  >
                    LeetCode synced
                  </span>

                  <FiCheck
                    size={11}
                    style={{
                      color: "var(--success)",
                    }}
                  />
                </div>
              </div>

              <div
                className="absolute -bottom-3 -right-3 hidden rounded-xl border px-3 py-2 shadow-[var(--shadow-md)] sm:block"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: "var(--cf)",
                    }}
                  />

                  <span
                    className="text-[9px] font-semibold"
                    style={{
                      color: "var(--text-dim)",
                    }}
                  >
                    Codeforces synced
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================== */}
      {/* PLATFORM SECTION */}
      {/* ===================================================== */}

      <section
        className="border-y"
        style={{
          background: "var(--panel)",
          borderColor: "var(--border-soft)",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 sm:justify-between">
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{
                color: "var(--text-faint)",
              }}
            >
              Everything you need to track
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    background: "var(--lc)",
                  }}
                />

                <span
                  className="text-[11px] font-semibold"
                  style={{
                    color: "var(--text-dim)",
                  }}
                >
                  LeetCode
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{
                    background: "var(--cf)",
                  }}
                />

                <span
                  className="text-[11px] font-semibold"
                  style={{
                    color: "var(--text-dim)",
                  }}
                >
                  Codeforces
                </span>
              </div>

              <div className="flex items-center gap-2">
                <FiUsers
                  size={13}
                  style={{
                    color: "var(--timeline-accent)",
                  }}
                />

                <span
                  className="text-[11px] font-semibold"
                  style={{
                    color: "var(--text-dim)",
                  }}
                >
                  Friends
                </span>
              </div>

              <div className="flex items-center gap-2">
                <FiBarChart2
                  size={13}
                  style={{
                    color: "var(--text-faint)",
                  }}
                />

                <span
                  className="text-[11px] font-semibold"
                  style={{
                    color: "var(--text-dim)",
                  }}
                >
                  Analytics
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================== */}
      {/* FEATURES */}
      {/* ===================================================== */}

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span
            className="text-[10px] font-bold uppercase tracking-[0.16em]"
            style={{
              color: "var(--timeline-accent)",
            }}
          >
            Built around your progress
          </span>

          <h2
            className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl"
            style={{
              color: "var(--text)",
            }}
          >
            Everything in one focused dashboard.
          </h2>

          <p
            className="mt-4 text-[13px] leading-6"
            style={{
              color: "var(--text-faint)",
            }}
          >
            Stop jumping between platforms to understand your
            progress. BigOh brings the important pieces together.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: <FiBarChart2 size={18} />,
              title: "Deep statistics",
              description:
                "See ratings, solved problems, difficulty breakdowns, contest history, and more.",
            },
            {
              icon: <FiTrendingUp size={18} />,
              title: "Track your growth",
              description:
                "Follow rating changes, streaks, activity, and your coding progress over time.",
            },
            {
              icon: <FiRefreshCw size={18} />,
              title: "Stay in sync",
              description:
                "Keep your LeetCode and Codeforces data together with refreshed platform profiles.",
            },
            {
              icon: <FiUsers size={18} />,
              title: "Compete with friends",
              description:
                "Find friends, compare stats, and see how your coding journey is progressing.",
            },
            {
              icon: <FiCode size={18} />,
              title: "Contest focused",
              description:
                "Keep upcoming and past contests close so you never lose track of your next challenge.",
            },
            {
              icon: <FiCheck size={18} />,
              title: "One clean profile",
              description:
                "Your coding identity, statistics, activity, and achievements in one place.",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border p-5 transition-colors duration-200 ease-out"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor =
                  "var(--hover-border)";
                e.currentTarget.style.background =
                  "var(--panel-2)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor =
                  "var(--border)";
                e.currentTarget.style.background =
                  "var(--panel)";
              }}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl border transition-colors duration-200"
                style={{
                  background:
                    "color-mix(in srgb, var(--timeline-accent) 7%, var(--panel))",
                  borderColor:
                    "color-mix(in srgb, var(--timeline-accent) 18%, var(--border))",
                  color: "var(--timeline-accent)",
                }}
              >
                {feature.icon}
              </div>

              <h3
                className="mt-4 text-[14px] font-bold"
                style={{
                  color: "var(--text)",
                }}
              >
                {feature.title}
              </h3>

              <p
                className="mt-2 text-[12px] leading-5"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ===================================================== */}
      {/* CTA */}
      {/* ===================================================== */}

      <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
        <div
          className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl border px-6 py-12 text-center sm:px-10"
          style={{
            background:
              "color-mix(in srgb, var(--timeline-accent) 5%, var(--panel))",
            borderColor:
              "color-mix(in srgb, var(--timeline-accent) 18%, var(--border))",
          }}
        >
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
            style={{
              background:
                "color-mix(in srgb, var(--timeline-accent) 7%, transparent)",
            }}
          />

          <div className="relative">
            <div
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-xl border"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
                color: "var(--timeline-accent)",
              }}
            >
              <FiCode size={18} />
            </div>

            <h2
              className="mt-5 text-2xl font-bold tracking-tight sm:text-3xl"
              style={{
                color: "var(--text)",
              }}
            >
              Ready to track your journey?
            </h2>

            <p
              className="mx-auto mt-3 max-w-lg text-[12px] leading-5 sm:text-[13px]"
              style={{
                color: "var(--text-faint)",
              }}
            >
              Connect your coding profiles, see your progress,
              follow contests, and start building a clearer picture
              of your growth.
            </p>

            <Link
              href="/login"
              className="group mt-6 inline-flex items-center gap-2 rounded-xl border px-5 py-3 text-[12px] font-semibold transition-colors duration-200 ease-out"
              style={{
                background: "var(--btn-primary-bg)",
                borderColor: "var(--btn-primary-bg)",
                color: "var(--btn-primary-text)",
                boxShadow: "var(--shadow-sm)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background =
                  "var(--btn-primary-hover)";
                e.currentTarget.style.borderColor =
                  "var(--btn-primary-hover)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background =
                  "var(--btn-primary-bg)";
                e.currentTarget.style.borderColor =
                  "var(--btn-primary-bg)";
              }}
            >
              Get started

              <FiArrowRight
                size={14}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Page;