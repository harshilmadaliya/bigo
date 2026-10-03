"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

import {
  FiArrowRight,
  FiCheck,
  FiChevronDown,
  FiClock,
  FiCode,
  FiHelpCircle,
  FiMail,
  FiMessageSquare,
  FiSend,
} from "react-icons/fi";
import { useSession } from "next-auth/react";
import BigOLoader from "@/components/BigOLoader";
import axios from "axios";

const contactReasons = [
  "General question",
  "Bug report",
  "Feature request",
  "Account issue",
  "Platform connection issue",
  "Other",
];

const Page = () => {
  const { data: session, status } = useSession();
  const [reason, setReason] = useState("General question");
  const [showReasons, setShowReasons] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [contectForm, setContectForm] = useState({
    name: session?.user?.name || "",
    email: "",
    category: "",
    message: "",
  });
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
     e.preventDefault();

    if (isSubmitting) return;

    const formData = {
    ...contectForm,
    ...(status === "authenticated"
      ? {
          name: session?.user?.name ?? "",
          email: session?.user?.email ?? "",
        }
      : {}),
    category: reason,
  };
    console.log("Contact form:", formData);
    setContectForm(formData);

    setIsSubmitting(true);

    try {
      const res = await axios.post("/api/contectMessage" , {
        name : formData.name,
        email : formData.email,
        category : formData.category,
        msg : formData.message
      })

      
    } catch (error) {
      console.error("Fetch error", error);
    } finally {

      setIsSubmitting(false);
      setSubmitted(true);
    }
    // Connect this to your API/email service later.
  };

  const onChange = (e: any) => {
    const { name, value } = e.target;
    setContectForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  if (status === "loading") {
    return <BigOLoader />;
  }

  return (
    <div>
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
                <FiMessageSquare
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
                  Contact Us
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
                Let's talk about
                <span
                  className="block"
                  style={{
                    color: "var(--timeline-accent)",
                  }}
                >
                  BigOh.
                </span>
              </h1>

              <p
                className="mx-auto mt-4 max-w-xl text-[15px] leading-7 sm:text-[16px]"
                style={{
                  color: "var(--text-faint)",
                }}
              >
                Have a question, found something that needs fixing, or have an
                idea that could make BigOh better? Send us a message.
              </p>
            </div>
          </div>
        </section>

        {/* Main content */}
        <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-[0.75fr_1.25fr]">
            {/* Left column */}
            <div className="space-y-4">
              {/* Contact information */}
              <div
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                  boxShadow: "var(--shadow-sm)",
                }}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl border"
                  style={{
                    background:
                      "color-mix(in srgb, var(--timeline-accent) 7%, var(--panel))",
                    borderColor:
                      "color-mix(in srgb, var(--timeline-accent) 20%, var(--border))",
                    color: "var(--timeline-accent)",
                  }}
                >
                  <FiMail size={18} />
                </div>

                <h2
                  className="mt-5 text-[16px] font-bold"
                  style={{
                    color: "var(--text)",
                  }}
                >
                  Get in touch
                </h2>

                <p
                  className="mt-2 text-[13px] leading-6"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  We would love to hear from you. Whether you need help with
                  your account or want to share an idea, send us a message.
                </p>

                <div className="mt-5 space-y-2.5">
                  {/* Email */}
                  <a
                    href="mailto:harshilmadaliyag@gmail.com"
                    className="group flex items-center gap-3 rounded-xl border px-3.5 py-3 transition-colors duration-200"
                    style={{
                      background: "var(--panel-2)",
                      borderColor: "var(--border-soft)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--panel)";
                      e.currentTarget.style.borderColor =
                        "var(--timeline-accent)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "var(--panel-2)";
                      e.currentTarget.style.borderColor = "var(--border-soft)";
                    }}
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-lg border"
                      style={{
                        background: "var(--panel)",
                        borderColor: "var(--border)",
                        color: "var(--timeline-accent)",
                      }}
                    >
                      <FiMail size={14} />
                    </span>

                    <span className="min-w-0 flex-1">
                      <span
                        className="block text-[11px] font-semibold uppercase tracking-wider"
                        style={{
                          color: "var(--text-faint)",
                        }}
                      >
                        Email
                      </span>

                      <span
                        className="mt-0.5 block truncate text-[14px] font-medium"
                        style={{
                          color: "var(--text-dim)",
                        }}
                      >
                        harshilmadaliyag@gmail.com
                      </span>
                    </span>

                    <FiArrowRight
                      size={14}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                      style={{
                        color: "var(--timeline-accent)",
                      }}
                    />
                  </a>

                  {/* Response time */}
                  <div
                    className="flex items-center gap-3 rounded-xl border px-3.5 py-3"
                    style={{
                      background: "var(--panel-2)",
                      borderColor: "var(--border-soft)",
                    }}
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-lg border"
                      style={{
                        background: "var(--panel)",
                        borderColor: "var(--border)",
                        color: "var(--timeline-accent)",
                      }}
                    >
                      <FiClock size={14} />
                    </span>

                    <span>
                      <span
                        className="block text-[11px] font-semibold uppercase tracking-wider"
                        style={{
                          color: "var(--text-faint)",
                        }}
                      >
                        Response time
                      </span>

                      <span
                        className="mt-0.5 block text-[14px] font-medium"
                        style={{
                          color: "var(--text-dim)",
                        }}
                      >
                        Usually within 1–2 days
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* FAQ card */}
              <div
                className="rounded-2xl border p-5 sm:p-6"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                    style={{
                      background: "var(--panel-2)",
                      borderColor: "var(--border-soft)",
                      color: "var(--text-dim)",
                    }}
                  >
                    <FiHelpCircle size={17} />
                  </div>

                  <div>
                    <h3
                      className="text-[14px] font-bold"
                      style={{
                        color: "var(--text)",
                      }}
                    >
                      Looking for a quick answer?
                    </h3>

                    <p
                      className="mt-1.5 text-[13px] leading-6"
                      style={{
                        color: "var(--text-faint)",
                      }}
                    >
                      You might find what you need in our frequently asked
                      questions.
                    </p>

                    <Link
                      href="/faq"
                      className="group mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold transition-colors duration-200"
                      style={{
                        color: "var(--timeline-accent)",
                      }}
                    >
                      Browse FAQ
                      <FiArrowRight
                        size={14}
                        className="transition-transform duration-200 group-hover:translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>
              </div>

              {/* BigOh card */}
              <div
                className="rounded-2xl border p-5"
                style={{
                  background:
                    "color-mix(in srgb, var(--timeline-accent) 4%, var(--panel))",
                  borderColor:
                    "color-mix(in srgb, var(--timeline-accent) 15%, var(--border))",
                }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg font-mono text-lg font-bold text-white shrink-0 transition-transform duration-200 ease-out "
                    style={{ background: "var(--timeline-accent)" }}
                  >
                    O&#40;
                  </span>

                  <span
                    className="text-[14px] font-bold"
                    style={{
                      color: "var(--text)",
                    }}
                  >
                    BigOh
                  </span>
                </div>

                <p
                  className="mt-3 text-[12px] leading-6"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  Built for developers who want a clearer picture of their
                  coding journey.
                </p>
              </div>
            </div>

            {/* Contact form */}
            <div
              className="rounded-2xl border p-5 sm:p-7"
              style={{
                background: "var(--panel)",
                borderColor: "var(--border)",
                boxShadow: "var(--shadow-md)",
              }}
            >
              {submitted ? (
                <div className="flex min-h-[500px] flex-col items-center justify-center text-center">
                  <div
                    className="flex h-14 w-14 items-center justify-center rounded-2xl border"
                    style={{
                      background:
                        "color-mix(in srgb, var(--success) 9%, var(--panel))",
                      borderColor:
                        "color-mix(in srgb, var(--success) 20%, var(--border))",
                      color: "var(--success)",
                    }}
                  >
                    <FiCheck size={27} />
                  </div>

                  <h2
                    className="mt-5 text-[20px] font-bold"
                    style={{
                      color: "var(--text)",
                    }}
                  >
                    Message received
                  </h2>

                  <p
                    className="mt-2 max-w-sm text-[13px] leading-6"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Thanks for reaching out. We'll review your message and get
                    back to you as soon as possible.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-6 rounded-xl border px-4 py-2.5 text-[12px] font-semibold transition-colors duration-200"
                    style={{
                      background: "var(--panel-2)",
                      borderColor: "var(--border)",
                      color: "var(--text-dim)",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--panel)";
                      e.currentTarget.style.borderColor =
                        "var(--timeline-accent)";
                      e.currentTarget.style.color = "var(--text)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "var(--panel-2)";
                      e.currentTarget.style.borderColor = "var(--border)";
                      e.currentTarget.style.color = "var(--text-dim)";
                    }}
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <>
                  <div>
                    <span
                      className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
                      style={{
                        color: "var(--timeline-accent)",
                      }}
                    >
                      Send a message
                    </span>

                    <h2
                      className="mt-2 text-[22px] font-bold tracking-[-0.02em]"
                      style={{
                        color: "var(--text)",
                      }}
                    >
                      How can we help?
                    </h2>

                    <p
                      className="mt-1.5 text-[13px]"
                      style={{
                        color: "var(--text-faint)",
                      }}
                    >
                      Fill out the form and tell us what is on your mind.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                    {/* Name + Email */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="name"
                          className="mb-1.5 block text-[12px] font-semibold"
                          style={{
                            color: "var(--text-dim)",
                          }}
                        >
                          Name
                        </label>

                        {status === "authenticated" ? (
                          <input
                            id="name"
                            name="name"
                            type="text"
                            value={session.user?.name ?? ""}
                            placeholder={session.user?.name || ""}
                            readOnly
                            // required
                            className="h-11 w-full rounded-xl border px-3.5 text-[13px] outline-none transition-colors duration-200 placeholder:opacity-60"
                            style={{
                              background: "var(--panel-2)",
                              borderColor: "var(--border)",
                              color: "var(--text)",
                            }}
                            onFocus={(e) => {
                              e.currentTarget.style.borderColor =
                                "var(--timeline-accent)";
                            }}
                            onBlur={(e) => {
                              e.currentTarget.style.background =
                                "var(--panel-2)";
                              e.currentTarget.style.borderColor =
                                "var(--border)";
                            }}
                          />
                        ) : (
                          <input
                            id="name"
                            name="name"
                            type="text"
                            placeholder="Your name"
                            required
                            onChange={onChange}
                            className="h-11 w-full rounded-xl border px-3.5 text-[13px] outline-none transition-colors duration-200 placeholder:opacity-60"
                            style={{
                              background: "var(--panel-2)",
                              borderColor: "var(--border)",
                              color: "var(--text)",
                            }}
                            onFocus={(e) => {
                              e.currentTarget.style.background = "var(--panel)";
                              e.currentTarget.style.borderColor =
                                "var(--timeline-accent)";
                            }}
                            onBlur={(e) => {
                              e.currentTarget.style.background =
                                "var(--panel-2)";
                              e.currentTarget.style.borderColor =
                                "var(--border)";
                            }}
                          />
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="email"
                          className="mb-1.5 block text-[12px] font-semibold"
                          style={{
                            color: "var(--text-dim)",
                          }}
                        >
                          Email
                        </label>

                        {status === "authenticated" ? (
                          <input
                            id="email"
                            name="email"
                            type="email"
                            value={session.user?.email ?? ""}
                            placeholder="you@example.com"
                            readOnly
                            className="h-11 w-full rounded-xl border px-3.5 text-[13px] outline-none transition-colors duration-200 placeholder:opacity-60"
                            style={{
                              background: "var(--panel-2)",
                              borderColor: "var(--border)",
                              color: "var(--text)",
                            }}
                            onFocus={(e) => {
                              e.currentTarget.style.borderColor =
                                "var(--timeline-accent)";
                            }}
                            onBlur={(e) => {
                              e.currentTarget.style.background =
                                "var(--panel-2)";
                              e.currentTarget.style.borderColor =
                                "var(--border)";
                            }}
                          />
                        ) : (
                          <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="you@example.com"
                            required
                            onChange={onChange}
                            className="h-11 w-full rounded-xl border px-3.5 text-[13px] outline-none transition-colors duration-200 placeholder:opacity-60"
                            style={{
                              background: "var(--panel-2)",
                              borderColor: "var(--border)",
                              color: "var(--text)",
                            }}
                            onFocus={(e) => {
                              e.currentTarget.style.background = "var(--panel)";
                              e.currentTarget.style.borderColor =
                                "var(--timeline-accent)";
                            }}
                            onBlur={(e) => {
                              e.currentTarget.style.background =
                                "var(--panel-2)";
                              e.currentTarget.style.borderColor =
                                "var(--border)";
                            }}
                          />
                        )}
                      </div>
                    </div>

                    {/* Reason */}
                    <div className="relative">
                      <label
                        className="mb-1.5 block text-[12px] font-semibold"
                        style={{
                          color: "var(--text-dim)",
                        }}
                      >
                        What can we help with?
                      </label>

                      <button
                        type="button"
                        onClick={() => setShowReasons((value) => !value)}
                        className="flex h-11 w-full items-center justify-between rounded-xl border px-3.5 text-left text-[13px] transition-colors duration-200"
                        style={{
                          background: "var(--panel-2)",
                          borderColor: showReasons
                            ? "var(--timeline-accent)"
                            : "var(--border)",
                          color: "var(--text-dim)",
                        }}
                      >
                        {reason}

                        <FiChevronDown
                          size={16}
                          className="transition-transform duration-200"
                          style={{
                            color: "var(--text-faint)",
                            transform: showReasons
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                          }}
                        />
                      </button>

                      {showReasons && (
                        <div
                          className="absolute left-0 right-0 top-[70px] z-20 overflow-hidden rounded-xl border p-1.5"
                          style={{
                            background: "var(--panel)",
                            borderColor: "var(--border)",
                            boxShadow: "var(--shadow-lg)",
                          }}
                        >
                          {contactReasons.map((item) => {
                            const active = reason === item;

                            return (
                              <button
                                key={item}
                                type="button"
                                onClick={() => {
                                  setReason(item);
                                  setShowReasons(false);
                                }}
                                className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-[12px] transition-colors duration-150"
                                style={{
                                  background: active
                                    ? "var(--panel-2)"
                                    : "transparent",
                                  color: active
                                    ? "var(--text)"
                                    : "var(--text-dim)",
                                }}
                                onMouseEnter={(e) => {
                                  e.currentTarget.style.background =
                                    "var(--panel-2)";
                                  e.currentTarget.style.color = "var(--text)";
                                }}
                                onMouseLeave={(e) => {
                                  e.currentTarget.style.background = active
                                    ? "var(--panel-2)"
                                    : "transparent";
                                  e.currentTarget.style.color = active
                                    ? "var(--text)"
                                    : "var(--text-dim)";
                                }}
                              >
                                {item}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Message */}
                    <div>
                      <label
                        htmlFor="message"
                        className="mb-1.5 block text-[12px] font-semibold"
                        style={{
                          color: "var(--text-dim)",
                        }}
                      >
                        Message
                      </label>

                      <textarea
                        id="message"
                        name="message"
                        rows={6}
                        placeholder="Tell us how we can help..."
                        required
                        onChange={onChange}
                        className="w-full resize-none rounded-xl border px-3.5 py-3 text-[13px] leading-6 outline-none transition-colors duration-200 placeholder:opacity-60"
                        style={{
                          background: "var(--panel-2)",
                          borderColor: "var(--border)",
                          color: "var(--text)",
                        }}
                        onFocus={(e) => {
                          e.currentTarget.style.background = "var(--panel)";
                          e.currentTarget.style.borderColor =
                            "var(--timeline-accent)";
                        }}
                        onBlur={(e) => {
                          e.currentTarget.style.background = "var(--panel-2)";
                          e.currentTarget.style.borderColor = "var(--border)";
                        }}
                      />
                    </div>

                    {/* Submit */}
                    <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                      <p
                        className="text-[11px] leading-5"
                        style={{
                          color: "var(--text-faint)",
                        }}
                      >
                        We only use your information to respond to your message.
                      </p>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-5 text-[13px] font-semibold transition-colors duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-60"
                        style={{
                          background: "var(--btn-primary-bg)",
                          borderColor: "var(--btn-primary-bg)",
                          color: "var(--btn-primary-text)",
                          boxShadow: "none",
                        }}
                        onMouseEnter={(e) => {
                          if (isSubmitting) return;

                          e.currentTarget.style.background =
                            "var(--timeline-accent)";
                          e.currentTarget.style.borderColor =
                            "var(--timeline-accent)";
                          e.currentTarget.style.boxShadow = "var(--shadow-md)";
                        }}
                        onMouseLeave={(e) => {
                          if (isSubmitting) return;

                          e.currentTarget.style.background =
                            "var(--btn-primary-bg)";
                          e.currentTarget.style.borderColor =
                            "var(--btn-primary-bg)";
                          e.currentTarget.style.boxShadow = "none";
                        }}
                      >
                        {isSubmitting ? (
                          <>
                            <svg
                              className="h-4 w-4 animate-spin"
                              viewBox="0 0 24 24"
                              fill="none"
                              aria-hidden="true"
                            >
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                              />
                            </svg>
                            Sending...
                          </>
                        ) : (
                          <>
                            Send message
                            <FiSend
                              size={15}
                              className="transition-transform duration-200 group-hover:translate-x-0.5"
                            />
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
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
            <div className="flex flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <div>
                <p
                  className="text-[14px] font-bold"
                  style={{
                    color: "var(--text)",
                  }}
                >
                  Prefer finding the answer yourself?
                </p>

                <p
                  className="mt-1 text-[12px]"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  Explore our FAQ for answers to common questions.
                </p>
              </div>

              <Link
                href="/faq"
                className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-[12px] font-semibold transition-colors duration-200"
                style={{
                  background: "var(--panel)",
                  borderColor: "var(--border)",
                  color: "var(--text-dim)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--panel-2)";
                  e.currentTarget.style.borderColor = "var(--timeline-accent)";
                  e.currentTarget.style.color = "var(--text)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--panel)";
                  e.currentTarget.style.borderColor = "var(--border)";
                  e.currentTarget.style.color = "var(--text-dim)";
                }}
              >
                View FAQ
                <FiArrowRight
                  size={14}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Page;
