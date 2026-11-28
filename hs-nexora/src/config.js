// Public site configuration. Replace null with your real HTTPS URL when ready.
// These settings are public. NEVER put API keys or database secrets in this file.
export const siteConfig = {
  orderUrl: '/order', // Dedicated HS Nexora customer order website (same-origin route)
  socials: {
    whatsapp: 'https://wa.me/919487315766', // Official studio WhatsApp supplied by owner
    linkedin: 'https://www.linkedin.com/in/haritha-h-1b144537b/', // Official owner profile
    youtube: 'https://www.youtube.com/@HS_Nexora', // Official studio channel
  },
};
export const safeExternalUrl = value => {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
};
