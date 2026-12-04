/** The WhatsApp number every contact and free-trial link on the site opens. */
export const WHATSAPP_NUMBER = "212787736166"

/** A wa.me link that opens a chat with `message` already typed in. */
export function whatsappHref(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}

/** Every "Try for free" CTA. */
export const FREE_TRIAL_WHATSAPP_HREF = whatsappHref(
  "Hello! I am interested in starting a *Free Trial* for *IPTV NOW*."
)

/** The floating contact button. */
export const CONTACT_WHATSAPP_HREF = whatsappHref(
  "Hello! I am interested in your services at *IPTV NOW*."
)
