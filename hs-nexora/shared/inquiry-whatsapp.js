// Called by the inquiry endpoint only after a confirmed database insert.
export const INQUIRY_WHATSAPP_NUMBER = '919487315766';
export function createInquiryMessage(inquiry) {
  return `HS NEXORA – NEW PROJECT INQUIRY

REFERENCE: ${inquiry.id}
NAME: ${inquiry.name}
EMAIL: ${inquiry.email}
CUSTOMER WHATSAPP: ${inquiry.whatsapp || 'Not provided'}
SERVICE: ${inquiry.service}

PROJECT DETAILS:
${inquiry.description}`;
}
export function createInquiryWhatsAppUrl(inquiry) {
  return `https://wa.me/${INQUIRY_WHATSAPP_NUMBER}?text=${encodeURIComponent(createInquiryMessage(inquiry))}`;
}
