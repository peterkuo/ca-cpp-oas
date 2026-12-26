# CPP 60/65/70 & OAS Clawback

A static, 100% local Canadian retirement breakeven and OAS recovery tax estimator for phones, tablets, and desktops ([Live site](https://peterkuo.github.io/ca-cpp-oas/) · [Public directory](https://peterkuo.github.io/webApps/)).

> **Disclaimer:** For local estimation only — not formal legal, financial, or tax advice. Verify personal entitlements through My Service Canada Account and CRA tax worksheets.

## What it does

- **CPP 60 / 65 / 70 Breakeven Chart:** Plots cumulative constant-dollar CPP payouts from ages 60 to 95 using Service Canada adjustment rules (**−0.6%/month** early up to −36% at 60; **+0.7%/month** deferred up to +42% at 70), highlighting breakeven crossover ages (**73.9**, **78.2**, and **81.9**).
- **15% OAS Recovery Tax (Clawback) Monitor:** Estimates Line 23400 net income (other taxable income + CPP + OAS) and warns when delaying CPP pushes income past the **CRA OAS recovery tax threshold** ($95,323 for 2026 income; $93,454 for 2025 income) using Service Canada Q4 2026 OAS maximums ($762.50/mo ages 65–74; $838.75/mo ages 75+).
- **Zero uploads & offline-first:** Runs entirely in your browser with optional URL hash scenario sharing and standalone `offline.html` download (`Ctrl+S` / `⌘S`).

## Languages & Regional Scope

This tool is **region-locked to Canada (`CA`)** under Canadian federal CPP/OAS legislation. Beta `v001` provides **Canadian English (`en`)** and **Canadian French (`fr`)** UI, with full 18-language UI translation scheduled prior to Beta graduation.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ca-cpp-oas/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. Both modes can use their last complete copy offline.

With the page focused, use `Ctrl+S`, `⌘S` or **? → Download offline HTML** to save a standalone portable HTML file.

For iPhone and iPad, use Safari’s Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome’s menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
