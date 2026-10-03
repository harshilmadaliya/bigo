"use client";

import Card from "./ChartCard";
import ConnectPlatformField from "./ConnectPlatformField";
import { PLATFORM_LABEL, type Platform } from "@/lib/profile/platforms";
import type { ConnectPlatformApi } from "@/lib/profile/useConnectPlatform";

interface ConnectPlatformSlotProps {
  platform: Platform;
  isOwnProfile: boolean;
  connect: ConnectPlatformApi;
}

/**
 * Fills a platform's slot in the profile when it isn't connected yet.
 *
 * Only the owner gets the form. A visitor must not be able to type a handle
 * here: addPlatformProfileName persists against the *session* email, so it
 * would silently write the visitor's handle to their own account and never
 * touch the profile they're looking at.
 */
export default function ConnectPlatformSlot({
  platform,
  isOwnProfile,
  connect,
}: ConnectPlatformSlotProps) {
  const state = connect.state[platform];

  if (!isOwnProfile) {
    return (
      <Card title={PLATFORM_LABEL[platform]} subtitle="not connected">
        <div
          className="py-8 text-center"
          style={{
            fontSize: "13px",
            color: "var(--text-faint)",
            fontFamily: "var(--font-jetbrains-mono)",
          }}
        >
          {PLATFORM_LABEL[platform]}&nbsp;isn&apos;t connected to this profile.
        </div>
      </Card>
    );
  }

  return (
    <Card title={PLATFORM_LABEL[platform]} subtitle="connect to start comparing">
      <ConnectPlatformField
        platform={platform}
        value={state.value}
        loading={state.loading}
        connected={connect.isConnected(platform)}
        error={state.error}
        onChange={(value) => connect.setValue(platform, value)}
        onConnect={() => connect.connect(platform)}
        showHeader={false}
      />
    </Card>
  );
}
