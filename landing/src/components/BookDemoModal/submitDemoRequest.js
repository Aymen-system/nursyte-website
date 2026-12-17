/**
 * Default submission handler for <BookDemoModal />.
 *
 * Contract: return a Promise that
 *   - RESOLVES only when the request was genuinely accepted (2xx) → modal shows the success state
 *   - REJECTS / THROWS on any failure → modal stays on the form and shows an inline error
 *
 * Configure by setting VITE_DEMO_REQUEST_ENDPOINT in your .env, e.g.
 *   VITE_DEMO_REQUEST_ENDPOINT=https://api.example.com/demo-requests
 *
 * Or bypass this file entirely by passing your own `onSubmit` prop (HubSpot, Formspree,
 * Supabase, Resend, your own API...). Until something is configured, submissions FAIL on
 * purpose — the modal never pretends data was sent.
 *
 * Payload sent:
 *   { name, email, company, topic|null, source: 'website-book-a-demo', submittedAt: ISO string }
 */
const ENDPOINT = import.meta.env?.VITE_DEMO_REQUEST_ENDPOINT;

export async function submitDemoRequest(data) {
  if (!ENDPOINT) {
    throw new Error(
      'No demo-request endpoint configured. Set VITE_DEMO_REQUEST_ENDPOINT or pass an onSubmit prop to <BookDemoModal />.'
    );
  }
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ ...data, source: 'website-book-a-demo', submittedAt: new Date().toISOString() }),
  });
  if (!res.ok) throw new Error(`Demo request failed with status ${res.status}`);
  return res.json().catch(() => ({}));
}
