import Link from "next/link";
import React from "react";

import { FaLinkedinIn, FaXTwitter, FaInstagram } from "react-icons/fa6";

import { FiArrowUpRight, FiHeart } from "react-icons/fi";

const info = [
  { label: "FAQ", link: "/faq" },
  { label: "Contact Us", link: "/support" },
  { label: "Terms", link: "/terms" },
];

const socialInfo = [
  {
    label: "LinkedIn",
    link: "https://www.linkedin.com/in/harshilmadaliya0/",
    icon: <FaLinkedinIn size={16} />,
  },
  {
    label: "X",
    link: "https://x.com/Harshilmadaliya",
    icon: <FaXTwitter size={16} />,
  },
  {
    label: "Instagram",
    link: "https://www.instagram.com/harshil_madaliyaa/",
    icon: <FaInstagram size={16} />,
  },
];

const Footer = () => {
  return (
    <footer
      className="px-3 pb-4 pt-8 sm:px-5 sm:pt-10"
      style={{
        background: "var(--bg)",
      }}
    >
      <div className="mx-auto max-w-7xl">
        <div
          className="overflow-hidden rounded-2xl border"
          style={{
            background: "var(--panel)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          {/* ================= MAIN FOOTER ================= */}
          <div className="px-5 py-7 sm:px-7 sm:py-8 lg:px-9">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
              {/* ================= BRAND ================= */}
              <div className="max-w-sm">
                <Link
                  href="/"
                  className="group inline-flex items-center gap-2.5"
                >
                  <div
                    className="relative flex h-9 w-9 items-center justify-center rounded-xl border transition-colors duration-200 ease-out"
                    style={{
                      background:
                        "color-mix(in srgb, var(--timeline-accent) 9%, var(--panel))",
                      borderColor:
                        "color-mix(in srgb, var(--timeline-accent) 25%, var(--border))",
                    }}
                  >
                    <span
                      className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2"
                      style={{
                        background: "var(--timeline-accent)",
                        borderColor: "var(--panel)",
                      }}
                    />

                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-xl font-mono text-lg font-bold text-white shrink-0 transition-transform duration-200 ease-out "
                      style={{ background: "var(--timeline-accent)" }}
                    >
                      O&#40;
                    </span>
                  </div>

                  <div>
                    <p
                      className="text-[15px] font-bold tracking-tight"
                      style={{
                        color: "var(--text)",
                      }}
                    >
                      BigOh
                    </p>

                    <div
                      className="mt-0.5 flex items-center gap-1.5 text-[9px] font-medium uppercase tracking-[0.14em]"
                      style={{
                        color: "var(--text-faint)",
                      }}
                    >
                      <span
                        className="h-1 w-1 rounded-full"
                        style={{
                          background: "var(--success)",
                        }}
                      />
                      DSA tracker
                    </div>
                  </div>
                </Link>

                <p
                  className="mt-4 max-w-[360px] text-[12px] leading-5"
                  style={{
                    color: "var(--text-faint)",
                  }}
                >
                  Track your competitive programming journey, monitor your
                  progress, and keep your coding performance in one place.
                </p>

                {/* Small status line */}
                <div
                  className="mt-4 inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5"
                  style={{
                    background: "var(--panel-2)",
                    borderColor: "var(--border-soft)",
                  }}
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      background: "var(--success)",
                    }}
                  />

                  <span
                    className="text-[9px] font-medium"
                    style={{
                      color: "var(--text-dim)",
                    }}
                  >
                    Built for problem solvers
                  </span>
                </div>
              </div>

              {/* ================= LINKS ================= */}
              <div className="flex flex-col gap-7 sm:flex-row sm:gap-14 lg:gap-16">
                {/* Explore */}
                <div>
                  <p
                    className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Explore
                  </p>

                  <div className="flex flex-col gap-2.5">
                    {info.map((item) => (
                      <Link
                        key={item.link}
                        href={item.link}
                        className="group flex w-fit items-center gap-1 text-[12px] font-medium transition-colors duration-200 ease-out"
                        style={{
                          color: "var(--text-dim)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.color =
                            "var(--timeline-accent)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.color = "var(--text-dim)";
                        }}
                      >
                        {item.label}

                        <FiArrowUpRight
                          size={11}
                          className="opacity-0 transition-all duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                          style={{
                            color: "var(--timeline-accent)",
                          }}
                        />
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Connect */}
                <div>
                  <p
                    className="mb-3 text-[10px] font-bold uppercase tracking-[0.14em]"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Connect
                  </p>

                  <div className="flex items-center gap-2">
                    {socialInfo.map((item) => (
                      <Link
                        key={item.label}
                        href={item.link}
                        aria-label={item.label}
                        target="_blank"
                        className="group flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200 ease-out"
                        style={{
                          background: "var(--panel-2)",
                          borderColor: "var(--border-soft)",
                          color: "var(--text-faint)",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background =
                            "color-mix(in srgb, var(--timeline-accent) 9%, var(--panel))";

                          e.currentTarget.style.borderColor =
                            "color-mix(in srgb, var(--timeline-accent) 28%, var(--border))";

                          e.currentTarget.style.color =
                            "var(--timeline-accent)";

                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "var(--panel-2)";

                          e.currentTarget.style.borderColor =
                            "var(--border-soft)";

                          e.currentTarget.style.color = "var(--text-faint)";

                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        {item.icon}
                      </Link>
                    ))}
                  </div>

                  <p
                    className="mt-3 text-[9px]"
                    style={{
                      color: "var(--text-faint)",
                    }}
                  >
                    Follow the journey
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= BOTTOM BAR ================= */}
          <div
            className="flex flex-col gap-2 border-t px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-7 lg:px-9"
            style={{
              borderColor: "var(--border-soft)",
              background: "var(--panel-2)",
            }}
          >
            <p
              className="text-[10px]"
              style={{
                color: "var(--text-faint)",
              }}
            >
              © 2026 BigOh. All rights reserved.
            </p>

            <div
              className="flex items-center gap-1.5 text-[10px]"
              style={{
                color: "var(--text-faint)",
              }}
            >
              <span>Made for developers</span>

              <FiHeart
                size={11}
                style={{
                  color: "var(--danger)",
                  fill: "color-mix(in srgb, var(--danger) 15%, transparent)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Tiny bottom spacing */}
        <div className="h-1" />
      </div>
    </footer>
  );
};

export default Footer;
