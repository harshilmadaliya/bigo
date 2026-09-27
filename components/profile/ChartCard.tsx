"use client";

interface ChartCardProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
}

export default function ChartCard({
  title,
  subtitle,
  children,
  className = "",
}: ChartCardProps) {
  return (
    <div
      className={`card ${className}`}
      style={{
        border: "1px solid var(--border)",
        borderRadius: "14px",
        padding: "20px 22px",
        boxShadow: "none",
        transition:
          "border-color 220ms ease, transform 220ms ease, box-shadow 220ms ease",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor =
          "var(--border-soft, var(--border))";
        e.currentTarget.style.transform = "translateY(-1px)";
        e.currentTarget.style.boxShadow = "var(--shadow-lg)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border)";
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <h3
        style={{
          fontFamily: "var(--font-space-grotesk)",
          fontSize: "15px",
          fontWeight: 600,
          margin: "0 0 14px",
          color: "var(--text)",
        }}
      >
        {title}{" "}
        <span
          style={{
            color: "var(--text-faint)",
            fontFamily: "var(--font-jetbrains-mono)",
            fontWeight: 400,
            fontSize: "12px",
          }}
        >
          — {subtitle}
        </span>
      </h3>
      {children}
    </div>
  );
}
