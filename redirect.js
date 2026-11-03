importScripts("quotes.js");

const blockedFilters = [
  "||whatsapp.com",
  "||proton.me",
  "||gmail.com",
  "||mail.google.com",
  "||notion.so",
  "||notion.com",
  "||app.notion.com",
  "||skool.com",
  "||itch.io",
  "||youtube.com",
  "||netflix.com",
  "||reddit.com",
  "||twitter.com",
  "||x.com",
  "||amazon.com",
  "||amazon.de",
  "||crunchyroll.com"
];

const githubRegex = "^https://github\\.com/PraxTube.*";

const RULE_IDS = [
  ...blockedFilters.map((_, index) => index + 1),
  1000
];

async function getUnlockedTabs() {
  const data = await chrome.storage.session.get("unlockedTabIds");
  return data.unlockedTabIds || [];
}

async function updateRules() {
  const unlockedTabIds = await getUnlockedTabs();

  // Remove previous session rules
  await chrome.declarativeNetRequest.updateSessionRules({
    removeRuleIds: RULE_IDS
  });

  if (!isFocusTime()) {
    console.log("Focus mode disabled");
    return;
  }

  const redirectUrl = chrome.runtime.getURL("focus.html");

  const rules = blockedFilters.map((filter, index) => ({
    id: index + 1,
    priority: 1,
    action: {
      type: "redirect",
      redirect: {
        url: redirectUrl
      }
    },
    condition: {
      urlFilter: filter,
      resourceTypes: ["main_frame"],
      ...(unlockedTabIds.length > 0
        ? { excludedTabIds: unlockedTabIds }
        : {})
    }
  }));

  rules.push({
    id: 1000,
    priority: 1,
    action: {
      type: "redirect",
      redirect: {
        url: redirectUrl
      }
    },
    condition: {
      regexFilter: githubRegex,
      resourceTypes: ["main_frame"],
      ...(unlockedTabIds.length > 0
        ? { excludedTabIds: unlockedTabIds }
        : {})
    }
  });

  await chrome.declarativeNetRequest.updateSessionRules({
    addRules: rules
  });

  console.log("Focus rules updated");
}

function isFocusTime() {
  const now = new Date();

  if (now.getDay() === 0 || now.getDay() === 6) {
    return false;
  }

  const minutes = now.getHours() * 60 + now.getMinutes();

  return (
    (minutes >= 0 && minutes <= 18 * 60) ||
    minutes >= 22 * 60 + 15
  );
}

// Unlock the tab after successfully completing the quote
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (
    message.action !== "disableFocus" ||
    sender.url !== chrome.runtime.getURL("focus.html") ||
    !sender.tab ||
    !Number.isInteger(sender.tab.id) ||
    !QUOTES.includes(message.quote)
  ) {
    return;
  }

  (async () => {
    const tabId = sender.tab.id;
    const unlockedTabIds = await getUnlockedTabs();

    if (!unlockedTabIds.includes(tabId)) {
      unlockedTabIds.push(tabId);
    }

    await chrome.storage.session.set({ unlockedTabIds });

    await updateRules();

    console.log(`Focus unlocked for tab ${tabId}`);

    sendResponse({ success: true });
  })().catch(error => {
    console.error(error);
    sendResponse({ success: false });
  });

  return true;
});

// Remove exemption when the tab is closed
chrome.tabs.onRemoved.addListener(async (tabId) => {
  const unlockedTabIds = await getUnlockedTabs();

  const updated = unlockedTabIds.filter(id => id !== tabId);

  await chrome.storage.session.set({
    unlockedTabIds: updated
  });

  await updateRules();
});

// Initialize
chrome.runtime.onInstalled.addListener(updateRules);
chrome.runtime.onStartup.addListener(updateRules);

// Periodic schedule check
chrome.alarms.create("focus-check", {
  periodInMinutes: 1
});

chrome.alarms.onAlarm.addListener(alarm => {
  if (alarm.name === "focus-check") {
    updateRules();
  }
});
