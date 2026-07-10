"use client";

import { useState, useRef, useEffect } from "react";
import { FriendsData } from "@/lib/profile/types";

interface FriendsWidgetProps {
  data: FriendsData;
  onAccept?: (id: string) => void;
  onDecline?: (id: string) => void;
}

const AVATAR_COLORS = ['#ffa116', '#2f9bdb', '#8b7bd8', '#3fb950', '#f85149', '#d4a5ff', '#7fd1ff', '#ffb347'];

function getInitialColor(name: string, idx: number) {
  return AVATAR_COLORS[idx % AVATAR_COLORS.length];
}

function safeInitials(name: string | null | undefined): string {
  const safe = name ?? '';
  return safe.charAt(0).toUpperCase() + (safe.charAt(1)?.toLowerCase() ?? '');
}

export default function FriendsWidget({ data, onAccept, onDecline }: FriendsWidgetProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const { friends, pendingRequests } = data;
  const displayFriends = friends.slice(0, 3);
  const extraCount = friends.length - displayFriends.length;

  return (
    <div ref={ref} style={{ position: 'relative' }} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <div
        className="friends-trigger"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: 'var(--panel)',
          border: '1px solid var(--border)',
          borderRadius: '100px',
          padding: '6px 8px 6px 6px',
          cursor: 'pointer',
          transition: 'border-color 0.2s ease, transform 0.2s ease',
        }}
      >
        <div className="avatar-stack" style={{ display: 'flex' }}>
          {displayFriends.map((f, i) => (
            <div
              key={f.id}
              className="mini-avatar"
              style={{
                width: '24px',
                height: '24px',
                borderRadius: '50%',
                border: '2px solid var(--panel)',
                marginLeft: i === 0 ? '0' : '-8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '9.5px',
                fontWeight: 700,
                fontFamily: 'var(--font-jetbrains-mono)',
                color: '#000',
                backgroundColor: getInitialColor(f.name, i),
              }}
            >
              {safeInitials(f.name)}
            </div>
          ))}
        </div>
        <span style={{ fontSize: '12.5px', fontFamily: 'var(--font-jetbrains-mono)', color: 'var(--text-dim)' }}>
          {friends.length} friend{friends.length !== 1 ? 's' : ''}
        </span>
        {pendingRequests.length > 0 && (
          <span
            style={{
              backgroundColor: 'var(--lc)',
              color: 'var(--bg)',
              fontSize: '10.5px',
              fontWeight: 700,
              fontFamily: 'var(--font-jetbrains-mono)',
              width: '18px',
              height: '18px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {pendingRequests.length}
          </span>
        )}
      </div>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            right: '0',
            width: '280px',
            backgroundColor: 'var(--panel)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '14px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            zIndex: 20,
          }}
        >
          {pendingRequests.length > 0 && (
            <>
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-jetbrains-mono)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '10px' }}>
                Pending requests
              </div>
              {pendingRequests.map((req, i) => (
                <div
                  key={req.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '7px 0',
                    borderBottom: i < pendingRequests.length - 1 ? '1px solid var(--border-soft)' : 'none',
                  }}
                >
                  <div
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '10.5px',
                      fontWeight: 700,
                      fontFamily: 'var(--font-jetbrains-mono)',
                      color: '#000',
                      backgroundColor: getInitialColor(req.name, i),
                      flexShrink: 0,
                    }}
                  >
                    {safeInitials(req.name)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '12.5px', color: 'var(--text)' }}>{req.name}</div>
                    {(req.codeforcesRating || req.leetcodeSolved) && (
                      <div style={{ fontSize: '10.5px', color: 'var(--text-faint)', fontFamily: 'var(--font-jetbrains-mono)' }}>
                        {req.codeforcesRating ? `${req.codeforcesRating} CF` : ''}
                        {req.codeforcesRating && req.leetcodeSolved ? ' · ' : ''}
                        {req.leetcodeSolved ? `${req.leetcodeSolved} LC` : ''}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      onClick={() => onAccept?.(req.id)}
                      className="fp-btn accept"
                      title="Accept"
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '7px',
                        border: '1px solid var(--border)',
                        background: 'transparent',
                        color: 'var(--text-dim)',
                        fontSize: '11px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#173e1f';
                        e.currentTarget.style.borderColor = '#2fb350';
                        e.currentTarget.style.color = '#3fb950';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.borderColor = 'var(--border)';
                        e.currentTarget.style.color = 'var(--text-dim)';
                      }}
                    >
                      ✓
                    </button>
                    <button
                      onClick={() => onDecline?.(req.id)}
                      className="fp-btn decline"
                      title="Decline"
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '7px',
                        border: '1px solid var(--border)',
                        background: 'transparent',
                        color: 'var(--text-dim)',
                        fontSize: '11px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#3a1418';
                        e.currentTarget.style.borderColor = '#f85149';
                        e.currentTarget.style.color = '#f85149';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.borderColor = 'var(--border)';
                        e.currentTarget.style.color = 'var(--text-dim)';
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
              <div style={{ marginTop: '12px' }} />
            </>
          )}

          <div style={{ fontSize: '11px', fontFamily: 'var(--font-jetbrains-mono)', color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '10px' }}>
            Friends · {friends.length}
          </div>
          {friends.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-faint)', padding: '7px 0', textAlign: 'center' }}>
              No friends yet
            </div>
          ) : (
            friends.slice(0, 8).map((f, i) => (
              <div
                key={f.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  padding: '7px 0',
                  borderBottom: i < Math.min(friends.length, 8) - 1 ? '1px solid var(--border-soft)' : 'none',
                }}
              >
                <div
                  style={{
                    width: '28px',
                    height: '28px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    fontFamily: 'var(--font-jetbrains-mono)',
                    color: '#000',
                    backgroundColor: getInitialColor(f.name, i),
                    flexShrink: 0,
                  }}
                >
                  {safeInitials(f.name)}
                </div>
                <div style={{ fontSize: '12.5px', color: 'var(--text)', flex: 1 }}>{f.name}</div>
                <div style={{ fontSize: '10.5px', color: 'var(--text-faint)', fontFamily: 'var(--font-jetbrains-mono)' }}>
                  {f.status === 'online' ? 'online' : (f.lastActiveLabel || '')}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
