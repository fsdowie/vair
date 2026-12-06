const NAV_ITEMS = [
  { id: "referee",    emoji: "🤖", label: "AI Referee" },
  { id: "misconduct", emoji: "📋", label: "Misconduct Report" },
  { id: "games",      emoji: "📅", label: "Games Organizer" },
  { id: "features",   emoji: "✨", label: "Features" },
  { id: "about",      emoji: "💬", label: "Send Feedback" },
];

const MEMBERS_ONLY = ["misconduct", "games"];

export default function Sidebar({ open, onClose, activePage, onNavigate, userEmail, isAdmin }) {
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            zIndex: 998,
          }}
        />
      )}

      {/* Panel */}
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        bottom: 0,
        width: 260,
        background: "linear-gradient(180deg, #0a1e0f 0%, #0a1628 100%)",
        borderRight: "1px solid rgba(29,158,117,0.2)",
        zIndex: 999,
        transform: open ? "translateX(0)" : "translateX(-100%)",
        transition: "transform 0.25s ease",
        display: "flex",
        flexDirection: "column",
        paddingTop: 64,
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            background: "transparent",
            border: "none",
            color: "rgba(232,245,233,0.6)",
            fontSize: 20,
            cursor: "pointer",
            padding: "4px 8px",
            borderRadius: 6,
            lineHeight: 1,
          }}
          aria-label="Close menu"
        >
          ✕
        </button>

        {/* Logo */}
        <div style={{ padding: "0 24px 24px", borderBottom: "1px solid rgba(29,158,117,0.12)", textAlign: "center" }}>
          <img src="/vair-logo.svg" alt="VAiR" style={{ width: 140, maxWidth: "100%" }} />
          <div style={{
            marginTop: 10,
            fontSize: 11,
            color: "#8fd9bb",
            background: "rgba(29,158,117,0.12)",
            border: "1px solid rgba(29,158,117,0.3)",
            borderRadius: 8,
            padding: "6px 10px",
            lineHeight: 1.4,
          }}>
            ✅ Updated for 2026/27 — Laws of the Game, EA, ECNL, N1, MLS NEXT Academy, High School (NFHS/WIAA) & College (NCAA) rules
          </div>
        </div>

        {/* Nav items */}
        <nav style={{ padding: "16px 12px", flex: 1 }}>
          {[
            // Misconduct reports and the games organizer need an account
            // (guests and signed-out visitors only get the AI Referee).
            ...NAV_ITEMS.filter(item => userEmail || !MEMBERS_ONLY.includes(item.id)),
            ...(isAdmin ? [{ id: "admin", emoji: "⚙️", label: "Admin" }] : []),
          ].map(item => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); onClose(); }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  width: "100%",
                  padding: "11px 14px",
                  marginBottom: 4,
                  background: isActive ? "rgba(29,158,117,0.15)" : "transparent",
                  border: isActive ? "1px solid rgba(29,158,117,0.3)" : "1px solid transparent",
                  borderRadius: 10,
                  color: isActive ? "#5ecda4" : "rgba(232,245,233,0.75)",
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 400,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.15s",
                  fontFamily: "system-ui, -apple-system, sans-serif",
                }}
                onMouseEnter={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = "rgba(29,158,117,0.07)";
                    e.currentTarget.style.color = "#e8f5e9";
                  }
                }}
                onMouseLeave={e => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = "rgba(232,245,233,0.75)";
                  }
                }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>{item.emoji}</span>
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
    </>
  );
}
