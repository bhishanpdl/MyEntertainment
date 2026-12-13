console.log("Popup loaded");

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM ready");
  
  const btnOne = document.getElementById("btnOne");
  const btnTwo = document.getElementById("btnTwo");
  const btnThree = document.getElementById("btnThree");
  const btnFour = document.getElementById("btnFour");
  const btnOff = document.getElementById("btnOff");
  const activeIndicator = document.getElementById("activeIndicator");
  const statusMessage = document.getElementById("statusMessage");
  const noModeMessage = document.getElementById("noModeMessage");
  const popupBlocker = document.getElementById("popupBlocker");

  // Check if buttons exist
  if (!btnOne || !btnTwo || !btnThree || !btnFour || !btnOff) {
    console.error("Buttons not found!");
    return;
  }

  // Function to show temporary status message
  function showMessage(text, isError = false) {
    statusMessage.textContent = text;
    statusMessage.style.background = isError ? "#f44336" : "#4caf50";
    statusMessage.classList.add("show");
    setTimeout(() => {
      statusMessage.classList.remove("show");
    }, 2000);
  }

  // Function to update active button UI
  function updateActiveButton(mode) {
    console.log("Updating UI for mode:", mode);
    
    // Remove active class from all buttons
    btnOne.classList.remove("active");
    btnTwo.classList.remove("active");
    btnThree.classList.remove("active");
    btnFour.classList.remove("active");
    btnOff.classList.remove("active");
    
    // If mode is null or undefined, just remove all highlights
    if (!mode || mode === "none") {
      activeIndicator.className = "status-badge status-none";
      noModeMessage.style.display = "block";
      popupBlocker.classList.remove("active");
      return;
    }
    
    // Hide no mode message
    noModeMessage.style.display = "none";
    
    // Add active class to selected button
    if (mode === "one") {
      btnOne.classList.add("active");
      activeIndicator.className = "status-badge status-active";
      popupBlocker.classList.add("active");
    } else if (mode === "two") {
      btnTwo.classList.add("active");
      activeIndicator.className = "status-badge status-active";
      popupBlocker.classList.add("active");
    } else if (mode === "three") {
      btnThree.classList.add("active");
      activeIndicator.className = "status-badge status-active";
      popupBlocker.classList.add("active");
    } else if (mode === "four") {
      btnFour.classList.add("active");
      activeIndicator.className = "status-badge status-active";
      popupBlocker.classList.add("active");
    } else if (mode === "off") {
      btnOff.classList.add("active");
      activeIndicator.className = "status-badge status-inactive";
      popupBlocker.classList.remove("active");
    }
  }

  // Load current mode from storage with retry
  function loadMode(retries = 3) {
    chrome.storage.local.get(["mode"], (result) => {
      console.log("Loaded mode from storage:", result);
      if (chrome.runtime.lastError) {
        console.error("Storage error:", chrome.runtime.lastError);
        if (retries > 0) {
          console.log(`Retrying... (${retries} retries left)`);
          setTimeout(() => loadMode(retries - 1), 500);
        } else {
          // If storage fails, show no selection
          updateActiveButton("none");
          showMessage("No mode selected - Click a button to activate");
        }
        return;
      }
      
      // If no mode is saved, show no selection
      const currentMode = result.mode || "none";
      updateActiveButton(currentMode);
      
      // If no mode, show a message
      if (currentMode === "none") {
        showMessage("ℹ️ No mode selected - Click a button to activate");
      }
    });
  }
  
  loadMode();

  // Generic function to handle mode change
  function changeMode(mode, successMessage) {
    console.log(`Attempting to change mode to: ${mode}`);
    
    // Show loading state
    showMessage("⏳ Changing mode...");
    
    chrome.runtime.sendMessage({ action: "setMode", mode: mode }, (response) => {
      // Check for runtime errors
      if (chrome.runtime.lastError) {
        console.error("Runtime error:", chrome.runtime.lastError);
        showMessage(`✗ ${chrome.runtime.lastError.message}`, true);
        return;
      }
      
      console.log("Response from background:", response);
      
      if (response && response.status === "ok") {
        updateActiveButton(response.mode);
        showMessage(`✓ ${successMessage}`);
      } else if (response && response.status === "error") {
        showMessage(`✗ ${response.message || "Unknown error"}`, true);
      } else {
        showMessage("✗ No response from background", true);
      }
    });
  }

  // Handle button clicks
  btnOne.addEventListener("click", () => {
    changeMode("one", "OneTabOnly activated - Only 1 tab allowed");
  });

  btnTwo.addEventListener("click", () => {
    changeMode("two", "OnlyTwo activated - Keeping first 2 tabs");
  });

  btnThree.addEventListener("click", () => {
    changeMode("three", "OnlyThree activated - Keeping first 3 tabs");
  });

  btnFour.addEventListener("click", () => {
    changeMode("four", "OnlyFour activated - Keeping first 4 tabs");
  });

  btnOff.addEventListener("click", () => {
    changeMode("off", "Tab limiter disabled - All tabs allowed");
  });
});