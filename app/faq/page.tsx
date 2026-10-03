"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import {
  FiArrowRight,
  FiChevronDown,
  FiCode,
  FiHelpCircle,
  FiSearch,
  FiShield,
  FiUsers,
} from "react-icons/fi";

type FAQ = {
  question: string;
  answer: string;
  category: string;
};

const categories = [
  "All",
  "Getting Started",
  "Platforms",
  "Statistics",
  "Contests",
  "Friends",
  "Account",
];

const faqs: FAQ[] = [
  {
    category: "Getting Started",
    question: "What is BigOh?",
    answer:
      "BigOh is a coding performance dashboard that brings your competitive programming activity into one place. You can track your LeetCode and Codeforces statistics, contests, streaks, submissions, and compare your progress with friends.",
  },
  {
    category: "Getting Started",
    question: "How do I get started?",
    answer:
      "Create an account using Google, choose your BigOh user ID, and connect your coding profiles. Once your platforms are connected, BigOh can organize your coding statistics and activity into your dashboard.",
  },
  {
    category: "Getting Started",
    question: "Is BigOh free to use?",
    answer:
      "BigOh is designed as a personal coding progress and analytics platform. Your core profile, statistics, contest tracking, and friend features are available without requiring a separate subscription.",
  },
  {
    category: "Platforms",
    question: "Which coding platforms are supported?",
    answer:
      "BigOh currently focuses on LeetCode and Codeforces. Your platform profiles can be connected separately, allowing their statistics and activity to be displayed together.",
  },
  {
    category: "Platforms",
    question: "Do I need to connect both LeetCode and Codeforces?",
    answer:
      "No. You can connect either platform independently. If both are connected, BigOh can give you a combined view of your coding activity while still keeping platform-specific statistics separate.",
  },
  {
    category: "Platforms",
    question: "How often is my platform data updated?",
    answer:
      "BigOh uses refreshed platform data rather than requesting everything on every page load. Refreshes are subject to the platform's data availability and BigOh's refresh cooldown.",
  },
  {
    category: "Statistics",
    question: "What statistics can I see?",
    answer:
      "Depending on the connected platform, BigOh can display ratings, contest history, problems solved, difficulty breakdowns, submission activity, streaks, rating changes, and other platform-specific statistics.",
  },
  {
    category: "Statistics",
    question: "Can I see my coding activity as a heatmap?",
    answer:
      "Yes. BigOh can visualize submission activity over time. You can view combined activity or focus on an individual platform to better understand your consistency.",
  },
  {
    category: "Statistics",
    question: "Are my LeetCode and Codeforces ratings combined?",
    answer:
      "No. Ratings from different platforms represent different systems and are therefore kept separate. BigOh can display them together for easier comparison, but it does not merge them into a single rating.",
  },
  {
    category: "Contests",
    question: "Can I track upcoming contests?",
    answer:
      "Yes. The contest tracker brings upcoming LeetCode and Codeforces contests into one place so you can quickly see what is coming up and open the original contest page.",
  },
  {
    category: "Contests",
    question: "Does BigOh track past contests too?",
    answer:
      "Yes. Contest history can be used to understand your participation and rating progression over time, depending on the data available from the connected platform.",
  },
  {
    category: "Friends",
    question: "Can I add friends on BigOh?",
    answer:
      "Yes. You can discover other BigOh users and send friend requests. Once a request is accepted, you can access the available friend comparison features.",
  },
  {
    category: "Friends",
    question: "What can I compare with my friends?",
    answer:
      "BigOh can compare relevant coding metrics such as platform ratings, problems solved, streaks, difficulty distribution, activity, and rating progression.",
  },
  {
    category: "Account",
    question: "Can I edit my profile?",
    answer:
      "Yes. Your profile can contain information such as your name, bio, education, social links, and connected coding platform profiles. You can update these details from your profile settings.",
  },
  {
    category: "Account",
    question: "Is my account data private?",
    answer:
      "Your account information and authentication data should be handled according to BigOh's privacy and authentication configuration. Public profile information should only include the information intended to be visible to other BigOh users.",
  },
];

const Page = () => {
  const [activeCategory, setActiveCategory] = useState("All");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [search, setSearch] = useState("");

  const filteredFAQs = useMemo(() => {
    const query = search.trim().toLowerCase();

    return faqs.filter((faq) => {
      const matchesCategory =
        activeCategory === "All" ||
        faq.category === activeCategory;

      const matchesSearch =
        !query ||
        faq.question.toLowerCase().includes(query) ||
        faq.answer.toLowerCase().includes(query) ||
        faq.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setOpenIndex(null);
  };

  return (
    <main
      className="min-h-screen"
      style={{
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* ===================================================== */}
      {/* HERO */}
      {/* ===================================================== */}

      <section className="relative overflow-hidden">
        {/* Ambient accent */}
        <div
          className="pointer-events-none absolute left-1/2 top-[-180px] h-[430px] w-[650px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "color-mix(in srgb, var(--timeline-accent) 6%, transparent)",
          }}
        />

        <div className="relative mx-auto max-w-5xl px-4 pb-12 pt-16 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
          {/* Small label */}
          <div className="flex justify-center">
            <div
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5"
              style={{
                background:
                  "color-mix(in srgb, var(--timeline-accent) 6%, var(--panel))",
                borderColor:
                  "color-mix(in srgb, var(--timeline-accent) 20%, var(--border))",
              }}
            >
              <FiHelpCircle
                size={12}
                style={{
                  color: "var(--timeline-accent)",
                }}
              />

              <span
                className="text-[10px] font-semibold uppercase tracking-[0.14em]"
                style={{
                  color: "var(--text-dim)",
                }}
              >
                Help Center
              </span>
            </div>
          </div>

          <div className="mx-auto mt-5 max-w-2xl text-center">
            <h1
              className="text-4xl font-bold tracking-[-0.035em] sm:text-5xl"
              style={{
                color: "var(--text)",
              }}
            >
              Frequently asked
              <span
                className="block"
                style={{
                  color: "var(--timeline-accent)",
                }}
              >
                questions.
              </span>
            </h1>

            <p
              className="mx-auto mt-4 max-w-xl text-[13px] leading-6 sm:text-[14px]"
              style={{
                color: "var(--text-faint)",
              }}
            >
              Find answers about your BigOh profile, platform
              connections, statistics, contests, and friends.
            </p>
          </div>

          {/* Search */}
          <div className="mx-auto mt-8 max-w-2xl">
            <div
              className="group flex h-12 items-center gap-3 rounded-xl border px-4 transition-colors duration-200"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
              onFocusCapture={(e) => {
                e.currentTarget.style.borderColor =
                  "var(--timeline-accent)";
              }}
              onBlurCapture={(e) => {
                e.currentTarget.style.borderColor =
                  "var(--border)";
              }}
            >
              <FiSearch
                size={17}
                style={{
                  color: "var(--text-faint)",
                }}
              />

              <input
                type="text"
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                placeholder="Search your question..."
                className="h-full min-w-0 flex-1 bg-transparent text-[12px] outline-none placeholder:opacity-70 sm:text-[13px]"
                style={{
                  color: "var(--text)",
                }}
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="rounded-md px-2 py-1 text-[10px] font-medium transition-colors duration-200"
                  style={{
                    color: "var(--text-faint)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color =
                      "var(--text)";
                    e.currentTarget.style.background =
                      "var(--panel-2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color =
                      "var(--text-faint)";
                    e.currentTarget.style.background =
                      "transparent";
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ===================================================== */}
      {/* FAQ CONTENT */}
      {/* ===================================================== */}

      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        {/* Category filters */}
        <div className="mb-8 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((category) => {
            const active = activeCategory === category;

            return (
              <button
                key={category}
                type="button"
                onClick={() =>
                  handleCategoryChange(category)
                }
                className="shrink-0 rounded-lg border px-3 py-2 text-[10px] font-semibold transition-colors duration-200 ease-out sm:text-[11px] hover:border-[var(--timeline-accent) hover:cursor-pointer]"
                style={{
                  background: active
                    ? "var(--panel)"
                    : "var(--panel-2)",
                  borderColor: active
                    ? "var(--timeline-accent)"
                    : "var(--border-soft)",
                  color: active
                    ? "var(--text)"
                    : "var(--text-faint)",
                  boxShadow: active
                    ? "var(--shadow-sm)"
                    : "none",
                    
                }}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Result count */}
        <div className="mb-3 flex items-center justify-between">
          <p
            className="text-[10px] font-medium"
            style={{
              color: "var(--text-faint)",
            }}
          >
            {filteredFAQs.length}{" "}
            {filteredFAQs.length === 1
              ? "question"
              : "questions"}
          </p>

          {search && (
            <p
              className="truncate text-[10px]"
              style={{
                color: "var(--text-faint)",
              }}
            >
              Results for "{search}"
            </p>
          )}
        </div>

        {/* FAQ list */}
        <div className="space-y-2.5">
          {filteredFAQs.map((faq, index) => {
            const isOpen = openIndex === index;

            return (
              <div
                key={`${faq.category}-${faq.question}`}
                className="overflow-hidden rounded-xl border transition-colors duration-200 ease-out"
                style={{
                  background: isOpen
                    ? "var(--panel)"
                    : "var(--panel)",
                  borderColor: isOpen
                    ? "var(--hover-border)"
                    : "var(--border)",
                  boxShadow: isOpen
                    ? "var(--shadow-sm)"
                    : "none",
                }}
              >
                <button
                  type="button"
                  onClick={() =>
                    setOpenIndex(
                      isOpen ? null : index,
                    )
                  }
                  className="flex w-full items-center gap-4 px-4 py-4 text-left sm:px-5"
                >
                  {/* Number */}
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-[9px] font-bold"
                    style={{
                      background: isOpen
                        ? "color-mix(in srgb, var(--timeline-accent) 8%, var(--panel))"
                        : "var(--panel-2)",
                      borderColor: isOpen
                        ? "color-mix(in srgb, var(--timeline-accent) 22%, var(--border))"
                        : "var(--border-soft)",
                      color: isOpen
                        ? "var(--timeline-accent)"
                        : "var(--text-faint)",
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  {/* Question */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-[12px] font-semibold sm:text-[13px]"
                        style={{
                          color: isOpen
                            ? "var(--text)"
                            : "var(--text-dim)",
                        }}
                      >
                        {faq.question}
                      </span>

                      <span
                        className="rounded-md px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide"
                        style={{
                          background:
                            "var(--panel-2)",
                          color:
                            "var(--text-faint)",
                        }}
                      >
                        {faq.category}
                      </span>
                    </div>
                  </div>

                  {/* Chevron */}
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-200"
                    style={{
                      background: isOpen
                        ? "var(--panel-2)"
                        : "transparent",
                      color: isOpen
                        ? "var(--timeline-accent)"
                        : "var(--text-faint)",
                    }}
                  >
                    <FiChevronDown
                      size={15}
                      className="transition-transform duration-200 ease-out"
                      style={{
                        transform: isOpen
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                      }}
                    />
                  </span>
                </button>

                {/* Answer */}
                <div
                  className="grid transition-[grid-template-rows] duration-300 ease-out"
                  style={{
                    gridTemplateRows: isOpen
                      ? "1fr"
                      : "0fr",
                  }}
                >
                  <div className="overflow-hidden">
                    <div
                      className="border-t px-4 pb-5 pt-4 sm:px-5 sm:pl-[68px]"
                      style={{
                        borderColor:
                          "var(--border-soft)",
                      }}
                    >
                      <p
                        className="max-w-3xl text-[12px] leading-6 sm:text-[13px]"
                        style={{
                          color: "var(--text-faint)",
                        }}
                      >
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredFAQs.length === 0 && (
          <div
            className="rounded-2xl border px-6 py-14 text-center"
            style={{
              background: "var(--panel)",
              borderColor: "var(--border)",
            }}
          >
            <div
              className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border"
              style={{
                background: "var(--panel-2)",
                borderColor:
                  "var(--border-soft)",
                color: "var(--text-faint)",
              }}
            >
              <FiSearch size={18} />
            </div>

            <h3
              className="mt-4 text-[14px] font-bold"
              style={{
                color: "var(--text)",
              }}
            >
              No questions found
            </h3>

            <p
              className="mx-auto mt-2 max-w-sm text-[11px] leading-5"
              style={{
                color: "var(--text-faint)",
              }}
            >
              Try searching with a different phrase or
              choose another category.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("All");
              }}
              className="mt-4 rounded-lg border px-3.5 py-2 text-[10px] font-semibold transition-colors duration-200"
              style={{
                background: "var(--panel-2)",
                borderColor: "var(--border)",
                color: "var(--text-dim)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background =
                  "var(--panel)";
                e.currentTarget.style.color =
                  "var(--text)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background =
                  "var(--panel-2)";
                e.currentTarget.style.color =
                  "var(--text-dim)";
              }}
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      {/* ===================================================== */}
      {/* CONTACT CTA */}
      {/* ===================================================== */}

      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div
          className="mx-auto max-w-5xl overflow-hidden rounded-2xl border"
          style={{
            background:
              "color-mix(in srgb, var(--timeline-accent) 5%, var(--panel))",
            borderColor:
              "color-mix(in srgb, var(--timeline-accent) 18%, var(--border))",
          }}
        >
          <div className="flex flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-start gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                  color: "var(--timeline-accent)",
                }}
              >
                <FiHelpCircle size={16} />
              </div>

              <div>
                <h2
                  className="text-[13px] font-bold"
                  style={{
                    color: "var(--text)",
                  }}
                >
                  Still have a question?
                </h2>

                <p
                  className="mt-1 text-[11px]"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  Can't find what you're looking for?
                  Get in touch with us.
                </p>
              </div>
            </div>

            <Link
              href="/support"
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-[11px] font-semibold transition-colors duration-200 ease-out"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
                color: "var(--text-dim)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background =
                  "var(--panel-2)";
                e.currentTarget.style.borderColor =
                  "var(--timeline-accent)";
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
              Contact us

              <FiArrowRight
                size={13}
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