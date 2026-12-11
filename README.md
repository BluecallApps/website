# BlueCall production website

Static HTML, CSS and JavaScript. No dependencies, install step or production build.

## Publish on GitHub Pages

Publish the **contents of this folder** at the root of your Pages publishing branch (for example, `gh-pages`). In repository Settings → Pages, choose “Deploy from a branch”, that branch and `/ (root)`. GitHub's branch-source UI does not offer an arbitrary `/website` subfolder. Keep `.nojekyll` and `CNAME` in the publishing root. No custom Actions workflow is supplied and no build has been dispatched.

Set the Pages custom domain to `bluecall.store`, configure the domain's DNS using GitHub's current Pages documentation, and enable HTTPS after domain verification. The supplied CNAME does not itself configure DNS or publish the site. Deployment and DNS were not changed in this task.

## Update releases

Edit only `assets/js/config.js` to change public download URLs, versions, builds or SHA-256 values. iOS App Store and Windows installer URLs are deliberately `null`; the page displays a localized unpublished status. Replace them with verified public URLs when ready. Android URLs currently resolve to the two included unchanged production APKs:

| App | Version/build | Receipt |
| --- | --- | --- |
| Android Host | 2.0.73 / 149 | `store-release/release/host-production149/receipt.json` |
| Android Client | 2.0.73 / 159 | `store-release/release/artifact-receipt.json` |

Both binaries were compared byte-for-byte by SHA-256 to the receipts. The shared production certificate is pinned in the config; a file checksum is not an independent security audit. Keep `downloads/SHA256SUMS.txt` current when replacing files. Never publish keys, signing passwords, private mappings or activation credentials.

`releases.json` is the public, machine-readable release manifest, ready to be served at `https://bluecall.store/releases.json` after deployment. Schema version 1 contains `website`, `support_email` and `releases`, keyed by `ios`, `host`, `android` and `windows`. Each entry includes platform, role, channel, version, build, download status, absolute download URL, byte size, file SHA-256 and Android signer certificate SHA-256. `null` means unavailable or not applicable. The listed iOS/Windows versions identify the prepared releases; their public download URLs remain unpublished. `ready` means the download is configured in this prepared site, not proof that the domain is already live.

After editing `config.js`, run `node quality/website-2026-12-11/releases.mjs` from the development workspace to refresh the manifest and verify included APK hashes. The existing `generate.mjs` utility also refreshes it. The deployed website still needs no build step. Changing this manifest does not enable automatic updates in any app.

The English HTML is a readable fallback for disabled/failed JavaScript. When changing config or English content, refresh that fallback from the development workspace with `node quality/website-2026-12-11/generate.mjs` (outside this publish folder). This is an optional authoring utility, not a deployment build. It also verifies and stages the current APKs. Changing live config works directly when scripts load; keep the fallback synchronized before release.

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
