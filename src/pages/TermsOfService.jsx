import { Link } from 'react-router-dom';

const linkClass = 'text-cyan-300 underline underline-offset-4 break-words hover:text-white';
function Section({ id, title, children }) {
  return <section aria-labelledby={id} className="mb-10 space-y-3"><h2 id={id} className="text-2xl font-bold text-white">{title}</h2>{children}</section>;
}

export default function TermsOfService() {
  return (
    <main className="relative z-10 w-full px-6 md:px-12 lg:px-20 xl:px-32 py-12 md:py-16 min-h-[85vh]">
      <div className="max-w-3xl mx-auto text-gray-300 leading-relaxed">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm">
          <ol className="flex flex-wrap items-center gap-2"><li><Link to="/" className={linkClass}>Home</Link></li><li aria-hidden="true">/</li><li aria-current="page">Terms of Service</li></ol>
        </nav>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-5">Terms of Service &amp; Legal Disclaimer</h1>
        <p className="mb-4 text-sm text-gray-400">Effective date and last updated: 9 December 2026</p>
        <p className="mb-10">CS Dev Studio operates from India. These terms explain the permitted use of www.csdevstudio.com and the general boundaries of our software, web, IoT and technical development services. Separate written project agreements govern individual engagements, subject to applicable law.</p>
        <Section id="eligibility" title="1. Website use and eligibility">
          <p>This website is intended for adults aged 18 or older. Use it lawfully. Do not disrupt its operation, submit misleading or unlawful requests, impersonate others or attempt unauthorized access to systems or data.</p>
        </Section>
        <Section id="engagement" title="2. Project enquiries and agreements">
          <p>An enquiry, quote discussion, portfolio example or website description is not a binding agreement to deliver a project. Scope, deliverables, fees, payment terms, milestones, acceptance, maintenance and cancellation arrangements must be agreed separately in writing.</p>
        </Section>
        <Section id="authorization" title="3. Authorized reverse engineering and security work">
          <p>We consider reverse engineering, interoperability, diagnostics, firmware analysis and security-related work only where the requester has the necessary rights and authorization and the specific activity is permitted by applicable law. Ownership of a device or a copy of software alone does not establish permission for every activity.</p>
          <p>Clients must provide evidence of relevant rights or written authorization when requested. Any security testing must have an agreed scope and appropriate permission from the affected system owner. We do not accept requests for unauthorized access, theft of credentials or data, piracy, unlawful circumvention of protections, or infringement of third-party intellectual property. We may refuse or stop work when authorization or legality is unclear.</p>
        </Section>
        <Section id="confidentiality" title="4. Intellectual property and confidentiality">
          <p>Do not send confidential source code, APKs, firmware, schematics, credentials or trade secrets via the enquiry form, email or WhatsApp before an appropriate NDA or written confidentiality arrangement and secure transfer method are agreed. You must have the right to share any materials supplied for a project.</p>
          <p>Ownership and licensing of client materials, pre-existing tools, new deliverables and third-party or open-source components are governed by applicable law, their licenses and the written project agreement. An enquiry does not transfer intellectual property rights.</p>
          <p>Rights in the website’s original text, design, code, branding and logos belong to CS Dev Studio or its respective licensors. Except as permitted by applicable law or an applicable license, you may not copy, scrape, republish or commercially reuse protected materials without prior written permission. Ordinary browsing and authorized search-engine indexing are permitted, subject to our published crawler directives.</p>
        </Section>
        <Section id="safety" title="5. IoT, hardware and deployment safety">
          <p>Prototypes and development examples are not a certification of safety, reliability or fitness for a particular use. Before deployment, appropriate validation, installation, electrical safety, security and regulatory requirements must be addressed. Safety-critical uses require a separately agreed scope and suitable professional validation.</p>
        </Section>
        <Section id="disclaimer" title="6. Website information and third-party services">
          <p>Website content and demonstrations are general information, not a guarantee of results or continuous availability. Third-party tools and services may have their own terms and restrictions. The website is provided on an “as is” and “as available” basis. To the maximum extent permitted by applicable law, CS Dev Studio is not liable for indirect, incidental or consequential losses arising from use of the website or reliance on its general content. This limitation concerns website use and does not replace a separately signed project agreement. Nothing in these terms excludes liability or rights that cannot lawfully be excluded, including applicable consumer protections.</p>
        </Section>
        <Section id="law" title="7. Applicable law and contact">
          <p>These website terms are governed by applicable Indian law, without limiting mandatory rights or protections that apply to you. To the extent permitted by applicable law, disputes arising from these website terms are subject to the exclusive jurisdiction of the competent courts at Fatehabad, Haryana, India, where those courts otherwise have jurisdiction. This does not restrict any mandatory consumer rights, statutory remedies or access to a forum required by law. Questions or concerns may be sent to <a className={linkClass} href="mailto:offical.csdevstudio@gmail.com">offical.csdevstudio@gmail.com</a>. See our <Link to="/privacy" className={linkClass}>Privacy Policy</Link> for website data practices and privacy grievances.</p>
          <p>We may revise these terms and will update the date shown above. Changes do not automatically modify an existing signed project agreement.</p>
        </Section>
        <Link to="/" className={linkClass}>Return to homepage</Link>
      </div>
    </main>
  );
}
