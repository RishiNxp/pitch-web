# Pitch for the web

[Open the editor](https://pitch-app.pages.dev/#editor) · [Get Pitch for Windows and Mac](https://pitch-app.pages.dev/#downloads)

Design a drivetrain in your browser. Add pulleys and gears, adjust belt tooth counts, attach tensioners and check shaft speeds. Start a **Guided build** to practice in a separate workspace. Use **Tips** in the editor for searchable instructions or to replay the tutorial.

## Layouts and downloads

This is a static app. Layouts stay in the current browser profile on the current origin. **Save file** exports JSON. Choose **Open saved layout** to move it to another browser, website address or desktop app. Back up the layout before clearing browser data. No account is needed for editing.

- [Windows x64](https://github.com/RishiNxp/pitch-desktop/releases/latest/download/Pitch-Windows-x64-Setup.exe) uses an installed app with signed updates. Windows may warn about the unknown publisher.
- [Apple Silicon](https://github.com/RishiNxp/pitch-mac/releases/download/preview-1.3.1/Pitch-macOS-arm64.zip) and [Intel](https://github.com/RishiNxp/pitch-mac/releases/download/preview-1.3.1/Pitch-macOS-x64.zip) are ad hoc signed previews without Apple notarization. Use the web editor if macOS blocks launch.

## Development

Use Node 24 and npm. The app uses relative assets so the same build can be served from the root of a domain or a GitHub Pages project path.

~~~sh
npm ci
npm test
npm run build
npx playwright install --only-shell chromium firefox webkit
npm run test:browser
npm run check:downloads
npm run dev
~~~

The browser tests run against a local production preview by default. To verify a deployment in fresh browser profiles, set PITCH_URL to its HTTPS address with a trailing slash. Use the editor on a computer with a pointer and keyboard for precise dragging, context menus and shortcuts.

## Deploy

Cloudflare Pages automatically publishes [pitch-app.pages.dev](https://pitch-app.pages.dev/) on every push or merge to **RishiNxp/pitch-web** on **main**. Changes to other repositories or branches do not publish this site. Preview builds are disabled.

The **pitch-app** project builds from the repository root with Node 24. Cloudflare runs `npm test && npm run build && npm run check:downloads` and publishes **dist** only on success. The app requires no runtime credentials. Security headers live in `public/_headers`. Check the deployment status and commit in **Workers & Pages → pitch-app → Deployments**.

GitHub Actions independently runs the browser suite and checks the release assets before publishing the [GitHub Pages fallback](https://rishinxp.github.io/pitch-web/). The [previous Cloudflare site](https://pitch-drivetrain.pages.dev/) also receives updates so existing users can recover their browser autosaves. Verify all three addresses after changes. For rollback, revert the website commit on main and verify all deployments. To move an existing layout, open it on its original site and export it with **Save file** first.

## Updating downloads

After publishing and checking the desktop packages, update the versions and byte sizes in src/downloads.ts. Update preview or trust language, links in this README and expected paths in tests/launch.spec.ts as appropriate. The download check compares the Windows updater manifest with the site and checks all three HTTPS responses. Always verify release signatures and checksums independently when shipping a binary.
