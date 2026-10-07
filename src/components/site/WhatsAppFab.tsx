import { MessageCircle } from "lucide-react";

export function WhatsAppFab() {
  return (
    <a
      href="https://wa.me/919071108591?text=Hello%20Brunda%20Traders%2C%20I%20would%20like%20to%20enquire%20about%20your%20rice%20products."
      target="_blank"
      rel="noopener noreferrer"
      className="whatsapp-fab fixed bottom-6 right-5 z-40 h-14 w-14 grid place-items-center rounded-full shadow-elegant hover:scale-105 transition-transform"
      aria-label="Chat on WhatsApp"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.3-4.8A8.5 8.5 0 1 1 20.5 11.7Z"/><path d="M8.1 7.7c-.5.1-.8.9-.6 1.8.5 2.5 3 5 5.5 5.7 1 .2 1.9-.1 2-.7l.2-1.1-2.3-1.2-.8.9c-1.2-.5-2.4-1.7-2.9-2.9l.8-.8-1.1-2.1Z"/></svg>
    </a>
  );
}
