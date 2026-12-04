<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'Privacy Policy',
  description: `Privacy policy for ${cfg.siteName}, including cookies and advertising.`,
})
</script>

<template>
  <article class="prose">
    <h1>Privacy Policy</h1>
    <p><em>Last updated: December 4, 2026</em></p>

    <p>
      This Privacy Policy explains how {{ cfg.siteName }} (“we”, “us”) handles information when you
      visit our website. We aim to collect as little as possible.
    </p>

    <h2>Information we collect</h2>
    <p>
      We do not require accounts and do not ask for personal information to read the site. Our hosting
      provider may collect standard technical data such as your IP address, browser type, and pages
      visited, in order to operate and secure the service.
    </p>

    <h2>Your consent choices</h2>
    <p>
      When you first visit, a consent banner lets you accept or reject non-essential cookies. Analytics
      and advertising services described below load <strong>only if you accept</strong>. If you reject,
      we set a single cookie that records your choice and nothing else loads. You can change your mind
      by clearing this site’s cookies in your browser, which will show the banner again.
    </p>

    <h2>Analytics</h2>
    <p>
      If you consent, we use <a href="https://posthog.com" target="_blank" rel="noopener">PostHog</a>
      to understand how the site is used (pages viewed, approximate region, browser type). We use this
      data in aggregate to improve the site. We do not sell personal information.
    </p>

    <h2>Cookies &amp; advertising</h2>
    <p>
      If you consent, we display advertising, including through Google AdSense. Third-party vendors,
      including Google, use cookies to serve ads based on your prior visits to this and other websites.
      Google’s use of advertising cookies enables it and its partners to serve ads to you based on your
      visit to our site and/or other sites on the Internet.
    </p>
    <p>
      You may opt out of personalized advertising by visiting
      <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>,
      or opt out of some third-party vendors’ use of cookies at
      <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info/choices</a>.
    </p>

    <h2>AI-assisted content</h2>
    <p>
      Headlines in our AI research section are written with the help of AI from publicly available
      papers, preprints and announcements. That process does not use any information about you or
      your visit, and nothing you do on this site is sent to an AI system.
    </p>

    <h2>Children</h2>
    <p>This site is intended for a general adult audience and is not directed at children under 13.</p>

    <h2>Your rights</h2>
    <p>
      Depending on where you live (for example, under GDPR or CCPA), you may have rights to access or
      delete data about you. Contact <a href="mailto:privacy@ibdwire.com">privacy@ibdwire.com</a> for
      any privacy request.
    </p>

    <h2>Changes</h2>
    <p>We may update this policy from time to time. Continued use of the site means you accept the current version.</p>
  </article>
</template>
