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
    <p><em>Last updated: {{ new Date().getFullYear() }}</em></p>

    <p>
      This Privacy Policy explains how {{ cfg.siteName }} (“we”, “us”) handles information when you
      visit our website. We aim to collect as little as possible.
    </p>

    <h2>Information we collect</h2>
    <p>
      We do not require accounts and do not ask for personal information to read the site. Our hosting
      and analytics providers may collect standard technical data such as your IP address, browser
      type, and pages visited, in order to operate and secure the service.
    </p>

    <h2>Cookies &amp; advertising</h2>
    <p>
      We display advertising, including through Google AdSense. Third-party vendors, including Google,
      use cookies to serve ads based on your prior visits to this and other websites. Google’s use of
      advertising cookies enables it and its partners to serve ads to you based on your visit to our
      site and/or other sites on the Internet.
    </p>
    <p>
      You may opt out of personalized advertising by visiting
      <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener">Google Ads Settings</a>,
      or opt out of some third-party vendors’ use of cookies at
      <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener">aboutads.info/choices</a>.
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
