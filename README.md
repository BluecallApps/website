# BlueCall production website


The website introduces BlueCall as a way to use up to four SIMs across two compatible dual-SIM phones: two native lines on the main phone and two lines in a nearby Android Host through BlueCall. Main-phone lines remain in their normal phone apps. The Windows companion preview also lets you make and receive Host calls on your personal PC while the nearby Android phone stays in your pocket after setup; keep the companion open and PC awake. Pocket use assumes completed Host setup; line availability depends on hardware, enabled SIM configurations and carrier support.

Arabic/Urdu prose isolates Latin names, platform labels and international phone numbers so they retain their order within RTL paragraphs. The hero diagram inherits the page direction.

Developer: Ahmed Barbary, independent freelance developer. The Home page includes a short About section and all policies/footer credits use his name. Terms (`terms.html`) and cancellation/refunds (`refunds.html`) are available in all four languages. Device registration/dues are covered by one concise Terms clause. Terms also reserve lawful discretion to refuse, suspend or end access, including fraud, protection/licensing or subscription circumvention, misuse and binding competent-authority requests. Refund exclusions cross-link to these grounds and preserve mandatory notices, refunds and remedies; they do not create automatic enforcement.

Home pricing uses USD 2 monthly / USD 20 annually as reference amounts, with EGP for Egypt and country-based local estimates. `api.country.is` detects approximate country without GPS; manual country/currency choices override it. `open.er-api.com/v6/latest/USD` supplies dated rates (maximum age 48 hours), with ExchangeRate-API attribution. Blocked services retain explicit USD references and an unavailable-estimate message. Only manual preferences are persisted. This is display pricing, not checkout or an entitlement/backend change.

The free trial lasts seven days, followed by a seven-calendar-day full refund window from actual paid activation; normally fourteen days combined if activation follows the trial immediately. Mandatory consumer rights remain. No automatic billing is introduced. Footer business contact: Zahraa El Maadi, Egypt; +201555959555.

For content-only authoring in the development workspace, run `node quality/website-suspension-2026-12-15/render-pages.mjs [site-folder]`. This regenerates five English fallbacks and metadata with that folder's own release configuration and never writes packages/catalog/checksums. Keep policy pages, four dictionaries, app/render/diagram/pricing modules and both CSS files together when uploading; the release ZIP helper includes them.

Static HTML, CSS and JavaScript. No dependencies, install step or production build.

## Publish on GitHub Pages

Publish the **contents of this folder** at the root of your Pages publishing branch (for example, `gh-pages`). In repository Settings → Pages, choose “Deploy from a branch”, that branch and `/ (root)`. GitHub's branch-source UI does not offer an arbitrary `/website` subfolder. Keep `.nojekyll` and `CNAME` in the publishing root. No custom Actions workflow is supplied and no build has been dispatched.

Set the Pages custom domain to `bluecall.store`, configure the domain's DNS using GitHub's current Pages documentation, and enable HTTPS after domain verification. The supplied CNAME does not itself configure DNS or publish the site. Deployment and DNS were not changed in this task.

## Update releases

On this Windows computer, double-click `1-Update-Website.cmd` to synchronize and verify releases, then create a verified upload ZIP containing only the two current APKs and five required release files in `Ready-to-Upload/`. `2-Check-Website.cmd` checks without writing or creating an archive. The launchers work inside the site or directly above the extracted `BlueCall-website-GitHub-Pages` folder; the user's location is `D:\Bluecall\website\`. They resolve Node and use the existing development toolchain on this computer. Extract the ZIP and upload its contents at their existing repository paths; this does not publish automatically. A complete initial site upload is still required. Both current APKs are included in every update ZIP so repeated runs do not lose an upload that is still pending.

For Android releases, copy the new signed production APKs into `downloads/`, then run `node website/tools/sync-releases.mjs` from the workspace root (or `node tools/sync-releases.mjs` from this folder). This reads the actual APK package/versionCode/versionName, picks the highest build per app, verifies the mandatory production signer, and updates config, manifest, checksums and English Home/Setup fallback together. Filenames and modification dates do not determine versions. Old APKs are preserved. Different bytes with the same build or a downgrade stop the update. See [the Arabic step-by-step guide](UPDATE_GUIDE_AR.md).

iOS App Store and Windows installer URLs remain deliberately `null`; edit those entries in `assets/js/config.js` when verified public URLs are ready. Current Android downloads:

| App | Version/build | Receipt |
| --- | --- | --- |
| Android Host | 2.0.73 / 150 | `store-release/quality/direct-updater-2026-12-11/delivery/android-verification.json` |
| Android Client | 2.0.73 / 160 | Same verified delivery receipt |

Both binaries were compared byte-for-byte by SHA-256 to the receipts. The shared production certificate is pinned in the config; a file checksum is not an independent security audit. Keep `downloads/SHA256SUMS.txt` current when replacing files. Never publish keys, signing passwords, private mappings or activation credentials.

`releases.json` is the public, machine-readable release manifest, ready to be served at `https://bluecall.store/releases.json` after deployment. Schema version 1 contains `website`, `support_email` and `releases`, keyed by `ios`, `host`, `android` and `windows`. Each entry includes platform, role, channel, version, build, download status, absolute download URL, byte size, file SHA-256 and Android signer certificate SHA-256. `null` means unavailable or not applicable. The listed iOS/Windows versions identify the prepared releases; the iOS download URL remains unpublished. Windows0.3.18 is configured as a complete portable ZIP. `ready` means the download is configured in this prepared site, not proof that the domain is already live.

The sync command needs Node.js and Android SDK build-tools (`aapt2`, `apksigner.jar`) plus Java. It auto-discovers this workspace's toolchain, `ANDROID_SDK_ROOT`/`ANDROID_HOME` and `JAVA_HOME`; use `--aapt2`, `--java`, `--apksigner` with explicit paths on a different computer. Add `--check` to verify synchronization without writing. A PowerShell wrapper is available as `Update-Releases.ps1` where scripts are already allowed; the Node command also works when PowerShell execution policy blocks scripts, without changing that policy.

The site requests `releases.json` without browser caching on each page load and uses validated Android and Windows entries for displayed versions/links/hashes. Invalid/offline catalogs retain bundled config. Upload the updated manifest, config, HTML, app.js and APKs to your existing GitHub Pages publishing location after every sync. A static website cannot discover a file merely uploaded into its downloads directory. This does not build apps or dispatch CI. The production Android updater reads the same catalog; no app source is changed by this command.

The English HTML is a readable fallback for disabled/failed JavaScript. The sync command refreshes Home and Setup when releases change. For separate content-authoring work, `node quality/website-2026-12-11/generate.mjs` remains available; it now validates configured downloads and never copies historical APKs back into the website. These are optional local authoring tools, not a deployment build step.

## Content and languages

`assets/js/locales/{en,ar,ur,tr}.json` contains the complete navigation, home, ten-step setup guide and privacy policy. Keys and HTML structure match across all four locales. `{{HOST_APK_URL}}` is replaced by the renderer from the central config. English is default; `?lang=ar`, `?lang=ur` and `?lang=tr` are shareable. A stored choice is reused when no query is supplied. Arabic and Urdu mirror the layout and use self-hosted Noto Sans Arabic (license in `assets/fonts/OFL.txt`). System/LTR fonts require no downloads.

The full production Host setup guide is retained with Play Protect instructions and platform-specific pairing additions. Google recommends keeping Play Protect enabled; the optional pause includes immediate re-enabling and never advises bypassing a harmful-app detection. Instructions were checked against Google's official support page on December 11, 2026.

Privacy copy reflects the audited iOS store client and distinguishes online Host activation (Firebase Authentication/Firestore), device/SIM-derived identifiers, optional local Android/Windows recordings and voluntary support emails. It corrects the older public policy's blanket statements. Actual server retention and support handling remain the publisher's responsibility; the app's currently configured external policy URL was not changed. No claim that a website edit changes App Store disclosures or app configuration.

The device visuals are labeled interface illustrations made with HTML/CSS and the real production logo. They contain no real phone numbers, contact names, QR credentials or diagnostic data. Exact dominant logo colors: cyan `#00E5FF`, orange `#FF9F0A`, ink `#090C10`, slate `#374250`.

The hero shows one Android Host connected through thin cyan lines to separate iOS, Android and Windows devices. The note explains that one client controls call audio at a time. Transport buttons illustrate Bluetooth/Wi-Fi without implying a live connection.

The home page explicitly covers sending and receiving regular SMS through the Host SIM, plus remote Host hotspot on/off and direct joining from iOS/Android. The setup guide explains Host opt-in, ready helper, Android 11–16 Host support, idle-only changes, separate Wi-Fi-pause approval, system join confirmation and manual fallback. Windows hotspot joining uses Windows Wi-Fi settings. Local-link connection does not establish internet availability.

## Local review

Serve this folder over HTTP; browsers restrict ES modules/fetch on `file://`. From the development workspace: `node quality/website-2026-12-11/serve.cjs`, then open `http://127.0.0.1:4173`. The server binds to loopback and serves only `website/`.

Validation scripts and screenshots are outside this deployable folder in `quality/website-2026-12-11/`. Review that folder's validation report for actual results and browser/device limitations.

Windows releases: put the complete `BlueCall-Windows-v<version>-x64-native.zip` in downloads and run the same Update/Check launchers. Sync verifies the embedded windows-release.json identity, rejects downgrades or changed same-version bytes, and publishes its size/SHA256/URL in releases.json. The upload ZIP includes Windows plus both current APKs, runtime catalog reader and locale files. App Settings checks that same catalog; publishing the generated website files is still required.



Terms (`terms.html`) and cancellation/refunds (`refunds.html`) are available in all four languages. Mobile-device taxes/registration are distinct from the BlueCall software subscription. The publisher must validate its full legal identity, required business disclosures and the policy with Egyptian counsel; these pages do not establish regulatory approval or legal immunity.

Home pricing uses USD 2 monthly / USD 20 annually as reference amounts, with EGP for Egypt and country-based local estimates. `api.country.is` detects approximate country without GPS; manual country/currency choices override it. `open.er-api.com/v6/latest/USD` supplies dated rates (maximum age 48 hours), with ExchangeRate-API attribution. Blocked services retain explicit USD references and an unavailable-estimate message. Only manual preferences are persisted. This is display pricing, not checkout or an entitlement/backend change.

The free trial lasts seven days, followed by a seven-calendar-day full refund window from actual paid activation; normally fourteen days combined if activation follows the trial immediately. Mandatory consumer rights remain. No automatic billing is introduced. Footer business contact: Zahraa El Maadi, Egypt; 01555959555.

For content-only authoring in the development workspace, run `node quality/website-legal-pricing-2026-12-15/render-pages.mjs [site-folder]`. This regenerates five English fallbacks with that folder's own release configuration and never writes packages/catalog/checksums. Keep policy pages, four dictionaries, app/render/pricing modules and both CSS files together when uploading; the release ZIP helper now includes them.
