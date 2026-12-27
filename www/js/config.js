/* Neura settings. This is the only file you need to edit to turn on accounts and Claude analysis.
   1. Create a free project at supabase.com
   2. Run supabase/schema.sql in its SQL editor
   3. Paste the Project URL and the public API key below (Project Settings -> API Keys:
      the "publishable" key, or the legacy "anon public" key). Never paste the secret / service_role key here,
      and never put your Anthropic API key in this file: it belongs in the Supabase function's secrets.
   4. Turn on the sign-in methods (LAUNCH.md, Part 3), deploy the Claude function, then set CLAUDE_ANALYSIS to true. */
window.NEURA_CONFIG = {
  SUPABASE_URL: '',
  SUPABASE_ANON_KEY: '',
  CLAUDE_ANALYSIS: false, // true once supabase/functions/neura-mind is deployed with your Anthropic API key
  ACCOUNTS: true,         // everyone signs in, and their data syncs to their own account. false = device only, no sign-in
  SIGN_IN_WITH: ['apple', 'google', 'email'], // remove any you have not set up in Supabase
  APP_SCHEME: 'app.neura.mind', // where Apple and Google send people back to in the iPhone/Android app (matches the app id)
  OWNER_NAME: '',      // your name or company, shown in the privacy policy and terms
  SUPPORT_EMAIL: '',   // where users can reach you; also shown in the app
  PRIVACY_URL: 'privacy.html',
  TERMS_URL: 'terms.html'
};
