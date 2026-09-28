"use client";

import { useCallback, useState } from "react";
import axios from "axios";
import type { UserData } from "@/lib/profile/types";
import {
  PLATFORM_HANDLE_LABEL,
  PLATFORM_LABEL,
  type Platform,
} from "@/lib/profile/platforms";

const api = (path: string) =>
  `${process.env.NEXT_PUBLIC_BASE_URL ?? ""}${path}`;

export interface PlatformConnectState {
  value: string;
  saved: string;
  loading: boolean;
  disconnecting: boolean;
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
 * `loading` is only for connect/reconnect.
 * `disconnecting` is only for disconnect.
 */
export function useConnectPlatform({
  initialHandles,
  currentUserEmail,
  userId,
  onDataChange,
  onHandleChange,
  onSynced,
}: UseConnectPlatformOptions) {
  const [state, setState] = useState<
    Record<Platform, PlatformConnectState>
  >({
    leetcode: {
      value: initialHandles.leetcode,
      saved: initialHandles.leetcode,
      loading: false,
      disconnecting: false,
      error: null,
    },
    codeforces: {
      value: initialHandles.codeforces,
      saved: initialHandles.codeforces,
      loading: false,
      disconnecting: false,
      error: null,
    },
  });

  const patch = useCallback(
    (platform: Platform, next: Partial<PlatformConnectState>) =>
      setState((prev) => ({
        ...prev,
        [platform]: {
          ...prev[platform],
          ...next,
        },
      })),
    [],
  );

  const setValue = useCallback(
    (platform: Platform, value: string) =>
      patch(platform, {
        value,
        error: null,
      }),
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

      patch(platform, {
        loading: true,
        error: null,
      });

      try {
        const res = await axios.post(
          api("/api/plateform/connectPlatform"),
          {
            email: currentUserEmail,
            platform,
            handle,
          },
        );

        if (!res.data?.success) {
          patch(platform, {
            error: `Couldn't connect to ${PLATFORM_LABEL[platform]} — check the ${PLATFORM_HANDLE_LABEL[platform]}.`,
          });
          return;
        }

        const saved = await axios.post(
          api("/api/userDetails/addPlatformProfileName"),
          {
            platform,
            handle,
          },
        );

        if (!saved.data?.success) {
          patch(platform, {
            error: `Connected to ${PLATFORM_LABEL[platform]}, but couldn't save the ${PLATFORM_HANDLE_LABEL[platform]}.`,
          });
          return;
        }

        patch(platform, {
          value: handle,
          saved: handle,
          error: null,
        });

        onHandleChange?.(platform, handle);

        // The connect and persistence both landed, so a failed refetch is
        // not a failed connect.
        if (userId && onDataChange) {
          try {
            const fresh = await axios.post(
              api("/api/plateform/fetchPlatformData"),
              {
                userId,
              },
            );

            onDataChange(fresh.data.userData);
            onSynced?.();
          } catch (refreshError) {
            console.error(
              "Post-connect refresh failed",
              refreshError,
            );
          }
        }
      } catch (error) {
        console.error(error);

        patch(platform, {
          error: "Something went wrong. Please try again.",
        });
      } finally {
        patch(platform, {
          loading: false,
        });
      }
    },
    [
      state,
      patch,
      currentUserEmail,
      userId,
      onDataChange,
      onHandleChange,
      onSynced,
    ],
  );

  // A handle only counts as connected while the input still matches what is
  // persisted.
  const isConnected = useCallback(
    (platform: Platform) => {
      const { value, saved } = state[platform];

      return value !== "" && value === saved;
    },
    [state],
  );

  const disconnect = useCallback(
    async (platform: Platform): Promise<boolean> => {
      // IMPORTANT:
      // Disconnect has its own loading state so the Connect button
      // does not show a spinner while disconnecting.
      patch(platform, {
        disconnecting: true,
        error: null,
      });

      try {
        const res = await axios.post(
          api("/api/plateform/disconnectPlatform"),
          {
            platform,
          },
        );

        if (!res.data?.success) {
          patch(platform, {
            error: `Couldn't disconnect ${PLATFORM_LABEL[platform]}.`,
          });

          return false;
        }

        // Reset both value and saved so the field empties and the card
        // reports "not connected".
        patch(platform, {
          value: "",
          saved: "",
          error: null,
        });

        onHandleChange?.(platform, "");

        // Deliberately no onSynced() here.
        if (userId && onDataChange) {
          try {
            const fresh = await axios.post(
              api("/api/plateform/fetchPlatformData"),
              {
                userId,
              },
            );

            onDataChange(fresh.data.userData);
          } catch (refreshError) {
            console.error(
              "Post-disconnect refresh failed",
              refreshError,
            );
          }
        }

        return true;
      } catch (error) {
        console.error(error);

        patch(platform, {
          error: "Something went wrong. Please try again.",
        });

        return false;
      } finally {
        // IMPORTANT:
        // Only disconnecting is reset here.
        patch(platform, {
          disconnecting: false,
        });
      }
    },
    [patch, userId, onDataChange, onHandleChange],
  );

  return {
    state,
    setValue,
    connect,
    disconnect,
    isConnected,
    hydrate,
  };
}
