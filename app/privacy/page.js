import Link from "next/link";
import AppShell from "@/components/AppShell";
import Footer from "@/components/Footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aapkokyalagtahai.com";
const CONTACT_EMAIL = "hello@aapkokyalagtahai.com";
const LAST_UPDATED = "13 December 2026";

export const metadata = {
  title: "Privacy Policy",
  description: "How Aapko Kya Lagta Hai handles your information.",
  alternates: { canonical: `${siteUrl}/privacy` },
};

function H2({ children }) {
  return <h2 className="text-base font-bold text-ink-primary mt-8 mb-2">{children}</h2>;
}

export default function PrivacyPage() {
  return (
    <AppShell>
      <main className="pb-10">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 pt-2">
          <h1 className="text-2xl font-extrabold text-ink-primary">Privacy Policy</h1>
          <p className="text-xs text-ink-muted mt-1">Last updated: {LAST_UPDATED}</p>

          <div className="mt-6 text-sm leading-relaxed text-ink-secondary">
            <p>
              Aapko Kya Lagta Hai (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;the site&rdquo;)
              is built around one idea: you shouldn&rsquo;t have to hand over any personal
              information to vote on whether an oversized fit is main-character energy. This
              page explains, plainly, what we actually collect and why.
            </p>

            <H2>There are no accounts</H2>
            <p>
              You never sign up, log in, or give us a name or email address just to use the
              site. There&rsquo;s no password, no profile, nothing to reset.
            </p>

            <H2>What we collect</H2>
            <ul className="list-disc pl-5 space-y-2 my-2">
              <li>
                <strong className="text-ink-primary">A session cookie.</strong> We set our own cookie (<code>apk_sid</code>) with a
                random ID. It remembers your votes so they aren&rsquo;t counted twice and
                helps us count visitors. It lasts up to a year.
              </li>
              <li>
                <strong className="text-ink-primary">Approximate location.</strong> We work out your city, region and country from
                your IP address and save them with that random ID, so we can see where our
                audience is. We don&rsquo;t save the IP address with your votes or visits,
                and we don&rsquo;t ask for your device&rsquo;s precise location. IP
                Geolocation by <a href="https://db-ip.com" target="_blank" rel="noreferrer" className="text-ink-primary underline underline-offset-2">DB-IP</a>.
              </li>
              <li>
                <strong className="text-ink-primary">Votes, comments and submissions.</strong> Your votes, any comment and display
                name you post, and any debate you submit. Comments and approved debates are
                public.
              </li>
              <li>
                <strong className="text-ink-primary">Server logs.</strong> Our server may record your IP address, browser type and
                the time of requests, for security and troubleshooting.
              </li>
              <li>
                <strong className="text-ink-primary">Emails you send us.</strong> Whatever you include in them.
              </li>
            </ul>

            <H2>Analytics</H2>
            <p>
              We use Google Analytics to see how many people visit, which pages they read and
              how they found us. It sets its own cookies and receives information about your
              device, approximate location and activity on this site. You can block it with{" "}
              <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noreferrer" className="text-ink-primary underline underline-offset-2">Google&rsquo;s opt-out add-on</a>.
            </p>

            <H2>Advertising</H2>
            <p>
              We may show ads on the site and advertise the site elsewhere, using Google and
              Meta services. Some of these may not be switched on yet. When they are, those
              companies may use cookies, pixels, device identifiers, your IP address and
              information about how you use this and other sites.
            </p>
            <ul className="list-disc pl-5 space-y-2 my-2">
              <li>
                <strong className="text-ink-primary">Google (AdSense and Google Ads).</strong> Third-party vendors, including Google,
                use cookies to serve ads based on your previous visits to this website or
                other websites. Google&rsquo;s advertising cookies let it and its partners
                serve ads based on your visits to this and other sites. You can turn off
                personalised ads in <a href="https://adssettings.google.com" target="_blank" rel="noreferrer" className="text-ink-primary underline underline-offset-2">Google Ads Settings</a>,
                or opt out of many other vendors at <a href="https://www.aboutads.info" target="_blank" rel="noreferrer" className="text-ink-primary underline underline-offset-2">aboutads.info</a>.
                See <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noreferrer" className="text-ink-primary underline underline-offset-2">how Google uses information from sites that use its services</a>.
              </li>
              <li>
                <strong className="text-ink-primary">Meta (Facebook and Instagram).</strong> Meta tools such as the Meta Pixel may
                record visits and actions on this site, to measure our ads and show them to
                relevant people. You can manage this in your{" "}
                <a href="https://accountscenter.facebook.com/ad_preferences" target="_blank" rel="noreferrer" className="text-ink-primary underline underline-offset-2">Meta ad preferences</a>,
                and read <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noreferrer" className="text-ink-primary underline underline-offset-2">Meta&rsquo;s Privacy Policy</a>.
              </li>
            </ul>

            <H2>Affiliate links</H2>
            <p>
              Some cards link to products on Amazon or other sellers. As an Amazon Associate,
              we earn from qualifying purchases, at no extra cost to you. When you follow such
              a link, the seller may set its own cookies to credit the purchase to us, and its
              own privacy policy applies.
            </p>

            <H2>Who else handles data</H2>
            <p>
              The site and its database run on a server we rent from Hostinger. Debate photos
              come from Unsplash, Pexels and, for product cards, Amazon; some images load
              straight from their servers. We share information when the law requires it. We
              don&rsquo;t sell your personal information for money, and we don&rsquo;t collect
              payment details.
            </p>

            <H2>Your choices</H2>
            <p>
              You can block or delete cookies in your browser. The site still works, though
              your earlier votes may not be remembered. To ask us to access, correct or delete
              information, or to remove a comment, email us. Because we don&rsquo;t have your
              name, we may ask for details that help us find it.
            </p>

            <H2>Children</H2>
            <p>
              The site isn&rsquo;t directed at children under 13, and we don&rsquo;t knowingly
              collect information from anyone under 13. If you believe a child has shared
              information with us (e.g. in a comment), email us and we&rsquo;ll remove it.
            </p>

            <H2>Changes to this policy</H2>
            <p>
              We may update this page as the site changes. If we make a material change,
              we&rsquo;ll update the date at the top. Checking back occasionally is on you.
            </p>

            <H2>Contact</H2>
            <p>
              Questions about this policy?{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="text-ink-primary underline underline-offset-2"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </div>
        <Footer />
      </main>
    </AppShell>
  );
}
