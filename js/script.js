const etapas = [
  // Step 1
  {
    pregunta: "Have you ever received improper charges from your carrier?",
    opciones: [
      "Yes, several times!",
      "No, but I know someone who has.",
      "Never.",
    ],
    popup: {
      icon: "fa-money-bill-wave",
      title: "NO HIDDEN FEES",
      content:
        "With Starlink Direct to Cell, you pay only a one-time fee. No monthly bills, no billing surprises.",
    },
  },
  // Step 2
  {
    pregunta: "What was your biggest frustration with internet plans?",
    opciones: [
      "Runs out too quickly",
      "Pay high and get little",
      "Gets slow all the time",
      "Never delivers what promised",
    ],
    popup: {
      icon: "fa-tachometer-alt",
      title: "GUARANTEED SPEED",
      content:
        "Our service offers truly unlimited connectivity. No more internet that leaves you hanging.",
    },
  },
  // Step 3
  {
    pregunta:
      "Does your internet signal usually fail in open areas or during travel?",
    opciones: ["Always", "Sometimes", "No"],
    popup: {
      icon: "fa-satellite",
      title: "GLOBAL COVERAGE",
      content:
        "Starlink satellite connectivity. Coverage where traditional carriers don't reach.",
    },
  },
  // Step 4
  {
    pregunta:
      "Have you ever been forced to sign a contract or a plan with penalties?",
    opciones: ["Yes, and I regretted it", "It happened to me", "Never"],
    popup: {
      icon: "fa-handcuffs",
      title: "NO CONTRACT",
      content:
        "Starlink Direct to Cell is 100% free! No contract and no credit check!",
    },
  },
  // Step 5
  {
    pregunta:
      "Do you receive various unwanted calls from promotions and unknown numbers?",
    opciones: [
      "Yes, every day",
      "Yes, some days of the week",
      "No, but I know someone who does",
      "I don't receive any",
    ],
    popup: {
      icon: "fa-phone",
      title: "GOODBYE TO HARASSMENT",
      content:
        "Our communication is exclusively via SMS or email, no endless calls.",
    },
  },
  // Step 6 (Operator Input)
  {
    pregunta: "What is your current phone provider?",
    isOperatorStep: true,
  },
  // Step 7 (Phone compatibility check)
  {
    pregunta:
      "To verify your phone's compatibility with satellite internet, enter the model:",
    isPhoneCheckStep: true,
    successText:
      "Compatible model! Your mobile phone is compatible with Starlink Direct to Cellular technology. ⬇️ Enter your city below:",
    successButtonText: "VERIFY CITY",
  },
  // Step 8 (City verification)
  {
    pregunta: "To verify availability in your region, enter your city:",
    isCityStep: true,
    placeholder: "Enter your city",
  },
  // Step 9 (Chip availability check)
  {
    pregunta: "Checking Available Chips for Your Region",
    isChipCheckStep: true,
  },
];

let etapaActual = 0;
let puntos = 0;
let ciudadIngresada = ""; // Changed from paisIngresado
let operadorIngresado = "";
let modeloCelularIngresado = ""; // Added variable for phone model
const quizContainer = document.getElementById("quizContainer");
const progressBar = document.getElementById("progressBar");
const scoreDisplay = document.getElementById("score");
const popup = document.getElementById("popup");
const popupContent = document.getElementById("popupContent");
const popupWarning = document.getElementById("popupWarning");
const notification = document.getElementById("notification");
const notificationText = document.getElementById("notificationText");

// Infinite notification loop with changing number of people
function startNotificationLoop() {
  let peopleCount = 2;

  function showNextNotification() {
    if (!notificationText) return; // Add null check
    // Update notification text with current number of people
    notificationText.textContent = `${peopleCount} people just bought the Starlink Chip!`;

    // Show notification
    if (notification) notification.classList.add("show"); // Add null check

    // Auto-hide after 4 seconds
    setTimeout(() => {
      if (notification) notification.classList.remove("show"); // Add null check

      // Prepare next notification after a delay
      setTimeout(() => {
        // Cycle people count between 2 and 5
        peopleCount = peopleCount < 5 ? peopleCount + 1 : 2;
        showNextNotification();
      }, 7000); // Wait 7 seconds before showing next notification
    }, 4000); // Show notification for 4 seconds
  }

  // Start the loop
  showNextNotification();
}

// Start notification loop after 10 seconds
setTimeout(startNotificationLoop, 10000);

window.closeNotification = function () {
  if (notification) notification.classList.remove("show");
};

// Make functions globally accessible for onclick handlers
window.startQuiz = function () {
  etapaActual = 0;
  puntos = 0;
  if (scoreDisplay) scoreDisplay.textContent = puntos;
  renderEtapa();
};

function renderEtapa() {
  if (!quizContainer) return; // Add null check
  if (etapaActual < etapas.length) {
    const etapa = etapas[etapaActual];

    // Apply text-align: center only to specific steps
    const contentAlignment =
      etapa.isOperatorStep || etapa.isPhoneCheckStep || etapa.isCityStep
        ? "text-align: center;"
        : "";

    let htmlContent = `
          <div class="funnel-container">
            <div class="funnel-step active">
              <div class="funnel-step-number">${etapaActual + 1}</div>
              <div class="funnel-step-content" style="${contentAlignment}">
                <h2>${etapa.pregunta}</h2>
        `;

    if (etapa.isOperatorStep) {
      // Render operator input step
      htmlContent += `
            <input type="text" class="operator-input" id="operatorInput" placeholder="Enter your current provider">
            <p class="operator-error" id="operatorError">Please enter a provider!</p>
            <button class="operator-btn" onclick="saveOperator()">
              <span id="operatorBtnText">CONTINUE</span>
            </button>
          `;
    } else if (etapa.isPhoneCheckStep) {
      // Render phone compatibility check step
      htmlContent += `
            <p style="font-size: 0.9rem; margin-bottom: 10px;text-align: center;">Examples: iPhone 15, Samsung Galaxy S23, Xiaomi Redmi Note 12, etc.</p>
            <input type="text" class="phone-check-input" id="phoneModelInput" placeholder="Enter your phone model">
            <p class="phone-check-error" id="phoneCheckError">Please enter a valid model!</p>
            <button class="phone-check-btn" onclick="verifyCompatibility()">
              <span id="phoneCheckBtnText">VERIFY COMPATIBILITY</span>
            </button>
            <div class="phone-check-loading" id="phoneCheckLoading">
              <div class="phone-check-loading-icon">
                <i class="fas fa-satellite-dish fa-spin"></i>
              </div>
              <p>Checking compatibility...</p>
            </div>
            <div class="phone-check-success" id="phoneCheckSuccess">
              <div class="phone-check-success-icon">
                <i class="fas fa-check-circle"></i>
              </div>
              <h3>Compatible model!</h3>
              <p>${etapa.successText}</p> <!-- Use dynamic success text -->
              <button onclick="advanceToCity()" class="city-btn" style="background-color: #000;color: #fff; margin-top: 15px;">
                <i class="fas fa-map-marker-alt" style="margin-right: 8px;"></i> ${etapa.successButtonText} <!-- Use dynamic button text -->
              </button>
            </div>
          `;
    } else if (etapa.isCityStep) {
      // Changed from isCountryStep
      // Render city input step
      htmlContent += `
            <input type="text" class="city-input" id="cityInput" placeholder="${etapa.placeholder}"> <!-- Use dynamic placeholder -->
            <p class="city-error" id="cityError">Please enter a valid city!</p>
            <button class="city-btn" onclick="verifyCity()">
              <span id="cityBtnText">VERIFY CITY</span> <!-- MODIFIED Button Text -->
            </button>
            <div class="city-loading" id="cityLoading">
              <div class="city-loading-icon">
                <i class="fas fa-satellite-dish fa-spin"></i>
              </div>
              <p>Checking availability in your region...</p>
            </div>
            <div class="city-success" id="citySuccess">
              <div class="city-success-icon">
                <i class="fas fa-check-circle"></i>
              </div>
              <h3>Region available!</h3>
              <p>Your area is covered by the Starlink Direct to Cell network.</p>
            </div>
          `;
    } else if (etapa.isChipCheckStep) {
      // Render chip availability check step
      htmlContent += `
            <p style=" background: #404040; color: #fff; padding: 15px 25px; text-align: center; font-size: 15px; line-height: 17px; border-radius: 10px; margin-top: 14px; ">Due to high demand at the Starlink Chip launch, we are gradually releasing new subscriptions.</p>
            <div class="chip-loading" id="chipLoading">
              <div class="chip-loading-circle"></div>
              <p>Checking available chips...</p>
            </div>
            <div class="chip-availability-result" id="chipAvailabilityResult">
              <div class="chip-count">3 Chips Available!</div>
              <p>Chips have been made available due to subscription payment failure.</p>
              <button class="resgatar-btn" onclick="showWarningPopup()">
                <i class="fas fa-check-circle"></i> CLAIM MY CHIP
              </button>
            </div>
          `;
    } else {
      // Render regular question step with options
      htmlContent += `
            ${etapa.opciones
              .map(
                (op, i) => `
              <div class="option" data-index="${i}">
                ${op}
              </div>
            `
              )
              .join("")}
          `;
    }

    htmlContent += `
              </div>
            </div>
          </div>
        `;
    quizContainer.innerHTML = htmlContent;

    // Special handling for chip check step loading
    if (etapa.isChipCheckStep) {
      const chipLoading = document.getElementById("chipLoading");
      const chipResult = document.getElementById("chipAvailabilityResult");
      if (chipLoading) chipLoading.style.display = "flex"; // Show loading initially
      if (chipResult) chipResult.style.display = "none";
      setTimeout(() => {
        if (chipLoading) chipLoading.style.display = "none";
        if (chipResult) chipResult.style.display = "block";
      }, 4000);
    }

    if (progressBar)
      progressBar.style.width = `${((etapaActual + 1) / etapas.length) * 100}%`;
  } else {
    showResult(); // Show final result when all steps are done
  }
}

window.saveOperator = function () {
  const operatorInput = document.getElementById("operatorInput");
  const operatorError = document.getElementById("operatorError");

  if (
    !operatorInput ||
    !operatorInput.value ||
    operatorInput.value.trim() === ""
  ) {
    if (operatorError) operatorError.style.display = "block";
    return;
  }

  if (operatorError) operatorError.style.display = "none";
  operadorIngresado = operatorInput.value.trim();

  // Add points and advance
  puntos += 100;
  etapaActual++;
  if (scoreDisplay) scoreDisplay.textContent = puntos;
  renderEtapa();
};

window.verifyCompatibility = function () {
  const phoneModelInput = document.getElementById("phoneModelInput");
  const phoneCheckError = document.getElementById("phoneCheckError");
  const phoneCheckBtn = document.querySelector(".phone-check-btn"); // Get the button itself
  const phoneCheckBtnText = document.getElementById("phoneCheckBtnText");
  const phoneCheckLoading = document.getElementById("phoneCheckLoading");
  const phoneCheckSuccess = document.getElementById("phoneCheckSuccess");

  // Validate phone model (at least 3 characters)
  if (
    !phoneModelInput ||
    !phoneModelInput.value ||
    phoneModelInput.value.trim().length < 3
  ) {
    if (phoneCheckError) phoneCheckError.style.display = "block";
    return;
  }

  if (phoneCheckError) phoneCheckError.style.display = "none";
  modeloCelularIngresado = phoneModelInput.value.trim(); // Store phone model

  // Show loading state
  if (phoneCheckBtn) phoneCheckBtn.disabled = true; // Disable button
  if (phoneCheckBtnText)
    phoneCheckBtnText.innerHTML = `<span class="loading"></span> CHECKING...`;
  if (phoneCheckLoading) phoneCheckLoading.style.display = "block";
  if (phoneCheckSuccess) phoneCheckSuccess.style.display = "none"; // Hide success initially

  // Simulate API call with timeout (4 seconds)
  setTimeout(() => {
    // Hide loading and show success
    if (phoneCheckLoading) phoneCheckLoading.style.display = "none";
    if (phoneCheckSuccess) phoneCheckSuccess.style.display = "block";
    if (phoneCheckBtnText)
      phoneCheckBtnText.textContent = "VERIFY COMPATIBILITY";
    // Keep button disabled as the next action is within the success message
  }, 4000);
};

// Function to advance to city step
window.advanceToCity = function () {
  // Add points and advance to next step
  puntos += 100;
  etapaActual++;
  if (scoreDisplay) scoreDisplay.textContent = puntos;
  renderEtapa();
};

// Function to verify city
window.verifyCity = function () {
  const cityInput = document.getElementById("cityInput");
  const cityError = document.getElementById("cityError");
  const cityBtn = document.querySelector(".city-btn");
  const cityBtnText = document.getElementById("cityBtnText");
  const cityLoading = document.getElementById("cityLoading");
  const citySuccess = document.getElementById("citySuccess");

  // Validate city (at least 2 characters)
  if (!cityInput || !cityInput.value || cityInput.value.trim().length < 2) {
    if (cityError) cityError.style.display = "block";
    return;
  }

  if (cityError) cityError.style.display = "none";
  ciudadIngresada = cityInput.value.trim(); // Store city

  // Show loading state
  if (cityBtn) cityBtn.disabled = true;
  if (cityBtnText)
    cityBtnText.innerHTML = `<span class="loading"></span> CHECKING...`;
  if (cityLoading) cityLoading.style.display = "block";
  if (citySuccess) citySuccess.style.display = "none";

  // Simulate API call with timeout
  setTimeout(() => {
    // Hide loading and show success
    if (cityLoading) cityLoading.style.display = "none";
    if (citySuccess) citySuccess.style.display = "block";
    if (cityBtnText) cityBtnText.textContent = "VERIFY CITY";
    // Don't re-enable button, let user proceed via success message

    // Add points and advance to next step after 2 seconds
    setTimeout(() => {
      puntos += 100;
      etapaActual++;
      if (scoreDisplay) scoreDisplay.textContent = puntos;
      renderEtapa(); // Advance to the next step (chip availability)
    }, 2000);
  }, 2000);
};

window.showWarningPopup = function () {
  if (popupWarning) popupWarning.style.display = "block";
};

window.advanceToResult = function () {
  // Add points and advance to next step
  puntos += 100;
  etapaActual++; // Increment to mark completion
  if (scoreDisplay) scoreDisplay.textContent = puntos;
  if (popupWarning) popupWarning.style.display = "none";
  showResult();
};

// *** LOGIC CORRECTION: Ensure renderEtapa is called AFTER popup interaction ***
function responder(i, element) {
  // Add visual selection effect
  const options = element.parentElement.querySelectorAll(".option");
  options.forEach((opt) => opt.classList.remove("option-selected"));
  element.classList.add("option-selected");

  // Add points
  puntos += 100;
  if (scoreDisplay) scoreDisplay.textContent = puntos;

  // Show popup immediately if defined
  const popupData = etapas[etapaActual].popup;
  if (popupData) {
    showPopup(popupData);
    // DO NOT advance etapaActual or call renderEtapa here.
    // This will happen in closePopup.
  } else {
    // If no popup (shouldn"t happen in current setup, but good practice)
    // Advance directly after a short delay for visual feedback
    setTimeout(() => {
      etapaActual++;
      renderEtapa();
    }, 300); // 300ms delay
  }
}

function showPopup(popupData) {
  if (!popup || !popupContent) {
    return;
  }
  popupContent.innerHTML = `
        <div class="popup-icon">
          <i class="fas ${popupData.icon}"></i>
        </div>
        <div class="popup-content">
          <h3 style="font-size: 1.25rem; margin-bottom: 1rem; font-weight: 600;">${popupData.title}</h3>
          <p>${popupData.content}</p>
          <button onclick="closePopup()" class="popup-btn">
            <i class="fas fa-arrow-right" style="margin-right: 8px;"></i> Continue
          </button>
        </div>
      `;
  popup.classList.add("show");
}

// *** LOGIC CORRECTION: Make cerrarPopup advance the quiz ***
window.closePopup = function () {
  if (popup) popup.classList.remove("show");
  // Advance to the next step ONLY after closing the popup
  etapaActual++;
  renderEtapa();
};

function showResult() {
  if (!quizContainer) return; // Add check for container
  quizContainer.innerHTML = `
        <div style="text-align: center; width: 100%; display: flex; flex-direction: column; align-items: center;">
          <p style="font-size: 1.1rem; font-weight: 600; margin-bottom: 20px;">Congratulations! You have completed the survey and accumulated 900 points.</p>
          <p style="font-size: 0.9rem; line-height: 1.5; max-width: 500px; margin-bottom: 10px;">You have activated the special discount!</p>
          
          <img src="images/image_banner.webp" alt="The future of connectivity has arrived for YOU" class="mb-4 mx-auto block" style="max-width:450px; width: 100%;">
          
          <!-- Advantages Box -->
          <div style="background-color: #111; border: 1px solid #00ccff; border-radius: 8px; padding: 20px; margin: 20px 0; width: 100%; max-width: 500px;">
            <h3 style="text-align: center; font-size: 1.2rem; font-weight: 600; margin-bottom: 15px; color: #00ccff;">EXCLUSIVE ADVANTAGES</h3>
            
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
              <div style="position: relative; padding-left: 25px;">
                <i class="fas fa-arrow-right" style="color: #00ccff; position: absolute; left: 0; top: 2px;"></i>
                <span>ONE-TIME PAYMENT: No Monthly Fees</span>
              </div>
              <div style="position: relative; padding-left: 25px;">
                <i class="fas fa-arrow-right" style="color: #00ccff; position: absolute; left: 0; top: 2px;"></i>
                <span>Compatible with Any Phone</span>
              </div>
              <div style="position: relative; padding-left: 25px;">
                <i class="fas fa-arrow-right" style="color: #00ccff; position: absolute; left: 0; top: 2px;"></i>
                <span>eSIM Virtual Chip Available</span>
              </div>
              <div style="position: relative; padding-left: 25px;">
                <i class="fas fa-arrow-right" style="color: #00ccff; position: absolute; left: 0; top: 2px;"></i>
                <span>Unlimited Calls and SMS</span>
              </div>
              <div style="position: relative; padding-left: 25px;">
                <i class="fas fa-arrow-right" style="color: #00ccff; position: absolute; left: 0; top: 2px;"></i>
                <span>Direct Starlink Technical Support</span>
              </div>
              <div style="position: relative; padding-left: 25px;">
                <i class="fas fa-arrow-right" style="color: #00ccff; position: absolute; left: 0; top: 2px;"></i>
                <span>SpaceX Technology</span>
              </div>
            </div>
          </div>
          
          <p style="font-size: 0.9rem; line-height: 1.5; max-width: 500px; margin-bottom: 20px;">Choose the Starlink Direct to Cell plan that best fits your needs:</p>

         <div class="plan-options-wrapper">

  <a href="https://premi.ejss.space/pay/a479ec06-eb63-4e1b-9c35-34dbe3cccabe" class="plan-option">
    <img src="images/planolunar.png" />
  </a>

  <a href="https://premi.ejss.space/pay/4db95fae-8da7-4ebc-a9ec-459bb76f152a" class="plan-option">
    <img src="images/planofuture.png" />
  </a>

  <a href="https://premi.ejss.space/pay/9c91c76c-4819-412a-9db9-0f0eface7488" class="plan-option">
    <img src="images/planospace.png" />
  </a>

</div>
          <!-- Ratings Section -->
          <div class="ratings-container">
            <div class="ratings-header">
              <div class="average-rating">4.9</div>
              <div class="stars">
                <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
              </div>
              <div class="total-reviews">Based on 1,234 reviews</div>
            </div>
            <!-- Example Reviews -->
            <div class="review-card">
              <div class="review-header">
                <img src="images/persons/1.jpg" alt="Avatar" class="review-avatar">
                <div>
                  <div class="review-name">Michael J.</div>
                  <div class="review-date">2 days ago</div>
                </div>
              </div>
              <div class="review-stars">
                <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
              </div>
              <p class="review-text">Amazing! Finally I have signal at my farm. Goodbye to connection problems!</p>
            </div>
            <div class="review-card">
              <div class="review-header">
                <img src="images/persons/2.jpg" alt="Avatar" class="review-avatar">
                <div>
                  <div class="review-name">Sarah K.</div>
                  <div class="review-date">1 week ago</div>
                </div>
              </div>
              <div class="review-stars">
                <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
              </div>
              <p class="review-text">Works perfectly on my travels. The speed is constant and without interruptions.</p>
            </div>
          </div>

          <!-- Guarantee Section -->
          <div class="guarantee-container">
            <div class="guarantee-icon"><i class="fas fa-shield-alt"></i></div>
            <div class="guarantee-title">Satisfaction Guarantee</div>
            <p class="guarantee-text">If you're not completely satisfied with Starlink Direct to Cell in the first 30 days, we'll refund your money. No questions asked!</p>
          </div>

          <!-- FAQ Section -->
          <div class="faq-container">
            <div class="faq-title">Frequently Asked Questions</div>
            <div class="faq-item">
              <div class="faq-question">Do I need a Starlink antenna?</div>
              <div class="faq-answer">No, Direct to Cell technology connects directly to your existing smartphone, with no additional equipment needed.</div>
            </div>
            <div class="faq-item">
              <div class="faq-question">Does it work with any phone?</div>
              <div class="faq-answer">Yes, Starlink Direct to Cell is designed to be compatible with the vast majority of modern smartphones (LTE/4G and 5G). The compatibility check in the survey helps confirm this.</div>
            </div>
             <div class="faq-item">
              <div class="faq-question">Is there any monthly cost?</div>
              <div class="faq-answer">No, the current offer is a one-time payment for the chip (physical or eSIM) that gives you access to the network. No monthly fees or hidden charges.</div>
            </div>
            <div class="faq-item">
              <div class="faq-question">How does global coverage work?</div>
              <div class="faq-answer">We use Starlink's low Earth orbit satellite constellation, which provides coverage virtually anywhere on the planet, including remote areas where traditional carriers don't reach.</div>
            </div>
          </div>

        </div>
      `;
  // Update progress bar to 100% on result page
  if (progressBar) progressBar.style.width = "100%";

  // Add event listeners for FAQ toggles
  document.querySelectorAll(".faq-question").forEach((question) => {
    question.addEventListener("click", () => {
      const answer = question.nextElementSibling;
      const isActive = question.classList.contains("active");

      // Close all other answers
      document.querySelectorAll(".faq-answer.show").forEach((ans) => {
        if (ans !== answer) {
          ans.classList.remove("show");
          if (ans.previousElementSibling)
            ans.previousElementSibling.classList.remove("active");
        }
      });

      // Toggle current answer
      if (answer) answer.classList.toggle("show");
      question.classList.toggle("active");
    });
  });
}

// Ensure event listener is correctly attached and calls responder
document.addEventListener("DOMContentLoaded", () => {
  if (quizContainer) {
    quizContainer.addEventListener("click", (event) => {
      const clickedOption = event.target.closest(".option");
      if (clickedOption && quizContainer.contains(clickedOption)) {
        const index = parseInt(clickedOption.getAttribute("data-index"), 10);
        if (!isNaN(index)) {
          responder(index, clickedOption); // Call the responder logic
        }
      }
    });
  }
});
