const blockedPatterns = [
    "*://*.whatsapp.com/*",
    "*://whatsapp.com/*",

    "*://*.proton.me/*",
    "*://proton.me/*",

    "*://*.notion.so/*",
    "*://notion.so/*",
    "*://*.notion.com/*",
    "*://notion.com/*",

    "*://*.itch.io/*",
    "*://itch.io/*",

    "*://*.github.com/PraxTube",
    "*://github.com/PraxTube",

    "*://*.youtube.com/*",
    "*://youtube.com/*",

    "*://*.netflix.com/*",
    "*://netflix.com/*",

    "*://*.reddit.com/*",
    "*://reddit.com/*",

    "*://*.twitter.com/*",
    "*://twitter.com/*",

    "*://*.x.com/*",
    "*://x.com/*"
];

function isFocusTime() {
  const hour = new Date().getHours();
  return hour >= 0 && hour < 18;
}

chrome.webRequest.onBeforeRequest.addListener(
  () => {
    if (!isFocusTime()) {
      return {};
    }

    return {
      redirectUrl: chrome.runtime.getURL("focus.html")
    };
  },
  {
    urls: blockedPatterns,
  },
  ["blocking"]
);
