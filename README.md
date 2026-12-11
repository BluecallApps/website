# BlueCall production website

Static HTML, CSS and JavaScript. No dependencies, install step or production build.

## Publish on GitHub Pages

Publish the **contents of this folder** at the root of your Pages publishing branch (for example, `gh-pages`). In repository Settings → Pages, choose “Deploy from a branch”, that branch and `/ (root)`. GitHub's branch-source UI does not offer an arbitrary `/website` subfolder. Keep `.nojekyll` and `CNAME` in the publishing root. No custom Actions workflow is supplied and no build has been dispatched.

Set the Pages custom domain to `bluecall.store`, configure the domain's DNS using GitHub's current Pages documentation, and enable HTTPS after domain verification. The supplied CNAME does not itself configure DNS or publish the site. Deployment and DNS were not changed in this task.

## Update releases

For Android releases, copy the new signed production APKs into `downloads/`, then run `node website/tools/sync-releases.mjs` from the workspace root (or `node tools/sync-releases.mjs` from this folder). This reads the actual APK package/versionCode/versionName, picks the highest build per app, verifies the mandatory production signer, and updates config, manifest, checksums and English Home/Setup fallback together. Filenames and modification dates do not determine versions. Old APKs are preserved. Different bytes with the same build or a downgrade stop the update. See [the Arabic step-by-step guide](UPDATE_GUIDE_AR.md).

iOS App Store and Windows installer URLs remain deliberately `null`; edit those entries in `assets/js/config.js` when verified public URLs are ready. Current Android downloads:

| App | Version/build | Receipt |
| --- | --- | --- |
| Android Host | 2.0.73 / 150 | `store-release/quality/direct-updater-2026-12-11/delivery/android-verification.json` |
| Android Client | 2.0.73 / 160 | Same verified delivery receipt |

Both binaries were compared byte-for-byte by SHA-256 to the receipts. The shared production certificate is pinned in the config; a file checksum is not an independent security audit. Keep `downloads/SHA256SUMS.txt` current when replacing files. Never publish keys, signing passwords, private mappings or activation credentials.

`releases.json` is the public, machine-readable release manifest, ready to be served at `https://bluecall.store/releases.json` after deployment. Schema version 1 contains `website`, `support_email` and `releases`, keyed by `ios`, `host`, `android` and `windows`. Each entry includes platform, role, channel, version, build, download status, absolute download URL, byte size, file SHA-256 and Android signer certificate SHA-256. `null` means unavailable or not applicable. The listed iOS/Windows versions identify the prepared releases; their public download URLs remain unpublished. `ready` means the download is configured in this prepared site, not proof that the domain is already live.

The sync command needs Node.js and Android SDK build-tools (`aapt2`, `apksigner.jar`) plus Java. It auto-discovers this workspace's toolchain, `ANDROID_SDK_ROOT`/`ANDROID_HOME` and `JAVA_HOME`; use `--aapt2`, `--java`, `--apksigner` with explicit paths on a different computer. Add `--check` to verify synchronization without writing. A PowerShell wrapper is available as `Update-Releases.ps1` where scripts are already allowed; the Node command also works when PowerShell execution policy blocks scripts, without changing that policy.

The site requests `releases.json` without browser caching on each page load and uses validated Android entries for displayed versions/links/hashes. Invalid/offline catalogs retain bundled config. Upload the updated manifest, config, HTML, app.js and APKs to your existing GitHub Pages publishing location after every sync. A static website cannot discover a file merely uploaded into its downloads directory. This does not build apps or dispatch CI. The production Android updater reads the same catalog; no app source is changed by this command.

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
