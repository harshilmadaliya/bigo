"use client";

import { useCallback, useState } from "react";
import axios from "axios";
import type { UserData } from "@/lib/profile/types";
import { PLATFORM_HANDLE_LABEL, PLATFORM_LABEL, type Platform } from "@/lib/profile/platforms";

const api = (path: string) => `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}${path}`;

export interface PlatformConnectState {
  value: string;
  saved: string;
  loading: boolean;
  error: string | null;
}

export interface ConnectPlatformApi {
  state: Record<Platform, PlatformConnectState>;
  setValue: (platform: Platform, value: string) => void;
  connect: (platform: Platform) => void;
  disconnect: (platform: Platform) => Promise<boolean>;
  isConnected: (platform: Platform) => boolean;
  /** Seeds both platforms from freshly loaded handles. */
  hydrate: (handles: Record<Platform, string>) => void;
}

export interface UseConnectPlatformOptions {
  /** Handle currently persisted to user_details, seeded once on mount. */
  initialHandles: Record<Platform, string>;
  /** Email passed to connectPlatform. Only ever the viewer's own. */
  currentUserEmail?: string;
  /** Enables the post-connect refetch of the profile snapshot. */
  userId?: string;
  onDataChange?: (data: UserData) => void;
  onHandleChange?: (platform: Platform, handle: string) => void;
  onSynced?: () => void;
}

/**
 * Owns the connect flow for both platforms.
 *
 * The ordering matters: connectPlatform answers HTTP 200 with `success:false`
 * when the platform fetch throws, so a bad handle has to be detected from the
 * body rather than the catch. The handle is only persisted once the connect
 * genuinely succeeded, because batch refresh re-reads handles from user_details
 * and would otherwise keep retrying a bad one.
 */
export function useConnectPlatform({
  initialHandles,
  currentUserEmail,
  userId,
  onDataChange,
  onHandleChange,
  onSynced,
}: UseConnectPlatformOptions) {
  const [state, setState] = useState<Record<Platform, PlatformConnectState>>({
    leetcode: {
      value: initialHandles.leetcode,
      saved: initialHandles.leetcode,
      loading: false,
      error: null,
    },
    codeforces: {
      value: initialHandles.codeforces,
      saved: initialHandles.codeforces,
      loading: false,
      error: null,
    },
  });

  const patch = useCallback(
    (platform: Platform, next: Partial<PlatformConnectState>) =>
      setState((prev) => ({
        ...prev,
        [platform]: { ...prev[platform], ...next },
      })),
    [],
  );

  const setValue = useCallback(
    (platform: Platform, value: string) => patch(platform, { value, error: null }),
    [patch],
  );

  // The profile view seeds from props on first render, but the edit page loads
  // its handles asynchronously, so it needs a way to push them in once they land.
  const hydrate = useCallback(
    (handles: Record<Platform, string>) =>
      setState((prev) => ({
        leetcode: {
          ...prev.leetcode,
          value: handles.leetcode,
          saved: handles.leetcode,
          error: null,
        },
        codeforces: {
          ...prev.codeforces,
          value: handles.codeforces,
          saved: handles.codeforces,
          error: null,
        },
      })),
    [],
  );

  const connect = useCallback(
    async (platform: Platform) => {
      const handle = state[platform].value.trim();
      if (!handle) return;

      patch(platform, { loading: true, error: null });

      try {
        const res = await axios.post(api("/api/plateform/connectPlatform"), {
          email: currentUserEmail,
          platform,
          handle,
        });

        if (!res.data?.success) {
          patch(platform, {
            error: `Couldn't connect to ${PLATFORM_LABEL[platform]} — check the ${PLATFORM_HANDLE_LABEL[platform]}.`,
          });
          return;
        }

        const saved = await axios.post(
          api("/api/userDetails/addPlatformProfileName"),
          { platform, handle },
        );

        if (!saved.data?.success) {
          patch(platform, {
            error: `Connected to ${PLATFORM_LABEL[platform]}, but couldn't save the ${PLATFORM_HANDLE_LABEL[platform]}.`,
          });
          return;
        }

        patch(platform, { value: handle, saved: handle, error: null });
        onHandleChange?.(platform, handle);

        // The connect and the persistence both landed, so a failed refetch is
        // not a failed connect — surface fresh data when we can, keep the
        // handle otherwise rather than reporting an error the user can't fix.
        if (userId && onDataChange) {
          try {
            const fresh = await axios.post(api("/api/plateform/fetchPlatformData"), {
              userId,
            });
            onDataChange(fresh.data.userData);
            onSynced?.();
          } catch (refreshError) {
            console.error("Post-connect refresh failed", refreshError);
          }
        }
      } catch (error) {
        console.error(error);
        patch(platform, { error: "Something went wrong. Please try again." });
      } finally {
        patch(platform, { loading: false });
      }
    },
    [state, patch, currentUserEmail, userId, onDataChange, onHandleChange, onSynced],
  );

  // A handle only counts as connected while the input still matches what is
  // persisted, so typing a new handle drops the field back to "not connected"
  // without waiting on a request.
  const isConnected = useCallback(
    (platform: Platform) => {
      const { value, saved } = state[platform];
      return value !== "" && value === saved;
    },
    [state],
  );

  const disconnect = useCallback(
    async (platform: Platform): Promise<boolean> => {
      patch(platform, { loading: true, error: null });

      try {
        const res = await axios.post(api("/api/plateform/disconnectPlatform"), {
          platform,
        });

        if (!res.data?.success) {
          patch(platform, {
            error: `Couldn't disconnect ${PLATFORM_LABEL[platform]}.`,
          });
          return false;
        }

        // Reset both value and saved so the field empties and the card reports
        // "not connected" — the handle is gone from user_details now.
        patch(platform, { value: "", saved: "", error: null });
        onHandleChange?.(platform, "");

        // Deliberately no onSynced() here: nothing was re-fetched from the
        // platform, and stamping the refresh time would start the ⟳ cooldown as
        // though a refresh had just happened.
        if (userId && onDataChange) {
          try {
            const fresh = await axios.post(
              api("/api/plateform/fetchPlatformData"),
              { userId },
            );
            onDataChange(fresh.data.userData);
          } catch (refreshError) {
            console.error("Post-disconnect refresh failed", refreshError);
          }
        }

        return true;
      } catch (error) {
        console.error(error);
        patch(platform, { error: "Something went wrong. Please try again." });
        return false;
      } finally {
        patch(platform, { loading: false });
      }
    },
    [patch, userId, onDataChange, onHandleChange],
  );

  return { state, setValue, connect, disconnect, isConnected, hydrate };
}
