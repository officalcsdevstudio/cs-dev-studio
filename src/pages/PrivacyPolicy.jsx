import { useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { analytics } from '../lib/analytics';

const linkClass = 'text-cyan-300 underline underline-offset-4 break-words hover:text-white';
function External({ href, children }) {
  return <a className={linkClass} href={href} target="_blank" rel="noopener noreferrer">{children}</a>;
}
function Section({ id, title, children }) {
  return <section aria-labelledby={id} className="mb-10 space-y-3"><h2 id={id} className="text-2xl font-bold text-white">{title}</h2>{children}</section>;
}

const subscribe = () => () => {};
const getAvailability = () => Boolean(analytics?.available);
const getServerAvailability = () => null;

export default function PrivacyPolicy() {
  const available = useSyncExternalStore(subscribe, getAvailability, getServerAvailability);
  return (
    <main className="relative z-10 w-full px-6 md:px-12 lg:px-20 xl:px-32 py-12 md:py-16 min-h-[85vh]">
      <div className="max-w-3xl mx-auto text-gray-300 leading-relaxed">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link to="/" className={linkClass}>Home</Link></li><li aria-hidden="true">/</li><li aria-current="page">Privacy Policy</li>
          </ol>
        </nav>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-5">Privacy Policy</h1>
        <p className="mb-4 text-sm text-gray-400">Effective date and last updated: 9 December 2026</p>
        <p className="mb-10">CS Dev Studio operates from India. This notice explains how CS Dev Studio handles information when you visit www.csdevstudio.com, use its enquiry features or choose optional analytics. It applies to this website, not separately delivered client applications or third-party websites.</p>

        <Section id="enquiries" title="1. Information you choose to provide">
          <p>The contact form requests your name, email address, required mobile number with country calling code, selected service and message. We use these details to receive and respond to your enquiry, discuss a project and manage related correspondence. Providing a mobile number is required to submit this form and allows us to contact you by phone about your enquiry. The form sends its contents through EmailJS to our business email service. You can also contact us directly by email or use our WhatsApp link; those services process the messages you choose to send under their own terms.</p>
          <p>Please do not include passwords, payment details, confidential medical information or other sensitive information in a general enquiry. Do not send proprietary source code, APK or firmware files, hardware schematics, credentials or trade secrets through the enquiry form, email or WhatsApp before an appropriate NDA or written confidentiality arrangement is in place and a secure transfer method is agreed. Sending an enquiry does not require accepting analytics.</p>
        </Section>
        <Section id="hosting" title="2. Website operation and technical data">
          <p>Our website is hosted by Vercel. Hosting and network services may process IP addresses, request times, requested resources, browser information and technical logs to deliver and protect the site, troubleshoot errors and prevent abuse. These operational requests are separate from optional Google Analytics.</p>
          <p>The Quick Help feature uses predefined responses in your browser. Its questions and answers are held in the current page session; the feature does not send your conversation to a remote AI service. Reloading the page clears that in-memory conversation.</p>
        </Section>
        <Section id="analytics" title="3. Optional Google Analytics and cookies">
          <p className="border border-white/10 rounded-lg p-3 text-white">{available === null ? "Optional analytics depends on the website configuration and is off until you allow it. Enable JavaScript to check availability and manage your preferences." : available ? "Optional analytics is available on this website. It starts only if you allow it." : "Google Analytics is not active on this version of the website. The following information describes the planned optional analytics feature."}</p>
          <p>If analytics is available and you select Allow analytics, our website loads Google Analytics 4 to understand visits, navigation, engagement, traffic sources, contact-link clicks and accepted contact-form submissions. Google may process technical browser information, approximate country or region, timestamps, referrer information and cookie-based identifiers. An accepted enquiry event records the fact of an accepted send, not the contents of your form or confirmation of email delivery. Contact-link events record only whether the email or WhatsApp link was clicked and the measured page, not the destination URL, contact details, message content or whether a message was sent.</p>
          <p>We configure Google Analytics without advertising personalization, Google Signals or user-provided data collection. Granular location and device data collection and Enhanced Measurement are disabled in the configured property. We limit measured routes and skip potentially sensitive URLs and referrers. Email and selected query-parameter redaction provide an additional safeguard, not a guarantee against every possible disclosure.</p>
          <div className="rounded-xl border border-white/10 bg-white/5 p-5 space-y-3">
            <h3 className="font-semibold text-white">Browser storage</h3>
            <p><strong className="text-white">csdev.analytics-consent.v1:</strong> local storage used to remember your analytics choice, until you change it or clear browser storage.</p>
            <p><strong className="text-white">_ga and _ga_*:</strong> (currently _ga_WGYJKFTBY0; the suffix may change with the configured measurement ID) first-party Google Analytics cookies used to distinguish visits and maintain session information after consent. Cookie expiry and server-side data retention are separate; browser settings can affect cookie lifetime.</p>
          </div>
          <p>Learn more about <External href="https://policies.google.com/technologies/partner-sites">how Google uses information from sites that use its services</External> and the <External href="https://policies.google.com/privacy">Google Privacy Policy</External>.</p>
        </Section>
        <Section id="choices" title="4. Your analytics choices">
          <p>Analytics is optional and off until you allow it. If analytics is available, use the Analytics privacy preferences below the footer of any page to allow, decline or change your choice. Both choices are available without affecting access to our services. Declining disables subsequent measurement by our integration and attempts to remove its standard Analytics cookies. It does not erase previously collected server-side data. You may also clear cookies and local storage in your browser.</p>
          <p>We do not measure visits to this privacy page through our manual analytics integration.</p>
        </Section>
        <Section id="providers" title="5. Service providers and external links">
          <p>We use service providers to operate this website, deliver enquiries and, with your permission, measure visits. Their processing may occur in countries other than yours. Relevant privacy information is available from <External href="https://vercel.com/legal/privacy-notice">Vercel</External>, <External href="https://www.emailjs.com/legal/privacy-policy/">EmailJS</External>, <External href="https://policies.google.com/privacy">Google</External> and <External href="https://www.whatsapp.com/legal/privacy-policy">WhatsApp</External>. We use <External href="https://openseo.so/privacy">OpenSEO</External> for SEO and aggregated reporting, including search performance and indexing information from Google Search Console. Our Google Analytics property is also connected to OpenSEO for authorized reporting. This connection does not activate website analytics or override visitor choices. While optional website analytics is inactive, it generates no new GA4 measurement data from this integration; any existing property reports may still be accessible. When optional analytics is active, we may review its aggregated reports through OpenSEO. Our website does not send personal enquiry messages or contact-form contents to OpenSEO. External websites and services have their own privacy practices.</p>
        </Section>
        <Section id="retention" title="6. Retention and security">
          <p>When optional Google Analytics is active, the configured user and event data retention periods are two months, with reset on new activity disabled. These settings concern applicable user- and event-level data; aggregated reports and other provider records may follow different retention periods. They do not determine how long browser cookies or business email records remain.</p>
          <p>Enquiry correspondence and operational records may be kept as needed for communication, project administration, security and applicable obligations. Retention varies by record and provider. No internet transmission or storage method is completely secure.</p>
        </Section>
        <Section id="rights" title="7. Privacy requests and contact">
          <p>Depending on applicable law, including the Digital Personal Data Protection Act, 2023 and its rules as their relevant provisions come into force, you may have rights to access information about processing, correct or erase personal data, withdraw consent, seek grievance redressal and, where applicable, nominate another individual to exercise your rights in the event of your death or incapacity. For website privacy requests and grievances, the responsible contact is Ravi Kumar, Owner &amp; Grievance and Privacy Contact, CS Dev Studio. To ask about our handling of your information, withdraw an applicable permission or make a privacy request, email <a className={linkClass} href="mailto:offical.csdevstudio@gmail.com">offical.csdevstudio@gmail.com</a>. Please describe your request without sending unnecessary sensitive information. We aim to provide an initial response within 15 working days, subject to any shorter applicable legal deadline. Resolution may require additional time, reasonable verification or compliance with applicable legal obligations. Where available under applicable law, you may escalate an unresolved grievance to the competent authority after using our grievance process.</p>
        </Section>
        <Section id="children" title="8. Children’s privacy">
          <p>This website and its services are intended for people aged 18 or older. We do not knowingly collect personal data from children under 18. If you believe a child has provided information, please contact us so that we can investigate and take appropriate action, including deletion where applicable.</p>
        </Section>
        <Section id="updates" title="9. Changes to this notice">
          <p>CS Dev Studio may update this notice when the website or its data practices change. Please refer to this page for the current version and last updated date. For service boundaries and acceptable use, see our <Link to="/terms" className={linkClass}>Terms of Service &amp; Legal Disclaimer</Link>.</p>
        </Section>
        <Link to="/" className={linkClass}>Return to homepage</Link>
      </div>
    </main>
  );
}
