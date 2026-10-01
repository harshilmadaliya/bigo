
"use client";
import React from "react";

const CardSkeleton = ({ count = 1 }: { count?: number }) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="
            card-skeleton-blink
            rounded-2xl
            border
            p-3.5
          "
          style={{
            borderColor: "var(--border)",
            background: "var(--panel)",
          }}
        >
          <div className="flex items-center justify-between gap-3">
            {/* User */}
            <div className="flex min-w-0 items-center gap-3">
              {/* Avatar */}
              <div
                className="
                  h-11
                  w-11
                  shrink-0
                  rounded-xl
                  border
                "
                style={{
                  background: "var(--panel-2)",
                  borderColor: "var(--border)",
                }}
              />

              {/* Details */}
              <div className="min-w-0 space-y-2">
                {/* Name */}
                <div
                  className="
                    h-3.5
                    w-28
                    rounded-md
                  "
                  style={{
                    background: "var(--panel-2)",
                  }}
                />

                {/* User ID */}
                <div
                  className="
                    h-2.5
                    w-20
                    rounded-md
                  "
                  style={{
                    background: "var(--panel-2)",
                  }}
                />

                {/* College */}
                <div
                  className="
                    h-2.5
                    w-36
                    rounded-md
                  "
                  style={{
                    background: "var(--panel-2)",
                  }}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex shrink-0 items-center gap-1.5">
              {/* View */}
              <div
                className="
                  h-7
                  w-16
                  rounded-lg
                  border
                "
                style={{
                  background: "var(--panel-2)",
                  borderColor: "var(--border)",
                }}
              />

              {/* Add / Status */}
              <div
                className="
                  h-7
                  w-14
                  rounded-lg
                "
                style={{
                  background: "var(--panel-2)",
                }}
              />
            </div>
          </div>
        </div>
      ))}
    </>
  );
};

export default CardSkeleton;




