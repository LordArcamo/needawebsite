import type { Trade } from "./types";

/**
 * Design kits — one distinct visual identity per trade so the generated sites
 * don't look like one recolored template. Each kit picks a characterful font
 * pairing, a real color system, a hero texture, and (for electrical) a dark
 * mode. The renderer injects kit.vars as CSS custom properties.
 */
export interface Kit {
  fontsHref: string;
  fontDisplay: string;
  fontBody: string;
  mode: "light" | "dark";
  vars: Record<string, string>;
}

export const KITS: Record<Trade, Kit> = {
  // HVAC — cool, precise, technical. Blueprint grid texture.
  hvac: {
    fontsHref:
      "https://fonts.googleapis.com/css2?family=Archivo:wght@600;700;800&family=Hanken+Grotesk:wght@400;500;600;700&display=swap",
    fontDisplay: "'Archivo', sans-serif",
    fontBody: "'Hanken Grotesk', sans-serif",
    mode: "light",
    vars: {
      "--bg": "#eef5f9",
      "--bg-alt": "#e3eef4",
      "--surface": "#ffffff",
      "--ink": "#0b2230",
      "--muted": "#54707f",
      "--line": "#d3e3ec",
      "--accent": "#0596c7",
      "--accent-dark": "#045b7a",
      "--accent-soft": "#d8eef7",
      "--accent-2": "#053a4e",
      "--accent-ink": "#ffffff",
      "--hero-bg":
        "repeating-linear-gradient(0deg, rgba(5,150,199,.06) 0 1px, transparent 1px 30px), repeating-linear-gradient(90deg, rgba(5,150,199,.06) 0 1px, transparent 1px 30px), radial-gradient(900px 480px at 82% -12%, #cdeaf6 0%, transparent 60%), linear-gradient(180deg,#eef7fb,#ffffff)",
      "--header-bg": "rgba(255,255,255,.82)",
      "--footer-bg": "#07222e",
      "--footer-ink": "#b8d6e2",
      "--shadow": "0 30px 60px -40px rgba(5,58,78,.5)",
      "--display-weight": "800",
    },
  },

  // Plumbing — bold, dependable, urgent. Blue base, safety-orange spark.
  plumbing: {
    fontsHref:
      "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Public+Sans:wght@400;500;600;700&display=swap",
    fontDisplay: "'Bricolage Grotesque', sans-serif",
    fontBody: "'Public Sans', sans-serif",
    mode: "light",
    vars: {
      "--bg": "#eef2fa",
      "--bg-alt": "#e6ecf7",
      "--surface": "#ffffff",
      "--ink": "#0b1733",
      "--muted": "#5b6781",
      "--line": "#d7def0",
      "--accent": "#1f4fd8",
      "--accent-dark": "#14328f",
      "--accent-soft": "#dde6fb",
      "--accent-2": "#0a1430",
      "--accent-ink": "#ffffff",
      "--hero-bg":
        "radial-gradient(760px 380px at 16% -18%, #ffe0c6 0%, transparent 55%), radial-gradient(700px 420px at 92% 0%, #d3deff 0%, transparent 60%), linear-gradient(180deg,#eaf0fc,#ffffff)",
      "--header-bg": "rgba(255,255,255,.82)",
      "--footer-bg": "#0a1430",
      "--footer-ink": "#b9c4e6",
      "--shadow": "0 30px 60px -40px rgba(20,50,143,.5)",
      "--display-weight": "800",
    },
  },

  // Electrical — high-voltage. Dark theme, electric-yellow accent.
  electrical: {
    fontsHref:
      "https://fonts.googleapis.com/css2?family=Unbounded:wght@600;700;800&family=DM+Sans:wght@400;500;600;700&display=swap",
    fontDisplay: "'Unbounded', sans-serif",
    fontBody: "'DM Sans', sans-serif",
    mode: "dark",
    vars: {
      "--bg": "#0a0e16",
      "--bg-alt": "#0f1622",
      "--surface": "#141c2a",
      "--ink": "#f3f6fb",
      "--muted": "#93a2b8",
      "--line": "#243247",
      "--accent": "#facc15",
      "--accent-dark": "#e0b40a",
      "--accent-soft": "#2a2410",
      "--accent-2": "#06090f",
      "--accent-ink": "#0a0e16",
      "--hero-bg":
        "radial-gradient(720px 400px at 80% -10%, rgba(250,204,21,.18) 0%, transparent 60%), repeating-linear-gradient(135deg, rgba(250,204,21,.05) 0 2px, transparent 2px 26px), linear-gradient(180deg,#0b1019,#0a0e16)",
      "--header-bg": "rgba(10,14,22,.8)",
      "--footer-bg": "#06090f",
      "--footer-ink": "#93a2b8",
      "--shadow": "0 30px 70px -40px rgba(0,0,0,.85)",
      "--display-weight": "700",
    },
  },

  // Roofing — industrial, sturdy. Heavy condensed display, brick red, diagonal texture.
  roofing: {
    fontsHref:
      "https://fonts.googleapis.com/css2?family=Anton&family=Barlow:wght@400;500;600;700&display=swap",
    fontDisplay: "'Anton', sans-serif",
    fontBody: "'Barlow', sans-serif",
    mode: "light",
    vars: {
      "--bg": "#f4f1ed",
      "--bg-alt": "#ece7e0",
      "--surface": "#ffffff",
      "--ink": "#1b1714",
      "--muted": "#6c6258",
      "--line": "#e0d9cf",
      "--accent": "#c0392b",
      "--accent-dark": "#8c2419",
      "--accent-soft": "#f6e2de",
      "--accent-2": "#1b1714",
      "--accent-ink": "#ffffff",
      "--hero-bg":
        "repeating-linear-gradient(135deg, rgba(27,23,20,.05) 0 14px, transparent 14px 28px), radial-gradient(760px 420px at 84% -12%, #f3ddd8 0%, transparent 60%), linear-gradient(180deg,#efe9e1,#ffffff)",
      "--header-bg": "rgba(244,241,237,.85)",
      "--footer-bg": "#1b1714",
      "--footer-ink": "#c8bcae",
      "--shadow": "0 30px 60px -40px rgba(27,23,20,.45)",
      "--display-weight": "400",
    },
  },

  // General — editorial, refined, trustworthy. Characterful serif display.
  general: {
    fontsHref:
      "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Mulish:wght@400;500;600;700&display=swap",
    fontDisplay: "'Fraunces', serif",
    fontBody: "'Mulish', sans-serif",
    mode: "light",
    vars: {
      "--bg": "#f8f5ef",
      "--bg-alt": "#f0ece2",
      "--surface": "#ffffff",
      "--ink": "#202924",
      "--muted": "#6a746c",
      "--line": "#e6e0d4",
      "--accent": "#0f766e",
      "--accent-dark": "#0a544e",
      "--accent-soft": "#d7efe9",
      "--accent-2": "#202924",
      "--accent-ink": "#ffffff",
      "--hero-bg":
        "radial-gradient(820px 460px at 78% -12%, #d8efe9 0%, transparent 60%), linear-gradient(180deg,#faf7f1,#ffffff)",
      "--header-bg": "rgba(248,245,239,.85)",
      "--footer-bg": "#202924",
      "--footer-ink": "#cfd6cd",
      "--shadow": "0 30px 60px -40px rgba(32,41,36,.4)",
      "--display-weight": "600",
    },
  },
};

export function kitFor(trade: Trade): Kit {
  return KITS[trade] ?? KITS.general;
}
