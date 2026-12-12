# Caloriest AI

A responsive nutrition tracker with localized onboarding, a calorie and macro dashboard, meal history, a budget-aware weekly meal plan, BMI and step tools, and optional Gemini food-image analysis.

## Run locally

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`. Add `GEMINI_API_KEY` to enable AI image analysis and set `ADMIN_TOKEN` to a strong, private value before exposing the admin view.
4. Run `npm run dev` and open the Vite URL shown in the terminal.

The API reads `.env` when it starts. Restart the API process after changing environment values. Keep `.env` private and never commit API keys or admin tokens.

Local development persists accounts in `server/data.json`. On Netlify and Vercel, the API runs as serverless functions, so the app requires Supabase for durable user profiles, meal history, and login sessions. Create a Supabase project, run [`supabase/schema.sql`](./supabase/schema.sql) in its SQL Editor, and add `SUPABASE_URL` plus the Supabase `service_role` key as server-side environment variables in the hosting dashboard. Never use a `VITE_` prefix for the service-role key and never expose it to the browser. If the app is deployed on both providers, configure both deployments to use the same Supabase project.

The Netlify and Vercel API routes are included in this repository. Netlify uses `netlify.toml`; Vercel uses `api/[...path].js` and `vercel.json`. After setting environment variables, trigger a new deploy. Production login intentionally returns an error until the Supabase schema and both required variables are configured.

Passwords are stored as salted scrypt hashes. Supabase service-role access is restricted to the server functions; row-level security is enabled and no public table policies are created. Existing accounts in a local `server/data.json` file are not copied automatically to Supabase.

The API key is only read by the server and is never sent to the browser. Without a Gemini key, users can still add foods manually. Gemini estimates are informational and should not replace professional medical or nutrition advice.

The default Gemini model is `gemini-4-hydrogen` for fast multimodal photo analysis. Use `gemini-4-carbon` for maximum reasoning quality, or set `GEMINI_MODEL` in Render or another hosting provider to use another supported Gemini model. The manual food form can use the name and exact gram weight to request a text-based nutrition estimate.

## Admin

Open `/admin` and enter the `ADMIN_TOKEN` configured on the server. The user/activity list is only available when that secret has been set.

For a single-process production deployment such as Render, use `npm install && npm run build` as the build command and `npm start` as the start command. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the host's server-side environment and run `supabase/schema.sql` once in Supabase. Add `GEMINI_API_KEY` there to enable image analysis; without it, scanning returns a configuration error. Camera capture requires HTTPS and browser camera permission. Photo-based nutrition is an estimate, not an exact measurement: weigh the portion and check package labels or a recipe for better accuracy.

## SEO

Set `PUBLIC_SITE_URL` to the exact public HTTPS origin, for example `https://example.com`. The server provides `/robots.txt` and `/sitemap.xml`; submit `https://example.com/sitemap.xml` in Google Search Console.

Google Search Console HTML verification is configured with the `google-site-verification` meta tag in `index.html`. Deploy the site before requesting verification.

## APK

Set `APK_RELEASE_URL` in the server environment to configure the APK download action. If unset, the button explains that a release link has not been configured.

### Build the Android APK with GitHub Actions

The Android app is a Capacitor wrapper around the same web UI. Its native project lives in `android/` and its configuration in `capacitor.config.ts`.

1. Deploy the website and API as described above and copy the public site URL (for example `https://your-app.vercel.app`).
2. In GitHub, open Settings > Secrets and variables > Actions > Variables and create the repository variable `VITE_API_BASE_URL` with that URL. It is compiled into the APK so the phone can reach your API. The API must be served over HTTPS.
3. Merge this change into `main`, open the Actions tab, choose "Build Android APK", and click "Run workflow".
4. When the run finishes, download the `caloriest-ai-debug-apk` artifact and install `app-debug.apk` on an Android device (allow installs from unknown sources).

The workflow produces a debug-signed APK, which installs directly but is not accepted by the Play Store. A Play Store build needs a release keystore configured as a signing config in `android/app/build.gradle`.

To build locally you need JDK 21 and the Android SDK: `npm run build && npx cap sync android && cd android && ./gradlew assembleDebug`.
