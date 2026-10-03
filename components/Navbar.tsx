"use client";

import { useTheme } from "@/context/ThemeProvider";
import { signIn, signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { MdOutlineDarkMode, MdOutlineLightMode } from "react-icons/md";

import {
  FiChevronDown,
  FiChevronRight,
  FiLogOut,
  FiMenu,
  FiUser,
  FiX,
} from "react-icons/fi";

const navItems = [
  { label: "Profile", link: "/profile" },
  { label: "Contest", link: "/contest" },
  { label: "Workspace", link: "/workspace" },
  { label: "Friends", link: "/friends" },
  { label: "Contact Us", link: "/support" },
];

const Navbar = () => {
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [imageError, setImageError] = useState(false);

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  const isActive = (link: string) => {
    if (link === "/profile") {
      return pathname === "/profile" || pathname.startsWith("/profile/");
    }

    return pathname === link || pathname.startsWith(`${link}/`);
  };

  const currentPage =
    navItems.find((item) => isActive(item.link))?.label || "Dashboard";

  const initials = (
    session?.user?.name?.[0] ||
    session?.user?.email?.[0] ||
    "U"
  ).toUpperCase();

  return (
    <>
      <nav className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-5">
        <div
          className="mx-auto max-w-7xl rounded-2xl border"
          style={{
            background: "color-mix(in srgb, var(--panel) 94%, transparent)",
            borderColor: "var(--border)",
            boxShadow: "var(--shadow-md)",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
        >
          {/* ================= HEADER ================= */}
          <div className="flex h-[62px] items-center px-3.5 sm:px-4.5">
            {/* Logo */}
            <Link href="/" className="group flex shrink-0 items-center gap-2.5">
              <span
                className="flex h-12 w-12 items-center justify-center rounded-xl font-mono text-lg font-bold text-white shrink-0 transition-transform duration-200 ease-out "
                style={{ background: "var(--timeline-accent)" }}
              >
                O&#40;
              </span>

              <div className="hidden sm:block">
                <div className="text-lg font-bold tracking-tight text-[var(--text)]">
                  BigOh
                </div>
                <div className="mt-0.5 text-[9px] font-medium uppercase tracking-[0.14em] text-[var(--text-faint)]">
                  DSA tracker
                </div>
              </div>
            </Link>
            {/* Desktop Navigation */}
            <div className="mx-auto w-auto">
              <div
                className="ml-7 hidden h-10 items-center rounded-xl border p-1 md:flex mx-auto md:justify-center"
                style={{
                  background: "var(--panel-2)",
                  borderColor: "var(--border-soft)",
                }}
              >
                {navItems.map((item) => {
                  const active = isActive(item.link);

                  return (
                    <Link
                      key={item.link}
                      href={item.link}
                      className="relative flex h-full items-center rounded-lg px-3.5 text-[12px] font-semibold transition-colors duration-200 ease-out mx-1"
                      style={{
                        background: active ? "var(--panel)" : "transparent",
                        color: active ? "var(--text)" : "var(--text-faint)",
                        boxShadow: active ? "var(--shadow-sm)" : "none",
                      }}
                      onMouseEnter={(e) => {
                        if (active) return;

                        e.currentTarget.style.color = "var(--text)";
                        e.currentTarget.style.background =
                          "color-mix(in srgb, var(--panel) 65%, transparent)";
                      }}
                      onMouseLeave={(e) => {
                        if (active) return;

                        e.currentTarget.style.color = "var(--text-faint)";
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      {active && (
                        <span
                          className="mr-1.5 h-1.5 w-1.5 rounded-full"
                          style={{
                            background: "var(--timeline-accent)",
                          }}
                        />
                      )}

                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
            {/* <div className="flex-1" /> */}

            {/* Current page indicator on tablet */}
            {/* <div
              className="mr-2 hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 sm:flex lg:hidden"
              style={{
                background: "var(--panel-2)",
                borderColor: "var(--border-soft)",
              }}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background: "var(--timeline-accent)",
                }}
              />

              <span
                className="text-[11px] font-semibold"
                style={{
                  color: "var(--text-dim)",
                }}
              >
                {currentPage}
              </span>
            </div> */}

            {/* Theme Toggle */}
            <button
              type="button"
              suppressHydrationWarning
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="group flex h-9.5 w-9.5 items-center justify-center rounded-xl border transition-colors duration-200 ease-out"
              style={{
                background: "var(--panel-2)",
                borderColor: "var(--border)",
                color: theme === "dark" ? "var(--warning)" : "var(--text-dim)",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--warning)";

                e.currentTarget.style.background = "var(--panel)";

                e.currentTarget.style.color = "var(--text)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "var(--border)";

                e.currentTarget.style.background = "var(--panel-2)";

                e.currentTarget.style.color =
                  theme === "dark" ? "var(--warning)" : "var(--text-dim)";
              }}
            >
              {theme === "light" ? (
                <MdOutlineDarkMode size={19} />
              ) : (
                <MdOutlineLightMode size={19} />
              )}
            </button>

            {/* ================= ACCOUNT ================= */}
            {session ? (
              <div className="relative ml-1.5 hidden sm:block">
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  className="flex h-10 items-center gap-2 rounded-xl border px-1.5 pr-2.5 transition-colors duration-200 ease-out"
                  style={{
                    background: accountOpen ? "var(--panel-2)" : "var(--panel)",

                    borderColor: accountOpen
                      ? "var(--hover-border)"
                      : "var(--border)",

                    color: "var(--text)",
                  }}
                  onMouseEnter={(e) => {
                    if (accountOpen) return;

                    e.currentTarget.style.background = "var(--panel-2)";

                    e.currentTarget.style.borderColor = "var(--hover-border)";
                  }}
                  onMouseLeave={(e) => {
                    if (accountOpen) return;

                    e.currentTarget.style.background = "var(--panel)";

                    e.currentTarget.style.borderColor = "var(--border)";
                  }}
                >
                  {/* Avatar */}
                  <div
                    className="flex h-7.5 w-7.5 items-center justify-center overflow-hidden rounded-lg"
                    style={{
                      background:
                        "color-mix(in srgb, var(--timeline-accent) 10%, var(--panel-2))",

                      color: "var(--timeline-accent)",
                    }}
                  >
                    {session.user?.image && !imageError ? (
                      <img
                        src={session.user.image}
                        alt="Name"
                        className="h-full w-full object-cover"
                        onError={() => setImageError(true)}
                      />
                    ) : (
                      <div className="w-[84px] h-[84px] rounded-[18px] border border-[var(--border)] shrink-0 flex items-center justify-center text-[28px] font-[family-name:var(--font-space-grotesk)] font-bold text-[var(--text-dim)] bg-[var(--panel-2)]">
                        {(initials).charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* User Info */}
                  <div className="hidden max-w-[120px] text-left lg:block">
                    <p
                      className="truncate text-xs font-semibold"
                      style={{
                        color: "var(--text)",
                      }}
                    >
                      {session.user?.name || "Account"}
                    </p>

                    <p
                      className="truncate text-[10px]"
                      style={{
                        color: "var(--text-faint)",
                      }}
                    >
                      {session.user?.email}
                    </p>
                  </div>

                  <FiChevronDown
                    size={14}
                    style={{
                      color: "var(--text-faint)",
                      transform: accountOpen
                        ? "rotate(180deg)"
                        : "rotate(0deg)",
                      transition: "transform 150ms ease",
                    }}
                  />
                </button>

                {/* Account Dropdown */}
                {accountOpen && (
                  <div
                    className="absolute right-0 top-[48px] w-[230px] rounded-xl border p-1.5"
                    style={{
                      background: "var(--panel)",
                      borderColor: "var(--border)",
                      boxShadow: "var(--shadow-lg)",
                    }}
                  >
                    <div
                      className="mb-1.5 rounded-lg px-3 py-2.5"
                      style={{
                        background: "var(--panel-2)",
                      }}
                    >
                      <p
                        className="truncate text-xs font-semibold"
                        style={{
                          color: "var(--text)",
                        }}
                      >
                        {session.user?.name || "Account"}
                      </p>

                      <p
                        className="mt-0.5 truncate text-[10px]"
                        style={{
                          color: "var(--text-faint)",
                        }}
                      >
                        {session.user?.email}
                      </p>
                    </div>

                    <Link
                      href="/profile"
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-[11px] font-medium transition-colors"
                      style={{
                        color: "var(--text-dim)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = "var(--panel-2)";

                        e.currentTarget.style.color = "var(--text)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";

                        e.currentTarget.style.color = "var(--text-dim)";
                      }}
                    >
                      <FiUser size={14} />
                      View profile
                    </Link>

                    <button
                      type="button"
                      onClick={() => signOut()}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-[11px] font-medium transition-colors"
                      style={{
                        color: "var(--danger)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "color-mix(in srgb, var(--danger) 7%, var(--panel))";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = "transparent";
                      }}
                    >
                      <FiLogOut size={14} />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => signIn("google")}
                className="ml-1.5 rounded-xl border px-4 py-2.5 text-[11px] font-semibold transition-colors duration-200 ease-out"
                style={{
                  background: "var(--btn-primary-bg)",
                  borderColor: "var(--btn-primary-bg)",
                  color: "var(--btn-primary-text)",
                  boxShadow: "var(--shadow-sm)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--timeline-accent)";
                  e.currentTarget.style.borderColor = "var(--timeline-accent)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--btn-primary-bg)";
                  e.currentTarget.style.borderColor = "var(--btn-primary-bg)";
                }}
              >
                Login
              </button>
            )}

            {/* Mobile Menu */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="ml-1 flex h-9.5 w-9.5 items-center justify-center rounded-xl border md:hidden"
              style={{
                background: mobileOpen ? "var(--panel-2)" : "transparent",

                borderColor: mobileOpen ? "var(--border)" : "transparent",

                color: "var(--text-dim)",
              }}
            >
              {mobileOpen ? <FiX size={19} /> : <FiMenu size={19} />}
            </button>
          </div>

          {/* ================= MOBILE MENU ================= */}
          {mobileOpen && (
            <div
              className="border-t px-3.5 py-3.5 md:hidden"
              style={{
                borderColor: "var(--border)",
              }}
            >
              <div className="grid grid-cols-2 gap-1.5">
                {navItems.map((item) => {
                  const active = isActive(item.link);

                  return (
                    <Link
                      key={item.link}
                      href={item.link}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center justify-between rounded-xl border px-3.5 py-3"
                      style={{
                        background: active
                          ? "color-mix(in srgb, var(--timeline-accent) 7%, var(--panel))"
                          : "var(--panel-2)",

                        borderColor: active
                          ? "color-mix(in srgb, var(--timeline-accent) 22%, var(--border))"
                          : "var(--border-soft)",

                        color: active
                          ? "var(--timeline-accent)"
                          : "var(--text-dim)",
                      }}
                    >
                      <div className="flex items-center gap-2">
                        {active && (
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{
                              background: "var(--timeline-accent)",
                            }}
                          />
                        )}

                        <span className="text-[11px] font-semibold">
                          {item.label}
                        </span>
                      </div>

                      <FiChevronRight
                        size={14}
                        style={{
                          color: active
                            ? "var(--timeline-accent)"
                            : "var(--text-faint)",
                        }}
                      />
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Account */}
              {session && (
                <div
                  className="mt-3 flex items-center gap-2.5 rounded-xl border p-2.5"
                  style={{
                    background: "var(--panel-2)",
                    borderColor: "var(--border-soft)",
                  }}
                >
                  <div
                    className="flex h-8.5 w-8.5 shrink-0 items-center justify-center overflow-hidden rounded-lg"
                    style={{
                      background: "var(--panel)",
                      color: "var(--timeline-accent)",
                    }}
                  >
                    {session.user?.image ? (
                      <img
                        src={session.user.image}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="text-[11px] font-bold">{initials}</span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-[11px] font-semibold"
                      style={{
                        color: "var(--text)",
                      }}
                    >
                      {session.user?.name || "Account"}
                    </p>

                    <p
                      className="truncate text-[9px]"
                      style={{
                        color: "var(--text-faint)",
                      }}
                    >
                      {session.user?.email}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => signOut()}
                    className="rounded-lg border px-3 py-1.5 text-[10px] font-semibold"
                    style={{
                      background: "var(--panel)",
                      borderColor: "var(--border)",
                      color: "var(--danger)",
                    }}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Click outside account dropdown */}
      {accountOpen && (
        <button
          type="button"
          aria-label="Close account menu"
          className="fixed inset-0 z-30 cursor-default"
          onClick={() => setAccountOpen(false)}
        />
      )}
    </>
  );
};

export default Navbar;
