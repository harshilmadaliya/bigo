"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type {
  FriendsData,
  FriendSummary,
  FriendRequest,
  SentFriendRequest,
} from "@/lib/profile/types";

interface FriendsWidgetProps {
  data: FriendsData;
  isOwnProfile: boolean;
  onAccept?: (fromEmail: string) => void | Promise<void>;
  onDecline?: (fromEmail: string) => void | Promise<void>;
  onRemove?: (friendEmail: string) => void | Promise<void>;
  /** Withdraw a request you sent that hasn't been accepted yet. */
  onCancelRequest?: (toEmail: string) => void | Promise<void>;
  /** Refetch friends/requests from the server. Return the fresh FriendsData. */
  onRefresh?: () => Promise<FriendsData> | FriendsData;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function initialsFor(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

// Deterministic, low-saturation accent hue per id so avatars are
// distinguishable without breaking the panel's dark neutral palette.
function hueFor(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash % 360;
}

function Avatar({
  id,
  name,
  avatarUrl,
  size = 24,
  online,
}: {
  id: string;
  name: string;
  avatarUrl?: string;
  size?: number;
  online?: boolean;
}) {
  const hue = hueFor(id);
  const [imageError, setImageError] = useState(false);
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      {avatarUrl && !imageError ?(
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={avatarUrl}
          alt={name}
          className="h-full w-full rounded-full object-cover border border-[var(--border)]"
           onError={() => setImageError(true)}
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center rounded-full border border-[var(--border)] font-[family-name:var(--font-space-grotesk)] font-bold"
          style={{
            fontSize: size * 0.4,
            background: `hsl(${hue} 35% 16%)`,
            color: `hsl(${hue} 55% 72%)`,
          }}
        >
          {initialsFor(name)}
        </div>
      )}
      {online && (
        <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-2 border-[var(--bg)] bg-emerald-500" />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Widget                                                              */
/* ------------------------------------------------------------------ */

export default function FriendsWidget({
  data,
  isOwnProfile,
  onAccept,
  onDecline,
  onRemove,
  onCancelRequest,
  onRefresh,
}: FriendsWidgetProps) {
  const [open, setOpen] = useState(false);
  const [localData, setLocalData] = useState<FriendsData>(data);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"friends" | "requests" | "sent">("friends");
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalData(data);
  }, [data]);

  const friends = localData?.friends ?? [];
  const requests = isOwnProfile ? localData?.pendingRequests ?? [] : [];
  const sent = isOwnProfile ? localData?.sentRequests ?? [] : [];

  const stackPreview = useMemo(() => friends.slice(0, 3), [friends]);
  const overflowCount = Math.max(friends.length - stackPreview.length, 0);

  const setBusy = (id: string, busy: boolean) =>
    setPendingIds((s) => {
      const next = new Set(s);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });

  const handleAccept = async (req: FriendRequest) => {
    if (!req.fromEmail || !onAccept) return;
    setBusy(req.id, true);

    const prev = localData;
    const promoted: FriendSummary = {
      id: req.id,
      name: req.name,
      avatarUrl: req.avatarUrl,
      email: req.fromEmail,
      status: "offline",
      lastActiveLabel: "just now",
    };
    setLocalData((d) => ({
      ...d,
      friends: [promoted, ...d.friends],
      pendingRequests: d.pendingRequests.filter((r) => r.id !== req.id),
    }));

    try {
      await onAccept(req.fromEmail);
    } catch (err) {
      setLocalData(prev);
      console.error("Failed to accept friend request", err);
    } finally {
      setBusy(req.id, false);
    }
  };

  const handleDecline = async (req: FriendRequest) => {
    if (!req.fromEmail || !onDecline) return;
    setBusy(req.id, true);

    const prev = localData;
    setLocalData((d) => ({
      ...d,
      pendingRequests: d.pendingRequests.filter((r) => r.id !== req.id),
    }));

    try {
      await onDecline(req.fromEmail);
    } catch (err) {
      setLocalData(prev);
      console.error("Failed to decline friend request", err);
    } finally {
      setBusy(req.id, false);
    }
  };

  const handleRemove = async (friend: FriendSummary) => {
    if (!friend.email || !onRemove) return;
    setBusy(friend.id, true);

    const prev = localData;
    setLocalData((d) => ({
      ...d,
      friends: d.friends.filter((f) => f.id !== friend.id),
    }));

    try {
      await onRemove(friend.email);
    } catch (err) {
      setLocalData(prev);
      console.error("Failed to remove friend", err);
    } finally {
      setBusy(friend.id, false);
    }
  };

  const handleCancel = async (req: SentFriendRequest) => {
    if (!req.toEmail || !onCancelRequest) return;
    setBusy(req.id, true);

    const prev = localData;
    setLocalData((d) => ({
      ...d,
      sentRequests: d.sentRequests.filter((r) => r.id !== req.id),
    }));

    try {
      await onCancelRequest(req.toEmail);
    } catch (err) {
      setLocalData(prev);
      console.error("Failed to cancel friend request", err);
    } finally {
      setBusy(req.id, false);
    }
  };

  const handleRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      const fresh = await onRefresh();
      setLocalData(fresh);
    } catch (err) {
      console.error("Failed to refresh friends", err);
    } finally {
      setRefreshing(false);
    }
  };

  const tabBtn = (tab: "friends" | "requests" | "sent", label: string, count: number) => (
    <button
      type="button"
      onClick={() => setActiveTab(tab)}
      className={`rounded-[7px] px-2.5 py-1 text-[11px] font-mono transition-colors duration-150 ${
        activeTab === tab
          ? "bg-[var(--text)] text-[var(--bg)]"
          : "text-[var(--text-faint)] hover:text-[var(--text)]"
      }`}
    >
      {label}
      {count > 0 && (
        <span className="ml-1.5 tabular-nums opacity-70">{count}</span>
      )}
    </button>
  );

  return (
    <div ref={rootRef} className="relative inline-block">
      {/* Trigger pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--panel)] py-1 pl-1.5 pr-3 text-[13px] text-[var(--text-dim)] transition-colors duration-150 hover:border-[var(--hover-border)] hover:text-[var(--text)]"
      >
        {stackPreview.length > 0 ? (
          <div className="flex">
            {stackPreview.map((f, i) => (
              <div key={f.id} style={{ marginLeft: i === 0 ? 0 : -8 }}>
                <Avatar id={f.id} name={f.name} avatarUrl={f.avatarUrl} size={22} />
              </div>
            ))}
            {overflowCount > 0 && (
              <div
                style={{ marginLeft: -8 }}
                className="flex h-[22px] w-[22px] items-center justify-center rounded-full border border-[var(--border)] bg-[var(--panel-2)] text-[9px] font-medium text-[var(--text-faint)]"
              >
                +{overflowCount}
              </div>
            )}
          </div>
        ) : null}

        <span className="font-mono tabular-nums">
          {friends.length} friend{friends.length === 1 ? "" : "s"}
        </span>

        {requests.length > 0 && (
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-semibold text-white">
            {requests.length}
          </span>
        )}

        <span
          className={`font-mono text-[10px] text-[var(--text-faint)] transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        >
          ⌄
        </span>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.98 }}
              transition={{ duration: 0.15, ease: "easeOut" }}
              className="absolute right-0 z-20 mt-2 w-72 overflow-hidden rounded-[14px] border border-[var(--border)] bg-[var(--panel)] shadow-[0_12px_32px_rgba(0,0,0,0.35)] dark:shadow-zinc-900 dark:border-zinc-900"
            >
              {/* Header bar with refresh */}
              <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-2">
                <span className="font-mono text-[11px] uppercase tracking-wide text-[var(--text-faint)]">
                  Friends
                </span>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing || !onRefresh}
                  title={onRefresh ? "Refresh" : "Refresh handler not connected"}
                  aria-label="Refresh friends list"
                  className="flex h-6 w-6 items-center justify-center rounded-[7px] text-[var(--text-faint)] transition-colors duration-150 hover:bg-[var(--panel-2)] hover:text-[var(--text)] disabled:opacity-40"
                >
                  <span
                    className={`inline-block text-[13px] leading-none ${
                      refreshing ? "animate-spin" : ""
                    }`}
                  >
                    ↻
                  </span>
                </button>
              </div>

              {/* Tab bar – only for own profile */}
              {isOwnProfile && (
                <div className="flex gap-1 border-b border-[var(--border)] px-3 py-1.5">
                  {tabBtn("friends", "Friends", friends.length)}
                  {tabBtn("requests", "Requests", requests.length)}
                  {tabBtn("sent", "Sent", sent.length)}
                </div>
              )}

              {/* Content area with max height & scroll */}
              <div className="max-h-64 overflow-y-auto p-2">
                {/* ── Friends tab ── */}
                {(!isOwnProfile || activeTab === "friends") && (
                  <>
                    <p className="px-2 pb-1.5 pt-1 font-mono text-[11px] uppercase tracking-wide text-[var(--text-faint)]">
                      Friends · {friends.length}
                    </p>
                    {friends.length === 0 ? (
                      <p className="px-2 py-3 text-[12px] text-[var(--text-faint)]">
                        No friends yet.
                      </p>
                    ) : (
                      <ul className="space-y-0.5">
                        <AnimatePresence initial={false}>
                          {friends.map((f: FriendSummary) => {
                            const busy = pendingIds.has(f.id);
                            const hasEmail = !!f.email;
                            return (
                              <motion.li
                                key={f.id}
                                layout
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.18 }}
                                className="group/row flex items-center gap-2 rounded-[9px] px-2 py-1.5 hover:bg-[var(--panel-2)]"
                              >
                                <Avatar
                                  id={f.id}
                                  name={f.name}
                                  avatarUrl={f.avatarUrl}
                                  size={26}
                                  online={f.status === "online"}
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[13px] font-medium text-[var(--text)]">
                                    {f.name}
                                  </p>
                                  <p className="truncate font-mono text-[11px] text-[var(--text-faint)]">
                                    {f.status === "online"
                                      ? "online"
                                      : f.lastActiveLabel ?? "offline"}
                                  </p>
                                </div>
                                {isOwnProfile && (
                                  <button
                                    type="button"
                                    disabled={busy || !hasEmail}
                                    onClick={() => handleRemove(f)}
                                    title={hasEmail ? "Remove friend" : "Missing email for this friend"}
className="flex h-6 w-6 items-center justify-center rounded-[7px] text-[var(--text-faint)] opacity-0 transition-all duration-150 hover:bg-[var(--danger)] hover:text-white group-hover/row:opacity-100 disabled:opacity-40 my-auto"
                                  >
                                    ×
                                  </button>
                                )}
                              </motion.li>
                            );
                          })}
                        </AnimatePresence>
                      </ul>
                    )}
                  </>
                )}

                {/* ── Requests tab ── */}
                {isOwnProfile && activeTab === "requests" && (
                  <>
                    <p className="px-2 pb-1.5 pt-1 font-mono text-[11px] uppercase tracking-wide text-[var(--text-faint)]">
                      Requests · {requests.length}
                    </p>
                    {requests.length === 0 ? (
                      <p className="px-2 py-3 text-[12px] text-[var(--text-faint)]">
                        No pending requests.
                      </p>
                    ) : (
                      <ul className="space-y-0.5">
                        <AnimatePresence initial={false}>
                          {requests.map((r: FriendRequest) => {
                            const busy = pendingIds.has(r.id);
                            const hasEmail = !!r.fromEmail;
                            return (
                              <motion.li
                                key={r.id}
                                layout
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.18 }}
                                className="flex items-center gap-2 rounded-[9px] px-2 py-1.5 hover:bg-[var(--panel-2)]"
                              >
                                <Avatar id={r.id} name={r.name} avatarUrl={r.avatarUrl} size={26} />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[13px] font-medium text-[var(--text)]">
                                    {r.name}
                                  </p>
                                  {(r.leetcodeSolved !== undefined || r.codeforcesRating !== undefined) && (
                                    <p className="truncate font-mono text-[11px] text-[var(--text-faint)]">
                                      {r.leetcodeSolved !== undefined && `${r.leetcodeSolved} solved`}
                                      {r.leetcodeSolved !== undefined && r.codeforcesRating !== undefined && " · "}
                                      {r.codeforcesRating !== undefined && `CF ${r.codeforcesRating}`}
                                    </p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  disabled={busy || !hasEmail}
                                  onClick={() => handleAccept(r)}
                                  title={hasEmail ? "Accept" : "Missing email for this request"}
                                  className="flex h-6 w-6 items-center justify-center rounded-[7px] border border-[var(--border)] text-[var(--success)] transition-colors duration-150 hover:border-[var(--success)] hover:bg-[var(--success)] hover:text-[var(--success-hover-text)] disabled:opacity-40"
                                >
                                  ✓
                                </button>
                                <button
                                  type="button"
                                  disabled={busy || !hasEmail}
                                  onClick={() => handleDecline(r)}
                                  title={hasEmail ? "Decline" : "Missing email for this request"}
                                  className="flex h-6 w-6 items-center justify-center rounded-[7px] border border-[var(--border)] text-[var(--danger)] transition-colors duration-150 hover:border-[var(--danger)] hover:bg-[var(--danger)] hover:text-white disabled:opacity-40 py-auto"
                                >
                                  ✕
                                </button>
                              </motion.li>
                            );
                          })}
                        </AnimatePresence>
                      </ul>
                    )}
                  </>
                )}

                {/* ── Sent tab ── */}
                {isOwnProfile && activeTab === "sent" && (
                  <>
                    <p className="px-2 pb-1.5 pt-1 font-mono text-[11px] uppercase tracking-wide text-[var(--text-faint)]">
                      Sent · {sent.length}
                    </p>
                    {sent.length === 0 ? (
                      <p className="px-2 py-3 text-[12px] text-[var(--text-faint)]">
                        No sent requests.
                      </p>
                    ) : (
                      <ul className="space-y-0.5">
                        <AnimatePresence initial={false}>
                          {sent.map((r: SentFriendRequest) => {
                            const busy = pendingIds.has(r.id);
                            const hasEmail = !!r.toEmail;
                            return (
                              <motion.li
                                key={r.id}
                                layout
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.18 }}
                                className="group/row flex items-center gap-2 rounded-[9px] px-2 py-1.5 hover:bg-[var(--panel-2)]"
                              >
                                <Avatar id={r.id} name={r.name} avatarUrl={r.avatarUrl} size={26} />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-[13px] font-medium text-[var(--text)]">
                                    {r.name}
                                  </p>
                                  <p className="truncate font-mono text-[11px] text-[var(--text-faint)]">
                                    pending…
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  disabled={busy || !hasEmail}
                                  onClick={() => handleCancel(r)}
                                  title={hasEmail ? "Cancel request" : "Missing email for this request"}
                                  className="flex h-6 w-6 items-center justify-center rounded-[7px] text-[var(--text-faint)] opacity-0 transition-all duration-150 hover:bg-[var(--panel-2)] hover:text-[var(--danger)] group-hover/row:opacity-100 disabled:opacity-40"
                                >
                                  ×
                                </button>
                              </motion.li>
                            );
                          })}
                        </AnimatePresence>
                      </ul>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}