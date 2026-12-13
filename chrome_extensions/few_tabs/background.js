let mode = "none"; // "none" = no mode, "one" = 1 tab, "two" = 2 tabs, "three" = 3 tabs, "four" = 4 tabs, "off" = disabled

// Load saved mode from storage
chrome.storage.local.get(["mode"], (result) => {
  console.log("Background loaded mode:", result.mode);
  if (result.mode && ["one", "two", "three", "four", "off"].includes(result.mode)) {
    mode = result.mode;
  } else {
    // Set default to 'none' if no valid mode exists
    mode = "none";
    chrome.storage.local.set({ mode: "none" });
  }
  console.log("Current mode:", mode);
});

// Function to enforce tab limits
function enforceTabLimit() {
  if (mode === "off" || mode === "none") {
    console.log(`Mode is ${mode}, not enforcing`);
    return;
  }

  chrome.tabs.query({ currentWindow: true }, (tabs) => {
    let maxTabs = 0;
    if (mode === "one") maxTabs = 1;
    else if (mode === "two") maxTabs = 2;
    else if (mode === "three") maxTabs = 3;
    else if (mode === "four") maxTabs = 4;
    
    console.log(`Enforcing limit: mode=${mode}, maxTabs=${maxTabs}, current tabs=${tabs.length}`);
    
    if (tabs.length <= maxTabs) return;

    // Keep first N tabs (by index order), close the rest
    const tabsToRemove = tabs.slice(maxTabs).map((tab) => tab.id);
    console.log(`Closing tabs: ${tabsToRemove}`);
    if (tabsToRemove.length > 0) {
      chrome.tabs.remove(tabsToRemove);
    }
  });
}

// Block popups (new windows)
chrome.windows.onCreated.addListener((window) => {
  console.log("New window created:", window.id);
  if (mode !== "off" && mode !== "none") {
    setTimeout(() => {
      chrome.tabs.query({ windowId: window.id }, (tabs) => {
        if (tabs.length > 0) {
          // Try to move the tab to the main window
          chrome.windows.getCurrent((currentWindow) => {
            if (currentWindow && currentWindow.id !== window.id) {
              chrome.tabs.move(tabs[0].id, { windowId: currentWindow.id, index: -1 });
            }
            // Close the popup window
            chrome.windows.remove(window.id);
          });
        } else {
          chrome.windows.remove(window.id);
        }
      });
    }, 50);
  }
});

// When a new tab is created
chrome.tabs.onCreated.addListener((tab) => {
  console.log("New tab created:", tab.id, "mode:", mode);
  if (mode !== "off" && mode !== "none") {
    setTimeout(() => enforceTabLimit(), 10);
  }
});

// When a tab is updated
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (mode !== "off" && mode !== "none" && changeInfo.status === "loading") {
    enforceTabLimit();
  }
});

// When a tab is activated
chrome.tabs.onActivated.addListener(() => {
  if (mode !== "off" && mode !== "none") {
    enforceTabLimit();
  }
});

// Message listener for popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Background received message:", message);
  
  if (message.action === "setMode") {
    const newMode = message.mode;
    console.log("Changing mode to:", newMode);
    
    // Validate mode
    if (!["one", "two", "three", "four", "off"].includes(newMode)) {
      console.error("Invalid mode:", newMode);
      sendResponse({ status: "error", message: "Invalid mode" });
      return true;
    }
    
    // Update mode
    mode = newMode;
    console.log("Mode changed to:", mode);
    
    // Save to storage
    chrome.storage.local.set({ mode: mode }, () => {
      console.log("Mode saved to storage:", mode);
    });
    
    // If turning on, enforce limit immediately
    if (mode !== "off" && mode !== "none") {
      enforceTabLimit();
    }
    
    // Send response back
    sendResponse({ status: "ok", mode: mode });
    return true; // Important: indicates we'll respond asynchronously
  }
  
  // If message action not recognized
  sendResponse({ status: "error", message: "Unknown action" });
  return true;
});

// Log that background script started
console.log("✅ OneTabOnly background script started with mode:", mode);