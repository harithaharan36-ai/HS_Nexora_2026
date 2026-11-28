// Public site configuration. Replace null with your real HTTPS URL when ready.
// These settings are public. NEVER put API keys or database secrets in this file.
export const siteConfig = {
  orderUrl: null, // PLACEHOLDER — e.g. your separate customer customization website
  socials: {
    instagram: null, // PLACEHOLDER: your Instagram profile URL
    whatsapp: null, // PLACEHOLDER: your https://wa.me/ link with country code
    linkedin: null, // PLACEHOLDER: your LinkedIn page URL
    youtube: null, // PLACEHOLDER: your YouTube channel URL
  },
};
export const safeExternalUrl = value => {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : null; } catch { return null; }
};
