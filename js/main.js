/**
 * Sky Travels Cabs - Main Interactive & WhatsApp Conversion Logic
 * Strict WhatsApp-only booking policy: +91 8496967696
 */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "918496967696";

  // ---------------------------------------------------------------------------
  // 1. Dynamic Year & Date Minimum
  // ---------------------------------------------------------------------------
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const travelDateInput = document.getElementById("travelDate");
  if (travelDateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    travelDateInput.min = `${yyyy}-${mm}-${dd}`;
  }

  // ---------------------------------------------------------------------------
  // 2. Sticky Header & Mobile Drawer Navigation
  // ---------------------------------------------------------------------------
  const siteHeader = document.getElementById("siteHeader");
  const mobileToggle = document.getElementById("mobileMenuToggle");
  const mobileDrawer = document.getElementById("mobileNavDrawer");

  window.addEventListener(
    "scroll",
    () => {
      if (!siteHeader) return;
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 20);
    },
    { passive: true }
  );

  if (mobileToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.hidden = true;
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileToggle.setAttribute("aria-label", "Open navigation menu");
    };

    mobileToggle.addEventListener("click", () => {
      const isOpen = !mobileDrawer.hidden;
      if (isOpen) {
        closeDrawer();
      } else {
        mobileDrawer.hidden = false;
        mobileToggle.setAttribute("aria-expanded", "true");
        mobileToggle.setAttribute("aria-label", "Close navigation menu");
      }
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });
  }

  // ---------------------------------------------------------------------------
  // 3. Pre-fill Helpers from Service / Vehicle Cards -> Booking Form
  // ---------------------------------------------------------------------------
  const serviceSelect = document.getElementById("serviceType");
  const vehicleSelect = document.getElementById("vehicleSelect");

  document.querySelectorAll("[data-prefill-service]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const value = trigger.getAttribute("data-prefill-service");
      if (serviceSelect && value) {
        serviceSelect.value = value;
        clearFieldError(serviceSelect);
      }
    });
  });

  document.querySelectorAll("[data-prefill-vehicle]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const value = trigger.getAttribute("data-prefill-vehicle");
      if (vehicleSelect && value) {
        vehicleSelect.value = value;
        clearFieldError(vehicleSelect);
      }
    });
  });

  // Service Area chips -> smooth scroll & pre-fill pickup / drop location
  const bookingSection = document.getElementById("booking");
  const pickupInput = document.getElementById("pickupLocation");
  const dropInput = document.getElementById("dropLocation");

  document.querySelectorAll(".area-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const pickupVal = chip.getAttribute("data-area-pickup");
      const dropVal = chip.getAttribute("data-area-drop");
      const serviceVal = chip.getAttribute("data-area-service");

      if (pickupVal && pickupInput) {
        pickupInput.value = pickupVal;
        clearFieldError(pickupInput);
      }
      if (dropVal && dropInput) {
        dropInput.value = dropVal;
        clearFieldError(dropInput);
      }
      if (serviceVal && serviceSelect) {
        serviceSelect.value = serviceVal;
        clearFieldError(serviceSelect);
      }

      if (bookingSection) {
        bookingSection.scrollIntoView({ behavior: "smooth" });
      }
      if (pickupVal && dropInput && !dropVal) {
        dropInput.focus({ preventScroll: true });
      } else if (dropVal && pickupInput && !pickupVal) {
        pickupInput.focus({ preventScroll: true });
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 4. WhatsApp Booking Form Validation & Submission
  // ---------------------------------------------------------------------------
  const bookingForm = document.getElementById("whatsappBookingForm");
  const confirmationBox = document.getElementById("bookingConfirmation");
  const messagePreview = document.getElementById("messagePreview");
  const directWhatsappLink = document.getElementById("directWhatsappLink");

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    const group = inputEl.closest(".form-group");
    const errEl = document.getElementById(`${inputEl.id}Error`);
    if (group) group.classList.add("has-error");
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(inputEl) {
    if (!inputEl) return;
    const group = inputEl.closest(".form-group");
    const errEl = document.getElementById(`${inputEl.id}Error`);
    if (group) group.classList.remove("has-error");
    if (errEl) errEl.textContent = "";
  }

  function formatDisplayDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }

  function formatDisplayTime(time24) {
    if (!time24) return "";
    const parts = time24.split(":");
    if (parts.length < 2) return time24;
    let hours = parseInt(parts[0], 10);
    const minutes = parts[1];
    const period = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    return `${hours}:${minutes} ${period}`;
  }

  if (bookingForm) {
    const requiredFields = [
      "customerName",
      "mobileNumber",
      "pickupLocation",
      "dropLocation",
      "travelDate",
      "pickupTime",
      "serviceType",
      "vehicleSelect"
    ];

    requiredFields.forEach((fieldId) => {
      const el = document.getElementById(fieldId);
      if (!el) return;
      el.addEventListener("input", () => clearFieldError(el));
      el.addEventListener("change", () => clearFieldError(el));
    });

    bookingForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const customerNameEl = document.getElementById("customerName");
      const mobileNumberEl = document.getElementById("mobileNumber");
      const pickupLocationEl = document.getElementById("pickupLocation");
      const dropLocationEl = document.getElementById("dropLocation");
      const travelDateEl = document.getElementById("travelDate");
      const pickupTimeEl = document.getElementById("pickupTime");
      const serviceTypeEl = document.getElementById("serviceType");
      const vehicleSelectEl = document.getElementById("vehicleSelect");
      const additionalReqEl = document.getElementById("additionalRequirements");

      let firstInvalid = null;

      const customerName = customerNameEl.value.trim();
      const rawMobile = mobileNumberEl.value.trim();
      const digitsOnlyMobile = rawMobile.replace(/\D/g, "");
      const pickupLocation = pickupLocationEl.value.trim();
      const dropLocation = dropLocationEl.value.trim();
      const travelDate = travelDateEl.value.trim();
      const pickupTime = pickupTimeEl.value.trim();
      const serviceType = serviceTypeEl.value.trim();
      const selectedVehicle = vehicleSelectEl.value.trim();
      const additionalRequirements = additionalReqEl.value.trim();

      // Clear previous errors
      requiredFields.forEach((id) => clearFieldError(document.getElementById(id)));

      if (customerName.length < 2) {
        setFieldError(customerNameEl, "Please enter your name.");
        firstInvalid = firstInvalid || customerNameEl;
      }

      if (digitsOnlyMobile.length < 10 || digitsOnlyMobile.length > 15) {
        setFieldError(mobileNumberEl, "Please enter a valid 10-digit mobile number.");
        firstInvalid = firstInvalid || mobileNumberEl;
      }

      if (pickupLocation.length < 3) {
        setFieldError(pickupLocationEl, "Please enter your pickup location.");
        firstInvalid = firstInvalid || pickupLocationEl;
      }

      if (dropLocation.length < 3) {
        setFieldError(dropLocationEl, "Please enter your drop location.");
        firstInvalid = firstInvalid || dropLocationEl;
      }

      if (!travelDate) {
        setFieldError(travelDateEl, "Please select your travel date.");
        firstInvalid = firstInvalid || travelDateEl;
      }

      if (!pickupTime) {
        setFieldError(pickupTimeEl, "Please select your pickup time.");
        firstInvalid = firstInvalid || pickupTimeEl;
      }

      if (!serviceType) {
        setFieldError(serviceTypeEl, "Please choose a service type.");
        firstInvalid = firstInvalid || serviceTypeEl;
      }

      if (!selectedVehicle) {
        setFieldError(vehicleSelectEl, "Please select a vehicle.");
        firstInvalid = firstInvalid || vehicleSelectEl;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      const notesText = additionalRequirements || "None";

      const whatsappMessage = [
        "Hello Sky Travels Cabs,",
        "I would like to book a cab.",
        `Name: ${customerName}`,
        `Mobile: ${rawMobile}`,
        `Pickup: ${pickupLocation}`,
        `Drop: ${dropLocation}`,
        `Date: ${formatDisplayDate(travelDate)}`,
        `Time: ${formatDisplayTime(pickupTime)}`,
        `Service: ${serviceType}`,
        `Vehicle: ${selectedVehicle}`,
        `Additional Requirements: ${notesText}`,
        "Please share the booking details and confirmation."
      ].join("\n");

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

      if (confirmationBox && messagePreview && directWhatsappLink) {
        messagePreview.textContent = whatsappMessage;
        directWhatsappLink.href = whatsappUrl;
        confirmationBox.hidden = false;
      }

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }

  // ---------------------------------------------------------------------------
  // 5. Scroll Reveal Animations
  // ---------------------------------------------------------------------------
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }
})();
