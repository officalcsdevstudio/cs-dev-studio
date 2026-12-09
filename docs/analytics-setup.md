# GA4 rollout — inactive until configured

This draft is disabled without a valid VITE_GA4_MEASUREMENT_ID and on all hosts other than https://www.csdevstudio.com. No new dependency is installed. Analytics is opt-in via the preferences below the footer. The tag is not loaded before acceptance. Decline remains available; it disables subsequent tracking and attempts to expire the standard first-party _ga and stream-specific _ga_<ID> cookies at root path for host/domain scopes. This does not erase historical server data or unrelated cookies. No advertising consent is granted.

## Property setup (owner action)
1. In Google Analytics, create a GA4 property named CS Dev Studio, with India time zone and INR if appropriate for the business. Create a Web stream for https://www.csdevstudio.com.
2. Turn off Enhanced Measurement for this manual tracking design (including history-change page views and form interactions). Disable Google signals and review data sharing, retention, privacy notices and applicable consent requirements before release.
3. Copy the stream Measurement ID beginning G-. Set VITE_GA4_MEASUREMENT_ID in Vercel Production only after review. This ID is public, not an API secret. Do not add a fake ID.
4. Connect the property through OpenSEO integrations. After production deployment, verify with Tag Assistant, browser network and GA4 Realtime/DebugView: no requests before consent, one page_view per route, no query/hash/form contents in custom events, no events after decline, and no preview traffic.
5. Mark generate_lead as a key event after verifying an accepted test enquiry. This event means EmailJS accepted the send, not confirmed inbox delivery. Do not send a real customer message just to test it.

## Scope
Manual page_view for six public routes and generate_lead after successful EmailJS submission. No form data is passed to the analytics module. Referrers are reduced to origin or known internal path; campaign query parameters are intentionally omitted from custom events, which limits attribution. Review provider-side automatic collection in the configured stream before launch. Do not claim legal compliance from this draft alone.

## Test gates
Run npm run test:analytics, npm run build, npm run test:seo and browser smoke tests. The inactive build is not evidence of enabled tracking performance or consent behavior in real Google Analytics. Run separate enabled-state browser tests and repeat independent PageSpeed after activation. Do not deploy until the property and privacy settings are reviewed.

References: https://developers.google.com/tag-platform/security/guides/consent ; https://developers.google.com/analytics/devguides/collection/ga4/views ; https://support.google.com/analytics/answer/9304153

## Release review
Google's basic consent mode, manual page views and ga-disable controls were reviewed against https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic and https://developers.google.com/tag-platform/security/guides/privacy. Enhanced Measurement was verified disabled via the connected property on Dec 9 IST. Google signals and other provider-side privacy settings still require owner review; code disables signals and ad personalization for the tag. Real Google network behavior and cookie deletion must be verified in a consented, isolated browser session after release. The footer notice covers analytics only, not a comprehensive business privacy policy.

## Real-tag privacy regression (Dec 9 IST)
A downloaded real Google tag was run in a synthetic browser with every collection request intercepted and discarded. The original draft attempted a page_view with an artificial email query parameter in the raw page URL despite manual sanitization. No collection request was forwarded to Google. The implementation now defers initialization on all query strings, unknown routes, unrecognized fragments, and potentially sensitive referrers. Safe same-site navigation can resume measurement. This deliberately sacrifices query/campaign attribution and some visits. It is not a guarantee against all provider-side automatic collection; inspect actual network payloads before release and review provider data redaction. Do not deploy if a synthetic privacy marker appears in a collection request.

## Owner settings and policy review — Dec 9 IST
Screenshots supplied by owner show Signals and user-provided data off, granular location/device off, ads personalization allowed in 0/307 regions, both retention fields 2 months and reset off, email redaction active and 15 saved URL keys. Preview verified synthetic name/email/phone/token redaction. Enhanced Measurement remains off. A draft website privacy policy is now available at /privacy with links from all footers and consent notice. The route itself remains excluded from measurement. Before release, owner should review the business privacy notice, confirm email/hosting retention, applicable identity/contact and rights disclosures, provider arrangements and applicable legal requirements, and only then personally complete Google's acknowledgement. Do not infer legal compliance. Prior tests are not a substitute for live Google tag verification.

## Two-stage release gate
VITE_GA4_ENABLED must be exactly the string true at build time, in addition to a valid Measurement ID and the production HTTPS hostname. Missing, false or any other value keeps analytics off even for a previously accepted preference. Stage 1 publishes the privacy notice and point-of-collection notice with analytics disabled. Stage 2 requires the owner's confirmation of actual business data practices and acknowledgement, then an explicit flag change and a new build. The policy indicates whether analytics is available on the current build. Do not enable tracking merely to complete the Google setup wizard.
