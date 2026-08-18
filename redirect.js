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
  "||amazon.de"
];

const githubRegex = "^https://github\\.com/PraxTube.*";

function isFocusTime() {
  const now = new Date();

  // Sunday = no focus mode
  if (now.getDay() === 0) {
    return false;
  }

  const minutes = now.getHours() * 60 + now.getMinutes();

  // Focus:
  // 00:00 - 18:00
  // 21:30 - midnight
  return (
    (minutes >= 0 && minutes <= 18 * 60) ||
    minutes >= 21 * 60 + 30
  );
}

function createRules() {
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
      resourceTypes: [
        "main_frame"
      ]
    }
  }));

  // GitHub specific path rule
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
      resourceTypes: [
        "main_frame"
      ]
    }
  });

  return rules;
}

async function updateRules() {
  const currentRules =
    await chrome.declarativeNetRequest.getDynamicRules();

  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: currentRules.map(rule => rule.id)
  });

  if (!isFocusTime()) {
    console.log("Focus mode disabled");
    return;
  }

  await chrome.declarativeNetRequest.updateDynamicRules({
    addRules: createRules()
  });

  console.log("Focus mode enabled");
}

chrome.runtime.onInstalled.addListener(() => {
  updateRules();
});

chrome.runtime.onStartup.addListener(() => {
  updateRules();
});

chrome.alarms.create("focus-check", {
  periodInMinutes: 1
});

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "focus-check") {
    updateRules();
  }
});
