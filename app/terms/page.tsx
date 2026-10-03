"use client";

import Link from "next/link";

import {
  FiArrowRight,
  FiBookOpen,
  FiCheckCircle,
  FiCode,
  FiFileText,
  FiInfo,
  FiLock,
  FiShield,
} from "react-icons/fi";

const sections = [
  {
    id: "acceptance",
    number: "01",
    title: "Acceptance of Terms",
    content: (
      <>
        <p>
          By accessing or using BigOh, you agree to these Terms of
          Service. If you do not agree with these terms, please do
          not use the platform.
        </p>
        <p>
          These terms apply to all visitors, registered users, and
          anyone who accesses or uses BigOh.
        </p>
      </>
    ),
  },
  {
    id: "account",
    number: "02",
    title: "Your Account",
    content: (
      <>
        <p>
          You may need to create an account to access certain BigOh
          features. You are responsible for keeping your account
          information accurate and for maintaining the security of
          your account.
        </p>
        <p>
          When creating an account, you agree to provide information
          that is accurate and up to date. You should not use another
          person's identity or account.
        </p>
      </>
    ),
  },
  {
    id: "platforms",
    number: "03",
    title: "Third-Party Platforms",
    content: (
      <>
        <p>
          BigOh connects with third-party coding platforms such as
          LeetCode and Codeforces to display publicly available or
          user-provided coding statistics.
        </p>
        <p>
          BigOh does not own or control these third-party platforms.
          Their availability, data, APIs, terms, and privacy policies
          are governed by those platforms independently.
        </p>
        <p>
          By connecting a coding profile, you confirm that you have
          the right to provide or access the profile information you
          connect to BigOh.
        </p>
      </>
    ),
  },
  {
    id: "data",
    number: "04",
    title: "Your Data",
    content: (
      <>
        <p>
          BigOh stores information necessary to provide its features,
          such as your account details, profile information, connected
          platform handles, and statistics retrieved from supported
          platforms.
        </p>
        <p>
          You are responsible for ensuring that information you add
          to your profile is appropriate and does not violate another
          person's rights.
        </p>
        <p>
          For more information about how information is handled,
          please review the applicable privacy policy.
        </p>
      </>
    ),
  },
  {
    id: "acceptable-use",
    number: "05",
    title: "Acceptable Use",
    content: (
      <>
        <p>
          You agree to use BigOh responsibly and only for lawful
          purposes.
        </p>

        <ul>
          <li>Do not attempt to gain unauthorized access to BigOh.</li>
          <li>
            Do not interfere with the platform or its underlying
            services.
          </li>
          <li>
            Do not intentionally submit malicious, misleading, or
            harmful content.
          </li>
          <li>
            Do not abuse automated systems, APIs, or refresh
            mechanisms.
          </li>
          <li>
            Do not use BigOh to violate applicable laws or the rights
            of others.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "content",
    number: "06",
    title: "User Content",
    content: (
      <>
        <p>
          You may add profile information such as your name, bio,
          education details, and social links.
        </p>
        <p>
          You retain responsibility for the content you provide.
          You should only publish information that you are comfortable
          sharing with the visibility settings provided by the
          platform.
        </p>
        <p>
          BigOh may remove content that violates these terms or
          interferes with the safety and operation of the platform.
        </p>
      </>
    ),
  },
  {
    id: "availability",
    number: "07",
    title: "Platform Availability",
    content: (
      <>
        <p>
          BigOh is provided on an ongoing basis, but uninterrupted
          availability cannot be guaranteed.
        </p>
        <p>
          Features may occasionally be unavailable because of
          maintenance, technical issues, third-party platform
          changes, network problems, or other circumstances outside
          our control.
        </p>
        <p>
          Statistics and contest information may also differ from
          the original coding platforms because BigOh depends on
          external data sources.
        </p>
      </>
    ),
  },
  {
    id: "intellectual-property",
    number: "08",
    title: "Intellectual Property",
    content: (
      <>
        <p>
          The BigOh platform, including its original design, branding,
          interface, software, and content created by BigOh, belongs
          to BigOh or its respective licensors unless otherwise
          stated.
        </p>
        <p>
          You may not copy, reproduce, modify, distribute, or
          commercially exploit BigOh's proprietary materials without
          appropriate permission.
        </p>
      </>
    ),
  },
  {
    id: "termination",
    number: "09",
    title: "Account Suspension or Termination",
    content: (
      <>
        <p>
          Access to BigOh may be suspended or terminated if an account
          is used in a way that violates these terms, compromises the
          platform, or creates a security or legal risk.
        </p>
        <p>
          You may also stop using BigOh at any time and request
          appropriate account or data actions where supported.
        </p>
      </>
    ),
  },
  {
    id: "disclaimer",
    number: "10",
    title: "Disclaimer",
    content: (
      <>
        <p>
          BigOh provides coding statistics and analytics for
          informational purposes. The platform should not be treated
          as the authoritative source for information belonging to
          third-party coding platforms.
        </p>
        <p>
          Where statistics, rankings, contest details, or other
          information are retrieved from external services, those
          services remain the original source of that information.
        </p>
      </>
    ),
  },
  {
    id: "changes",
    number: "11",
    title: "Changes to These Terms",
    content: (
      <>
        <p>
          These Terms of Service may be updated from time to time as
          BigOh evolves or new features are introduced.
        </p>
        <p>
          When material changes are made, the updated version will be
          published on this page. Your continued use of BigOh after
          changes become effective means you accept the updated
          terms.
        </p>
      </>
    ),
  },
  {
    id: "contact",
    number: "12",
    title: "Contact",
    content: (
      <>
        <p>
          If you have questions about these Terms of Service or need
          clarification about a BigOh feature, you can contact us
          through the contact page.
        </p>

        <Link
          href="/contact"
          className="group mt-4 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[12px] font-semibold transition-colors duration-200"
          style={{
            background: "var(--panel-2)",
            borderColor: "var(--border)",
            color: "var(--text-dim)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "var(--panel)";
            e.currentTarget.style.borderColor = "var( --timeline-accent)";
            e.currentTarget.style.color = "var(--text)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "var(--panel-2)";
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.color = "var(--text-dim)";
          }}
        >
          Contact us
          <FiArrowRight
            size={14}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </Link>
      </>
    ),
  },
];

const Page = () => {
  return (
    <main
      className="min-h-screen"
      style={{
        background: "var(--bg)",
        color: "var(--text)",
      }}
    >
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute left-1/2 top-[-180px] h-[430px] w-[650px] -translate-x-1/2 rounded-full blur-3xl"
          style={{
            background:
              "color-mix(in srgb, var(--timeline-accent) 6%, transparent)",
          }}
        />

        <div className="relative mx-auto max-w-5xl px-4 pb-12 pt-16 sm:px-6 sm:pb-16 sm:pt-20 lg:px-8">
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
              <FiFileText
                size={14}
                style={{
                  color: "var(--timeline-accent)",
                }}
              />

              <span
                className="text-[12px] font-semibold uppercase tracking-[0.14em]"
                style={{
                  color: "var(--text-dim)",
                }}
              >
                Terms of Service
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
              Simple rules for
              <span
                className="block"
                style={{
                  color: "var(--timeline-accent)",
                }}
              >
                using BigOh.
              </span>
            </h1>

            <p
              className="mx-auto mt-4 max-w-xl text-[15px] leading-7 sm:text-[16px]"
              style={{
                color: "var(--text-faint)",
              }}
            >
              These terms explain the basic rules, responsibilities,
              and expectations for using the BigOh platform.
            </p>
          </div>

          {/* Last updated */}
          <div className="mt-7 flex justify-center">
            <div
              className="inline-flex items-center gap-2 rounded-lg border px-3 py-2"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
              }}
            >
              <FiInfo
                size={14}
                style={{
                  color: "var(--text-faint)",
                }}
              />

              <span
                className="text-[11px]"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Last updated: September 2026
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main */}
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
          {/* Sidebar */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div
              className="rounded-2xl border p-4"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div className="flex items-center gap-2 px-2 pb-3">
                <FiBookOpen
                  size={15}
                  style={{
                    color: "var(--timeline-accent)",
                  }}
                />

                <span
                  className="text-[12px] font-bold"
                  style={{
                    color: "var(--text)",
                  }}
                >
                  On this page
                </span>
              </div>

              <nav className="space-y-0.5">
                {sections.map((section) => (
                  <a
                    key={section.id}
                    href={`#${section.id}`}
                    className="group flex items-center gap-2 rounded-lg px-2 py-2 transition-colors duration-200"
                    style={{
                      color: "var(--text-faint)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background =
                        "var(--panel-2)";
                      e.currentTarget.style.color = "var(--text)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color =
                        "var(--text-faint)";
                    }}
                  >
                    <span
                      className="font-mono text-[10px]"
                      style={{
                        color: "var(--timeline-accent)",
                      }}
                    >
                      {section.number}
                    </span>

                    <span className="truncate text-[11px]">
                      {section.title}
                    </span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Terms content */}
          <div className="space-y-3">
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-24 rounded-2xl border p-5 sm:p-7"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-[11px] font-bold"
                    style={{
                      background:
                        "color-mix(in srgb, var(--timeline-accent) 7%, var(--panel))",
                      borderColor:
                        "color-mix(in srgb, var(--timeline-accent) 20%, var(--border))",
                      color: "var(--timeline-accent)",
                    }}
                  >
                    {section.number}
                  </div>

                  <div className="min-w-0 flex-1">
                    <h2
                      className="text-[17px] font-bold tracking-[-0.015em]"
                      style={{
                        color: "var(--text)",
                      }}
                    >
                      {section.title}
                    </h2>

                    <div
                      className="terms-content mt-4 space-y-3 text-[13px] leading-6"
                      style={{
                        color: "var(--text-faint)",
                      }}
                    >
                      {section.content}
                    </div>
                  </div>
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>

      {/* Trust / responsibility strip */}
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
          <div className="grid gap-5 px-5 py-7 sm:grid-cols-3 sm:px-7">
            <div className="flex items-start gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                  color: "var(--timeline-accent)",
                }}
              >
                <FiShield size={16} />
              </div>

              <div>
                <h3
                  className="text-[14px] font-bold"
                  style={{
                    color: "var(--text)",
                  }}
                >
                  Responsible use
                </h3>

                <p
                  className="mt-1 text-[12px] leading-5"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  Use BigOh fairly and respect the platform and other
                  users.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                  color: "var(--timeline-accent)",
                }}
              >
                <FiLock size={16} />
              </div>

              <div>
                <h3
                  className="text-[14px] font-bold"
                  style={{
                    color: "var(--text)",
                  }}
                >
                  Account security
                </h3>

                <p
                  className="mt-1 text-[12px] leading-5"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  Keep your account information secure and accurate.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                  color: "var(--timeline-accent)",
                }}
              >
                <FiCheckCircle size={16} />
              </div>

              <div>
                <h3
                  className="text-[14px] font-bold"
                  style={{
                    color: "var(--text)",
                  }}
                >
                  Clear expectations
                </h3>

                <p
                  className="mt-1 text-[12px] leading-5"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  These terms help keep BigOh useful for everyone.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div
          className="mx-auto max-w-5xl overflow-hidden rounded-2xl border"
          style={{
            background: "var(--panel)",
            borderColor: "var(--border)",
          }}
        >
          <div className="flex flex-col gap-4 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div>
              <p
                className="text-[15px] font-bold"
                style={{
                  color: "var(--text)",
                }}
              >
                Have questions about these terms?
              </p>

              <p
                className="mt-1.5 text-[12px]"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                We're happy to clarify anything you are unsure
                about.
              </p>
            </div>

            <Link
              href="/contact"
              className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-[12px] font-semibold transition-colors duration-200"
              style={{
                background: "var(--panel-2)",
                borderColor: "var(--border)",
                color: "var(--text-dim)",
                boxShadow : "none"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = "var( --timeline-accent)";
                e.currentTarget.style.borderColor = "var( --timeline-accent)";
                e.currentTarget.style.color = "var(--panel)";
                e.currentTarget.style.boxShadow = "var(--shadow-md)"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = "var(--panel-2)";
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.color = "var(--text-dim)";
                e.currentTarget.style.boxShadow = "none"
              }}
            >
              Contact us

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

