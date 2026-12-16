<a id="readme-top"></a>

[![Contributors][contributors-shield]][contributors-url]
[![Forks][forks-shield]][forks-url]
[![Stargazers][stars-shield]][stars-url]
[![Issues][issues-shield]][issues-url]
[![Latest Release][release-shield]][release-url]
[![GPL-3.0][license-shield]][license-url]

<br />
<div align="center">
  <a href="https://github.com/applejuice7867/team-c-deaf-project">
    <img src="images/logo.png" alt="HK Deaf Elderly Transit Aid Logo" width="96" height="96">
  </a>

  <h3 align="center">HK Deaf Elderly Transit Aid (香港聾人長者交通助手)</h3>

  <p align="center">
    An elderly-friendly, high-contrast Hong Kong public transport &amp; Cantonese speech-to-text companion for deaf and hard-of-hearing seniors — available as a Web App (PWA) and a standalone Android APK.
    <br />
    <br />
    <a href="https://deaftransportaid.pages.dev"><strong>Open Web App</strong></a>
    &middot;
    <a href="https://github.com/applejuice7867/team-c-deaf-project/releases/latest"><strong>Download Android APK</strong></a>
    &middot;
    <a href="https://github.com/applejuice7867/team-c-deaf-project/issues/new">Report Bug / Request Feature</a>
  </p>
</div>

<details>
  <summary>Table of Contents</summary>
  <ol>
    <li><a href="#about-the-project">About The Project</a></li>
    <li><a href="#features">Features</a></li>
    <li><a href="#hong-kong-public-transport-apis">Hong Kong Public Transport APIs</a></li>
    <li><a href="#download-the-android-apk">Download the Android APK</a></li>
    <li><a href="#getting-started-developers">Getting Started (Developers)</a></li>
    <li><a href="#project-structure">Project Structure</a></li>
    <li><a href="#roadmap">Roadmap</a></li>
    <li><a href="#contributing">Contributing</a></li>
    <li><a href="#license">License</a></li>
    <li><a href="#contact">Contact</a></li>
    <li><a href="#acknowledgments">Acknowledgments</a></li>
  </ol>
</details>

---

## About The Project

**HK Deaf Elderly Transit Aid** by Team C Industries helps deaf and hard-of-hearing elderly residents in Hong Kong navigate public transportation independently and confidently.

Designed specifically with seniors and accessibility in mind:
- **Large, high-contrast typography (WCAG AAA)** in both warm eye-friendly Light Mode and high-contrast Dark Mode
- **Adjustable text size** (`標準 Standard` / `特大 Large` / `超大 Extra Large`) accessible from every page with one tap (`A+`)
- **Instant bilingual switching** between Traditional Chinese (`繁體中文`) and English (`EN`)
- **Large touch targets (56px+)** and clear 4-tab labeled bottom navigation (`主頁 Home`, `交通 Transit`, `語音 Speech`, `設定 Settings`)
- **Zero forced logins** — every transit and captioning feature works immediately without creating an account

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Features

### Real-Time Hong Kong Public Transport
- **MTR (`mtr.html`)**: All 10 MTR lines with official color-coded line buttons, verified station codes, live arrival minutes (`即將到站` / `N 分鐘`), platform numbers (`1 號月台`), exact clock times, delay notices, and 30-second auto-refresh.
- **Bus — KMB &amp; Citybus (`bus.html`)**: Live route search and popular route chips for both **KMB / Long Win Bus** and **Citybus (CTB)**, real ordered bilingual stop lists with instant stop name filtering, and real-time arrival cards.
- **Green Minibus (`minibus.html`)**: Browse all **Hong Kong Island (HKI)**, **Kowloon (KLN)**, and **New Territories (NT)** Green Minibus routes, directions, stops, and live ETAs.
- **One-Tap Saved Favorites**: Star any frequently used MTR station, bus stop, or minibus stop to jump straight to its live arrivals from the Home screen.

### Deaf Communication Tools
- **Live Speech-to-Text (`stt.html`)**: Real-time Cantonese (`yue-Hant-HK`), Mandarin (`zh-HK`), and English (`en-HK`) captioning with a clear visual pulsing listening indicator and caption text zoom (`A-` / `A+`).
  - **Android APK**: Uses Android's native `SpeechRecognizer` bridge — **no Chrome required!**
  - **Web App**: Uses the browser's Web Speech API (best supported in Google Chrome / Edge).
- **Full-Screen Communication Cards**: Tap preset phrases (e.g., *"唔好意思，我聽唔到，請講慢啲或寫字俾我睇"*, *"司機唔該，有落！"*) to display giant full-screen text to show drivers, MTR staff, or passersby.

### Offline-Ready PWA &amp; Standalone Android App
- **Fixed Service Worker (`service-worker.js`)**: Caches static UI assets cleanly while always fetching live transit arrivals fresh from the network.
- **Separate Android APK (`android-app/`)**: Lightweight standalone Android app (Android 7.0+ / API 24–35) bundling all web assets locally via `WebViewAssetLoader` with native Android `SpeechRecognizer` integration and localized Traditional Chinese (`長者交通助手`) / English (`HK Transit Aid`) app name.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Hong Kong Public Transport APIs

All arrival data is fetched directly from official Hong Kong Government Open Data (`DATA.GOV.HK`) endpoints:

| Mode | Official API Base URL | Endpoints Used |
| --- | --- | --- |
| **MTR** | `https://rt.data.gov.hk/v1/transport/mtr/` | `getSchedule.php?line={line}&sta={sta}&lang={TC\|EN}` |
| **KMB / LWB** | `https://data.etabus.gov.hk/v1/transport/kmb/` | `route/`, `stop`, `route-stop/{route}/{dir}/{svc}`, `eta/{stop}/{route}/{svc}` |
| **Citybus (CTB)** | `https://rt.data.gov.hk/v2/transport/citybus/` | `route/ctb/{route}`, `route-stop/ctb/{route}/{dir}`, `stop/{stop}`, `eta/ctb/{stop}/{route}` |
| **Green Minibus (GMB)** | `https://data.etagmb.gov.hk/` | `route`, `route/{region}/{route}`, `route-stop/{id}/{seq}`, `eta/route-stop/{id}/{seq}/{stop}` |

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Download the Android APK

Want to install the standalone Android app directly on an Android phone (Android 7.0+)?

1. Open the [**Latest Release**](https://github.com/applejuice7867/team-c-deaf-project/releases/latest) page.
2. Download **`HK-Deaf-Elderly-Transit-Aid-v2.0.0.apk`**.
3. Open the downloaded `.apk` on your Android device (allow *"Install unknown apps"* if prompted).
4. Grant **Microphone** permission when first using Speech-to-Text for native Cantonese captioning.

Or use the hosted web version directly at **[deaftransportaid.pages.dev](https://deaftransportaid.pages.dev)**.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Getting Started (Developers)

### 1. Run the Web App Locally

No `npm install` is required — `server.js` uses Node's built-in HTTP server:

```sh
git clone https://github.com/applejuice7867/team-c-deaf-project.git
cd team-c-deaf-project
node server.js
```

Open `http://localhost:3000` in your browser.

### 2. Build the Standalone Android APK (`android-app/`)

**Prerequisites:** JDK 17+, Gradle 8.8+, Android SDK (`platforms;android-35` and `build-tools;35.0.0`) with `ANDROID_HOME` set.

```sh
# 1. Sync latest web app files into Android assets
./android-app/sync-web.sh

# 2. Build a debug APK
gradle -p android-app assembleDebug

# Output: android-app/app/build/outputs/apk/debug/app-debug.apk
```

To build a signed **release APK**, supply your keystore via environment variables:

```sh
RELEASE_KEYSTORE_PATH=/path/to/release.keystore \
RELEASE_KEYSTORE_PASSWORD=your_store_pass \
RELEASE_KEY_ALIAS=your_alias \
RELEASE_KEY_PASSWORD=your_key_pass \
gradle -p android-app assembleRelease
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Project Structure

```text
team-c-deaf-project/
├── index.html              # Home screen with large quick-access tiles & saved favorites
├── transport.html          # Transit mode hub (MTR, Bus, Green Minibus)
├── mtr.html                # MTR live trains (10 lines, verified station codes)
├── bus.html                # KMB & Citybus route search, stop list & live ETAs
├── minibus.html            # Green Minibus (HKI / KLN / NT) live ETAs
├── stt.html                # Speech-to-Text + full-screen communication cards
├── settings.html           # Text size, high-contrast theme, language & optional sync
├── login.html              # Optional Firebase email / Google sign-in
├── style.css               # Accessible WCAG AAA design system (Light & Dark modes)
├── hk-transit-api.js       # Verified HK Government public transport API client
├── prefs.js                # Language, theme, and font-size preference manager
├── script.js               # Main UI & native Android Speech bridge controller
├── service-worker.js       # PWA offline caching (network-first for pages/APIs)
├── server.js               # Zero-dependency local Node.js development server
├── manifest.json           # Web App Manifest
├── ads.txt                 # Google AdSense publisher verification (pub-3849359736093231)
├── .github/workflows/
│   └── release-apk.yml     # Builds & uploads signed Android APK to GitHub Releases on v* tags
└── android-app/            # Standalone Android APK project (Gradle + AndroidX WebKit + Native SpeechRecognizer)
    ├── sync-web.sh         # Syncs root web assets into android-app/app/src/main/assets/www/
    └── app/src/main/java/hk/teamc/deaftransitaid/MainActivity.java
```

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Roadmap

- [x] Bilingual Traditional Chinese &amp; English interface with 1-tap toggle
- [x] Elderly-friendly WCAG AAA redesign with adjustable text sizes (`Standard / Large / Extra Large`)
- [x] Fix all Hong Kong public transport APIs (MTR, KMB, Citybus, Green Minibus)
- [x] Standalone Android APK with native Cantonese `SpeechRecognizer` bridge
- [x] One-tap full-screen communication cards &amp; saved favorite stops
- [ ] Nearby stop finder using GPS / interactive map
- [ ] Light Rail (輕鐵) &amp; Ferry arrival schedules
- [ ] Text-to-Speech voice playback for communication cards

See the [open issues](https://github.com/applejuice7867/team-c-deaf-project/issues) for a full list of proposed features and known issues.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Contributing

Contributions are welcome!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Top Contributors

<a href="https://github.com/applejuice7867/team-c-deaf-project/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=applejuice7867/team-c-deaf-project" alt="Contributors" />
</a>

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## License

Distributed under the GNU General Public License v3.0. See [`LICENSE`](LICENSE) for more information.

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Contact

- **Apple juice** — applejuiceprogame@gmail.com
- **Marcus Ng** — sp20246771@spcc.edu.hk
- **Bily Wang** — s20237044@elearn.hkbuas.edu.hk

Project Link: [https://github.com/applejuice7867/team-c-deaf-project](https://github.com/applejuice7867/team-c-deaf-project)

<p align="right">(<a href="#readme-top">back to top</a>)</p>

---

## Acknowledgments

- [Daniel She](https://github.com/shedaniel)
- [Thomas Yip](https://github.com/yipthomas1)
- [Tom Jong](https://github.com/JYWTom)
- Hong Kong Government Open Data ([DATA.GOV.HK](https://data.gov.hk)) for real-time MTR, KMB, Citybus, and Green Minibus APIs

<p align="right">(<a href="#readme-top">back to top</a>)</p>

<!-- MARKDOWN LINKS & IMAGES -->
[contributors-shield]: https://img.shields.io/github/contributors/applejuice7867/team-c-deaf-project.svg?style=for-the-badge
[contributors-url]: https://github.com/applejuice7867/team-c-deaf-project/graphs/contributors
[forks-shield]: https://img.shields.io/github/forks/applejuice7867/team-c-deaf-project.svg?style=for-the-badge
[forks-url]: https://github.com/applejuice7867/team-c-deaf-project/network/members
[stars-shield]: https://img.shields.io/github/stars/applejuice7867/team-c-deaf-project.svg?style=for-the-badge
[stars-url]: https://github.com/applejuice7867/team-c-deaf-project/stargazers
[issues-shield]: https://img.shields.io/github/issues/applejuice7867/team-c-deaf-project.svg?style=for-the-badge
[issues-url]: https://github.com/applejuice7867/team-c-deaf-project/issues
[release-shield]: https://img.shields.io/github/v/release/applejuice7867/team-c-deaf-project.svg?style=for-the-badge
[release-url]: https://github.com/applejuice7867/team-c-deaf-project/releases/latest
[license-shield]: https://img.shields.io/github/license/applejuice7867/team-c-deaf-project.svg?style=for-the-badge
[license-url]: https://github.com/applejuice7867/team-c-deaf-project/blob/main/LICENSE
