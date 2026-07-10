"use client";

import Image from "next/image";
import Link from "next/link";
import { UserDetails, FriendsData } from "@/lib/profile/types";
import FriendsWidget from "./FriendsWidget";

interface ProfileHeaderProps {
  details: UserDetails;
  userId: string;
  friendsData: FriendsData;
  isOwnProfile: boolean;
  onAcceptFriend?: (id: string) => void;
  onDeclineFriend?: (id: string) => void;
}

export default function ProfileHeader({
  details,
  userId,
  friendsData,
  isOwnProfile,
  onAcceptFriend,
  onDeclineFriend,
}: ProfileHeaderProps) {
  const chips = [
    { label: details.college, show: !!details.college },
    { label: `${details.degree || ''}${details.degree && details.branch ? ', ' : ''}${details.branch || ''}`, show: !!(details.degree || details.branch) },
    { label: details.yearOfGraduation ? `Class of ${details.yearOfGraduation}` : '', show: !!details.yearOfGraduation },
    { label: details.country, show: !!details.country },
  ].filter((c) => c.show);

  const socialIcons = [
    { key: 'gh', url: details.github, show: !!details.github },
    { key: 'in', url: details.linkedin, show: !!details.linkedin },
    { key: 'tw', url: details.twitter, show: !!details.twitter },
    { key: 'ig', url: details.instagram, show: !!details.instagram },
  ].filter((s) => s.show);

  const memberDate = details.createdAt
    ? new Date(details.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
    : '';

  return (
    <div className="profile-header" style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', marginBottom: '28px' }}>
      {details.imageUrl ? (
        <img
          className="avatar"
          src={details.imageUrl}
          alt="avatar"
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '18px',
            objectFit: 'cover',
            border: '1px solid var(--border)',
            flexShrink: 0,
          }}
        />
      ) : (
        <div
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '18px',
            border: '1px solid var(--border)',
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '28px',
            fontFamily: 'var(--font-space-grotesk)',
            fontWeight: 700,
            color: 'var(--text-dim)',
            backgroundColor: 'var(--panel-2)',
          }}
        >
          {(details.name || 'U').charAt(0).toUpperCase()}
        </div>
      )}

      <div className="id-block" style={{ flex: 1, minWidth: 0 }}>
        <div className="id-top" style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <h1 className="name" style={{ fontFamily: 'var(--font-space-grotesk)', fontWeight: 700, fontSize: '28px', letterSpacing: '-0.01em', margin: 0, color: 'var(--text)' }}>
            {details.name || 'User'}
          </h1>
          <span className="handle" style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: '13px', color: 'var(--text-faint)' }}>
            @{userId}
          </span>
        </div>

        {details.bio && (
          <p className="bio" style={{ color: 'var(--text-dim)', fontSize: '14.5px', margin: '8px 0 12px', maxWidth: '520px' }}>
            {details.bio}
          </p>
        )}

        <div className="meta-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {chips.map((chip, i) => (
            <span
              key={i}
              className="meta-chip"
              style={{
                fontSize: '12.5px',
                fontFamily: 'var(--font-jetbrains-mono)',
                color: 'var(--text-dim)',
                backgroundColor: 'var(--panel)',
                border: '1px solid var(--border)',
                padding: '4px 10px',
                borderRadius: '100px',
              }}
            >
              {chip.label}
            </span>
          ))}
        </div>

        <div className="socials" style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
          {socialIcons.map((s) => (
            <a
              key={s.key}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="social-icon"
              style={{
                width: '30px',
                height: '30px',
                borderRadius: '9px',
                border: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-faint)',
                fontSize: '12px',
                fontFamily: 'var(--font-jetbrains-mono)',
                transition: 'all 0.2s ease',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#3a3f47';
                e.currentTarget.style.color = 'var(--text)';
                e.currentTarget.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.color = 'var(--text-faint)';
                e.currentTarget.style.transform = '';
              }}
            >
              {s.key}
            </a>
          ))}
        </div>
      </div>

      <div className="header-actions" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px', flexShrink: 0 }}>
        {isOwnProfile && (
          <Link
            href="/edit"
            className="edit-btn"
            style={{
              fontFamily: 'var(--font-jetbrains-mono)',
              fontSize: '13px',
              color: 'var(--bg)',
              backgroundColor: 'var(--text)',
              border: 'none',
              padding: '10px 18px',
              borderRadius: '9px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              textDecoration: 'none',
              transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = '';
              e.currentTarget.style.boxShadow = '';
            }}
          >
            ✎ Edit Profile
          </Link>
        )}

        <FriendsWidget
          data={friendsData}
          onAccept={onAcceptFriend}
          onDecline={onDeclineFriend}
        />

        {memberDate && (
          <span className="joined" style={{ fontSize: '11.5px', color: 'var(--text-faint)', fontFamily: 'var(--font-jetbrains-mono)' }}>
            joined {memberDate}
          </span>
        )}
      </div>
    </div>
  );
}
