/* ==========================================================================
   Pearl & Teal Dental Clinic - Core Application Script
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initStickyNavbar();
    initMobileNav();
    initPriceEstimator();
    initDoctorsBioModal();
    initBookingWizard();
    initContactForms();
    initFAQAccordion();
});

/* ==========================================================================
   1. Sticky Navbar & Scroll Spy Active Indicator
   ========================================================================== */
function initStickyNavbar() {
    const header = document.getElementById("main-header");
    const navItems = document.querySelectorAll(".nav-item");
    const sections = document.querySelectorAll("section");

    // Sticky header toggle on scroll
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
    });

    // Active Section Spy using IntersectionObserver
    const observerOptions = {
        root: null,
        rootMargin: "-20% 0px -60% 0px", // Focuses on center-ish viewport
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute("id");
                
                navItems.forEach(item => {
                    item.classList.remove("active-nav");
                    if (item.getAttribute("href") === `#${activeId}`) {
                        item.classList.add("active-nav");
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
}

/* ==========================================================================
   2. Mobile Drawer Navigation Toggles
   ========================================================================== */
function initMobileNav() {
    const toggleBtn = document.getElementById("mobile-menu-btn");
    const navPanel = document.getElementById("mobile-nav");
    const mobileLinks = document.querySelectorAll(".mobile-nav-item, .mobile-cta-btn");

    toggleBtn.addEventListener("click", () => {
        navPanel.classList.toggle("open");
        toggleBtn.classList.toggle("active");
    });

    mobileLinks.forEach(link => {
        link.addEventListener("click", () => {
            navPanel.classList.remove("open");
            toggleBtn.classList.remove("active");
        });
    });
}

/* ==========================================================================
   3. Treatment Price & Duration Estimator
   ========================================================================== */
const treatmentRates = {
    preventive: { basePrice: 150, duration: "45 - 60 Mins", recovery: "Immediate (0 Days)", unit: "session", limitText: "Visits" },
    whitening: { basePrice: 350, duration: "60 - 90 Mins", recovery: "Immediate (0 Days)", unit: "session", limitText: "Sessions" },
    veneers: { basePrice: 950, duration: "2 - 3 Hours", recovery: "1 - 2 Days", unit: "tooth", limitText: "Teeth" },
    invisalign: { basePrice: 3800, duration: "Varies (Digital)", recovery: "Immediate (0 Days)", unit: "arch", limitText: "Arches" },
    implant: { basePrice: 2400, duration: "2 - 3 Hours", recovery: "3 - 5 Days", unit: "tooth", limitText: "Implants" }
};

function initPriceEstimator() {
    const treatmentSelect = document.getElementById("calc-treatment");
    const quantitySlider = document.getElementById("calc-quantity");
    const quantityDisplay = document.getElementById("quantity-display");
    const quantityContainer = document.getElementById("teeth-quantity-container");
    const priceDisplay = document.getElementById("calc-price-display");
    const durationDisplay = document.getElementById("calc-duration-display");
    const recoveryDisplay = document.getElementById("calc-recovery-display");
    const insuranceRadios = document.querySelectorAll('input[name="calc-insurance"]');
    const bookBtn = document.getElementById("calculator-book-btn");

    function updateEstimator() {
        const selectedKey = treatmentSelect.value;
        const rate = treatmentRates[selectedKey === "preventive" ? "preventive" : 
                       selectedKey === "whitening" ? "whitening" : 
                       selectedKey === "veneers" ? "veneers" : 
                       selectedKey === "invisalign" ? "invisalign" : "implant"];
                       
        const quantity = parseInt(quantitySlider.value);
        
        // Hide/Show quantity slider dynamically based on single treatment items
        if (selectedKey === "invisalign") {
            quantityContainer.style.display = "block";
            quantitySlider.min = 1;
            quantitySlider.max = 2;
            if (quantitySlider.value > 2) quantitySlider.value = 2;
            quantityDisplay.textContent = quantitySlider.value == 1 ? "1 Arch (Single)" : "Full Mouth (2 Arches)";
        } else if (selectedKey === "preventive" || selectedKey === "whitening") {
            quantityContainer.style.display = "none";
        } else {
            quantityContainer.style.display = "block";
            quantitySlider.min = 1;
            quantitySlider.max = 10;
            quantityDisplay.textContent = `${quantity} ${quantity === 1 ? 'Tooth' : 'Teeth'}`;
        }

        // Calculate pricing
        let subtotal = rate.basePrice;
        if (selectedKey !== "preventive" && selectedKey !== "whitening") {
            subtotal = rate.basePrice * parseInt(quantitySlider.value);
        }

        // Apply insurance discount
        let discount = 0;
        const activeInsurance = document.querySelector('input[name="calc-insurance"]:checked').value;
        if (activeInsurance === "partial") {
            discount = 0.3; // 30% coverage
        } else if (activeInsurance === "premium") {
            discount = 0.7; // 70% coverage
        }
        
        const finalPrice = Math.round(subtotal * (1 - discount));

        // Update view
        priceDisplay.textContent = finalPrice.toLocaleString();
        durationDisplay.textContent = rate.duration;
        recoveryDisplay.textContent = rate.recovery;
    }

    // Attach listeners
    treatmentSelect.addEventListener("change", () => {
        quantitySlider.value = 1; // Reset quantity on change
        updateEstimator();
    });
    quantitySlider.addEventListener("input", updateEstimator);
    insuranceRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            // Radio styling toggle
            document.querySelectorAll('.radio-label').forEach(label => {
                label.classList.remove('active-radio');
            });
            e.target.closest('.radio-label').classList.add('active-radio');
            updateEstimator();
        });
    });

    // Cost Estimator Book CTA Linkage
    bookBtn.addEventListener("click", () => {
        const selectedTreatment = treatmentSelect.value;
        let targetValue = "preventive";
        if (selectedTreatment === "whitening" || selectedTreatment === "veneers") {
            targetValue = "cosmetic";
        } else if (selectedTreatment === "invisalign") {
            targetValue = "orthodontics";
        } else if (selectedTreatment === "implant") {
            targetValue = "restorative";
        }

        // Preselect treatment card in step 1 of wizard
        const wizardRadio = document.querySelector(`input[name="book-service"][value="${targetValue}"]`);
        if (wizardRadio) {
            wizardRadio.checked = true;
            wizardRadio.dispatchEvent(new Event("change"));
        }

        // Scroll to Booking Wizard
        document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
    });

    // Initial update
    updateEstimator();
}

/* ==========================================================================
   4. Doctor Detailed Bios Modal Popup
   ========================================================================== */
const doctorsDb = {
    sarah: {
        name: "Dr. Sarah Jenkins, DDS",
        role: "Lead Orthodontist & Structural Specialist",
        avatar: "assets/doctor-sarah.png",
        rating: "4.9/5",
        reviews: "420 Patients Rating",
        bio: "Dr. Sarah Jenkins obtained her DDS from Columbia University College of Dental Medicine. She has spent over 12 years mastering digital orthodontics, computer-aided bite mappings, and premium aesthetic aligner techniques. Dr. Jenkins is passionate about providing non-invasive, comfortable structural transformations for children, teenagers, and adult professionals alike.",
        education: [
            "DDS - Columbia University College of Dental Medicine",
            "Residency in Orthodontics - New York Presbyterian Hospital",
            "Invisalign Diamond Provider Board Certification"
        ],
        hours: "Monday & Wednesday: 8:00 AM - 6:00 PM"
    },
    marcus: {
        name: "Dr. Marcus Vance, DMD",
        role: "Chief Aesthetic Architect",
        avatar: "assets/doctor-marcus.png",
        rating: "5.0/5",
        reviews: "310 Patients Rating",
        bio: "Dr. Marcus Vance graduated magna cum laude from the University of Pennsylvania School of Dental Medicine. As an accredited member of the American Academy of Cosmetic Dentistry (AACD), he specializes in customized ceramic veneer systems, ultra-thin porcelain bonding, and biological laser teeth whitening. Dr. Vance merges medical dental care with high-end facial aesthetics.",
        education: [
            "DMD - University of Pennsylvania School of Dental Medicine",
            "Esthetic Restoration fellowship - Las Vegas Institute (LVI)",
            "Active Member - American Academy of Cosmetic Dentistry (AACD)"
        ],
        hours: "Tuesday, Thursday & Saturday: 9:00 AM - 5:00 PM"
    },
    elena: {
        name: "Dr. Elena Rostova, PhD",
        role: "Senior Dental Surgeon & Implantologist",
        avatar: "assets/doctor-elena.png",
        rating: "4.8/5",
        reviews: "580 Patients Rating",
        bio: "Dr. Elena Rostova brings over 18 years of advanced reconstructive experience. After finishing her clinical doctorate at Harvard Medical School, she completed extensive doctoral work in bone graft engineering and biological tooth replacements. She is certified in IV Conscious Sedation, helping patients with extreme clinical anxiety experience zero stress during dental implant surgeries.",
        education: [
            "PhD & DMD - Harvard School of Dental Medicine",
            "Oral & Maxillofacial Implant Fellowship - Berlin University",
            "Mastership - International Congress of Oral Implantologists (ICOI)"
        ],
        hours: "Monday, Thursday & Friday: 8:00 AM - 7:00 PM"
    }
};

function initDoctorsBioModal() {
    const modal = document.getElementById("bio-modal");
    const closeBtn = document.getElementById("close-bio-modal");
    const bioButtons = document.querySelectorAll(".view-bio-btn");
    const contentTarget = document.getElementById("modal-content-target");

    function openModal(doctorId) {
        const doc = doctorsDb[doctorId];
        if (!doc) return;

        // Build HTML
        contentTarget.innerHTML = `
            <div class="modal-pic-col">
                <img src="${doc.avatar}" alt="${doc.name}">
            </div>
            <div class="modal-info-col">
                <span class="modal-doctor-role">${doc.role}</span>
                <h3 class="modal-doctor-name">${doc.name}</h3>
                
                <div class="doctor-rating" style="margin-bottom: 24px;">
                    <i class="fa-solid fa-star text-gold"></i>
                    <span class="bold">${doc.rating}</span>
                    <span class="text-light">(${doc.reviews})</span>
                </div>

                <p class="modal-bio-text">${doc.bio}</p>

                <h4 class="modal-details-title">Credentials & Affiliations</h4>
                <ul class="modal-bullets">
                    ${doc.education.map(item => `<li><i class="fa-solid fa-circle-check"></i> <span>${item}</span></li>`).join('')}
                </ul>

                <h4 class="modal-details-title">Weekly Clinic Availability</h4>
                <p class="modal-bio-text" style="font-weight: 600; color: var(--color-teal);"><i class="fa-regular fa-clock"></i> ${doc.hours}</p>

                <button class="btn btn-primary btn-block modal-schedule-cta" data-doctor="${doctorId}">Book Appointment With ${doc.name.split(',')[0]}</button>
            </div>
        `;

        modal.classList.add("open");

        // Schedule CTA within Modal Linkage
        contentTarget.querySelector(".modal-schedule-cta").addEventListener("click", (e) => {
            modal.classList.remove("open");
            const docKey = e.target.getAttribute("data-doctor");
            
            // Preselect doctor in wizard
            const docRadio = document.querySelector(`input[name="book-doctor"][value="${docKey}"]`);
            if (docRadio) {
                docRadio.checked = true;
                docRadio.dispatchEvent(new Event("change"));
            }

            // Scroll to wizard
            document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
        });
    }

    bioButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            const docId = e.target.getAttribute("data-doctor");
            openModal(docId);
        });
    });

    closeBtn.addEventListener("click", () => {
        modal.classList.remove("open");
    });

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.classList.remove("open");
        }
    });

    // Schedule cards buttons directly triggers wizard doctor selection
    document.querySelectorAll(".select-doctor-booking-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const docKey = e.target.getAttribute("data-doctor");
            const docRadio = document.querySelector(`input[name="book-doctor"][value="${docKey}"]`);
            if (docRadio) {
                docRadio.checked = true;
                docRadio.dispatchEvent(new Event("change"));
            }
            document.getElementById("booking").scrollIntoView({ behavior: "smooth" });
        });
    });
}

/* ==========================================================================
   5. Step-by-Step Appointment Booking Wizard
   ========================================================================== */
let wizardState = {
    step: 1,
    service: "preventive",
    doctor: "any",
    date: null,
    time: null,
    patientName: "",
    patientPhone: "",
    patientEmail: "",
    patientNotes: ""
};

function initBookingWizard() {
    const panels = document.querySelectorAll(".wizard-panel");
    const stepNodes = document.querySelectorAll(".wizard-step");
    const stepLines = document.querySelectorAll(".wizard-step-line");
    
    const nextButtons = document.querySelectorAll(".wizard-next-btn");
    const prevButtons = document.querySelectorAll(".wizard-prev-btn");
    
    const serviceRadios = document.querySelectorAll('input[name="book-service"]');
    const doctorRadios = document.querySelectorAll('input[name="book-doctor"]');
    
    const calendarTarget = document.getElementById("calendar-days-target");
    const timeSlotsTarget = document.getElementById("time-slots-target");
    const selectedDateLabel = document.getElementById("selected-date-label");
    const nextStep3Btn = document.getElementById("wizard-step3-next");
    
    const wizardForm = document.getElementById("wizard-form");
    const confirmBookingBtn = document.getElementById("confirm-booking-btn");
    const successScreen = document.getElementById("booking-success-target");

    // Dynamic Summary Node Targets
    const sumService = document.getElementById("sum-treatment");
    const sumDoctor = document.getElementById("sum-doctor");
    const sumSchedule = document.getElementById("sum-schedule");

    // Form inputs
    const nameInput = document.getElementById("booking-name");
    const phoneInput = document.getElementById("booking-phone");
    const emailInput = document.getElementById("booking-email");
    const consentInput = document.getElementById("booking-consent");

    // Setup visual calendar day generation (Next 6 days)
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    let calendarDays = [];

    function generateCalendarDates() {
        calendarDays = [];
        let tempDate = new Date();
        
        for (let i = 0; i < 6; i++) {
            // If sunday, skip it since clinic is closed (except emergency triage callback)
            if (tempDate.getDay() === 0) {
                tempDate.setDate(tempDate.getDate() + 1);
            }
            
            calendarDays.push(new Date(tempDate));
            tempDate.setDate(tempDate.getDate() + 1);
        }
        
        renderCalendar();
    }

    function renderCalendar() {
        calendarTarget.innerHTML = "";
        
        calendarDays.forEach((dateObj, index) => {
            const isToday = index === 0;
            const wDay = weekDays[dateObj.getDay()];
            const mDay = dateObj.getDate();
            const activeClass = wizardState.date && wizardState.date.toDateString() === dateObj.toDateString() ? "active-day" : "";

            const dayCard = document.createElement("div");
            dayCard.className = `cal-day-card ${activeClass}`;
            dayCard.innerHTML = `
                <span class="cal-weekday">${isToday ? 'Today' : wDay}</span>
                <span class="cal-monthday">${mDay}</span>
            `;
            
            dayCard.addEventListener("click", () => {
                document.querySelectorAll(".cal-day-card").forEach(c => c.classList.remove("active-day"));
                dayCard.classList.add("active-day");
                
                wizardState.date = dateObj;
                wizardState.time = null; // Reset selected time
                nextStep3Btn.disabled = true; // Lock step 3 next btn until time selected
                
                const dateString = `${months[dateObj.getMonth()]} ${mDay}, ${dateObj.getFullYear()}`;
                selectedDateLabel.textContent = dateString;
                
                renderTimeSlots(dateObj);
            });
            
            calendarTarget.appendChild(dayCard);
        });

        // Pre-select first day
        if (!wizardState.date && calendarDays.length > 0) {
            calendarTarget.children[0].click();
        }
    }

    // Dynamic Time Slot generation with mock random bookings
    const timeSlots = ["9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:30 PM", "2:30 PM", "3:30 PM", "4:30 PM", "5:30 PM"];
    
    function renderTimeSlots(selectedDate) {
        timeSlotsTarget.innerHTML = "";
        
        // Use seed based on day to make random slot bookings consistent for the same day
        const seed = selectedDate.getDate() + selectedDate.getMonth();
        
        timeSlots.forEach((slot, index) => {
            // Simple mock randomization: 3rd, 5th, or slots based on seed are mock booked
            const isBooked = (seed + index) % 3 === 0; 
            const isSelected = wizardState.time === slot;
            const activeClass = isSelected ? "selected-slot" : "";
            
            const slotBtn = document.createElement("button");
            slotBtn.className = `time-slot-btn ${activeClass}`;
            slotBtn.disabled = isBooked;
            slotBtn.textContent = slot;
            
            slotBtn.addEventListener("click", () => {
                document.querySelectorAll(".time-slot-btn").forEach(b => b.classList.remove("selected-slot"));
                slotBtn.classList.add("selected-slot");
                
                wizardState.time = slot;
                nextStep3Btn.disabled = false; // Unlock step 3 navigation
            });
            
            timeSlotsTarget.appendChild(slotBtn);
        });
    }

    // Wizard navigation controls
    function navigateToStep(targetStep) {
        if (targetStep < 1 || targetStep > 4) return;
        
        // Save current step panels
        panels.forEach(p => p.classList.remove("active-panel"));
        document.querySelector(`.wizard-panel[data-panel="${targetStep}"]`).classList.add("active-panel");
        
        // Update header stepper classes
        stepNodes.forEach((node, idx) => {
            const stepNum = idx + 1;
            node.classList.remove("active-step", "completed-step");
            
            if (stepNum === targetStep) {
                node.classList.add("active-step");
            } else if (stepNum < targetStep) {
                node.classList.add("completed-step");
            }
        });

        // Update stepper connectors
        stepLines.forEach((line, idx) => {
            const lineNum = idx + 1;
            line.classList.remove("completed-line");
            if (lineNum < targetStep) {
                line.classList.add("completed-line");
            }
        });

        wizardState.step = targetStep;
        
        // Run specific code for Step 4 summary preparation
        if (targetStep === 4) {
            updateStep4Summary();
        }
    }

    function updateStep4Summary() {
        // Services formatting
        const serviceMap = {
            preventive: "Preventive Dentistry Cleanings",
            cosmetic: "Cosmetic Veneers / Teeth Whitening",
            orthodontics: "Invisalign & Structural Aligners",
            restorative: "Dental Implants & Biological Surgery"
        };
        sumService.textContent = serviceMap[wizardState.service];

        // Doctors formatting
        const doctorMap = {
            any: "First Available Dentist",
            sarah: "Dr. Sarah Jenkins, DDS",
            marcus: "Dr. Marcus Vance, DMD",
            elena: "Dr. Elena Rostova, PhD"
        };
        sumDoctor.textContent = doctorMap[wizardState.doctor];

        // Date formatting
        if (wizardState.date && wizardState.time) {
            const d = wizardState.date;
            sumSchedule.textContent = `${weekDays[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()} @ ${wizardState.time}`;
        } else {
            sumSchedule.textContent = "Click Back to Select Date";
        }
        
        validateWizardForm(); // Validate initially in step 4
    }

    // Step navigation listeners
    nextButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            navigateToStep(wizardState.step + 1);
        });
    });

    prevButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            navigateToStep(wizardState.step - 1);
        });
    });

    // Option state capture
    serviceRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            wizardState.service = e.target.value;
            // Visual card style toggle
            document.querySelectorAll('.wizard-option-card').forEach(card => {
                card.querySelector('.option-content').style.borderColor = 'rgba(15, 23, 42, 0.08)';
            });
        });
    });

    doctorRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            wizardState.doctor = e.target.value;
            // Visual card style toggle
            document.querySelectorAll('.wizard-doc-card').forEach(card => {
                card.querySelector('.doc-card-content').style.borderColor = 'rgba(15, 23, 42, 0.08)';
            });
        });
    });

    // Real-time input checking for step 4 Patient form
    const validators = {
        name: (val) => val.trim().length >= 3 ? "" : "Full patient name must be at least 3 characters.",
        phone: (val) => /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/.test(val.trim()) && val.trim().length >= 8 ? "" : "Please provide a valid contact phone number.",
        email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? "" : "Provide a valid email address.",
        consent: (checked) => checked ? "" : "Required consent to proceed."
    };

    function validateField(inputEl, validatorFunc, errorElId) {
        const errorEl = document.getElementById(errorElId);
        const value = inputEl.type === 'checkbox' ? inputEl.checked : inputEl.value;
        const errMsg = validatorFunc(value);
        
        if (errMsg) {
            inputEl.classList.add("input-error");
            inputEl.classList.remove("input-valid");
            errorEl.textContent = errMsg;
            errorEl.style.display = "block";
            return false;
        } else {
            inputEl.classList.remove("input-error");
            inputEl.classList.add("input-valid");
            errorEl.textContent = "";
            errorEl.style.display = "none";
            return true;
        }
    }

    function validateWizardForm() {
        const isNameValid = validateField(nameInput, validators.name, "err-booking-name");
        const isPhoneValid = validateField(phoneInput, validators.phone, "err-booking-phone");
        const isEmailValid = validateField(emailInput, validators.email, "err-booking-email");
        const isConsentValid = validateField(consentInput, validators.consent, "err-booking-consent");

        const isValid = isNameValid && isPhoneValid && isEmailValid && isConsentValid;
        confirmBookingBtn.disabled = !isValid;
        return isValid;
    }

    // Attach form listeners
    [nameInput, phoneInput, emailInput].forEach(input => {
        input.addEventListener("input", validateWizardForm);
        input.addEventListener("blur", validateWizardForm);
    });
    consentInput.addEventListener("change", validateWizardForm);

    // Submission handler
    wizardForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        if (!validateWizardForm()) return;

        // Show mock loading spinner inside button
        confirmBookingBtn.disabled = true;
        confirmBookingBtn.innerHTML = `Booking Seat... <i class="fa-solid fa-spinner fa-spin"></i>`;
        
        setTimeout(() => {
            // Generate simulated ticket receipt
            const bookingId = `PT-${Math.floor(100000 + Math.random() * 900000)}`;
            const patientName = nameInput.value;
            const d = wizardState.date;
            const dateStr = `${weekDays[d.getDay()]}, ${months[d.getMonth()]} ${d.getDate()} @ ${wizardState.time}`;
            
            const serviceMap = {
                preventive: "Preventive Hygiene",
                cosmetic: "Cosmetic Restoration",
                orthodontics: "Invisalign Aligner Check",
                restorative: "Dental Implant Surgery"
            };
            const doctorMap = {
                any: "Standby Clinical Team",
                sarah: "Dr. Sarah Jenkins, DDS",
                marcus: "Dr. Marcus Vance, DMD",
                elena: "Dr. Elena Rostova, PhD"
            };

            // Build Success Screen
            successScreen.innerHTML = `
                <div class="success-icon-wrapper">
                    <i class="fa-solid fa-circle-check animate-bounce"></i>
                </div>
                <h3 class="success-title">Appointment Confirmed!</h3>
                <p class="success-desc">Congratulations, <span class="bold">${patientName}</span>. Your dental chair has been secured. We have sent a confirmation email & digital calendar invite to <span class="text-teal bold">${emailInput.value}</span>.</p>
                
                <div class="ticket-receipt-card">
                    <h4 class="ticket-header-title">Clinical Appointment Pass</h4>
                    <div class="ticket-details-grid">
                        <div class="ticket-item">
                            <span class="ticket-label">Appointment ID</span>
                            <span class="ticket-val text-teal">${bookingId}</span>
                        </div>
                        <div class="ticket-item">
                            <span class="ticket-label">Patient Name</span>
                            <span class="ticket-val">${patientName}</span>
                        </div>
                        <div class="ticket-dotted-line"></div>
                        <div class="ticket-item">
                            <span class="ticket-label">Treatment Category</span>
                            <span class="ticket-val">${serviceMap[wizardState.service]}</span>
                        </div>
                        <div class="ticket-item">
                            <span class="ticket-label">Assigned Specialist</span>
                            <span class="ticket-val">${doctorMap[wizardState.doctor]}</span>
                        </div>
                        <div class="ticket-dotted-line"></div>
                        <div class="ticket-item col-span-2">
                            <span class="ticket-label">Confirmed Schedule Time</span>
                            <span class="ticket-val text-teal">${dateStr}</span>
                        </div>
                    </div>
                </div>

                <button class="btn btn-primary" id="wizard-restart-btn">Book Another Appointment</button>
            `;

            successScreen.classList.add("active-success");

            // Reset restart listener
            document.getElementById("wizard-restart-btn").addEventListener("click", () => {
                // Reset form and wizard state
                wizardForm.reset();
                nameInput.classList.remove("input-valid");
                phoneInput.classList.remove("input-valid");
                emailInput.classList.remove("input-valid");
                consentInput.classList.remove("input-valid");
                
                wizardState = {
                    step: 1,
                    service: "preventive",
                    doctor: "any",
                    date: null,
                    time: null,
                    patientName: "",
                    patientPhone: "",
                    patientEmail: "",
                    patientNotes: ""
                };
                
                confirmBookingBtn.innerHTML = `Confirm & Book Appointment <i class="fa-solid fa-circle-check"></i>`;
                successScreen.classList.remove("active-success");
                generateCalendarDates();
                navigateToStep(1);
            });

        }, 1500);
    });

    // Initialize calendar on start
    generateCalendarDates();
}

/* ==========================================================================
   6. Contact Forms Suite Operations (General Inquiry + Emergency Callback)
   ========================================================================== */
function initContactForms() {
    // A. General Inquiry form elements
    const inquiryForm = document.getElementById("general-inquiry-form");
    const inquiryName = document.getElementById("inquiry-name");
    const inquiryEmail = document.getElementById("inquiry-email");
    const inquiryPhone = document.getElementById("inquiry-phone");
    const inquiryMessage = document.getElementById("inquiry-message");
    const inquiryConsent = document.getElementById("inquiry-consent");
    const inquirySubmitBtn = document.getElementById("inquiry-submit-btn");
    const inquiryCharCount = document.getElementById("inquiry-char-count");
    const inquirySuccessPanel = document.getElementById("inquiry-success-panel");
    const inquiryResetBtn = document.getElementById("inquiry-reset-btn");

    // Real-time Textarea counter
    inquiryMessage.addEventListener("input", () => {
        const count = inquiryMessage.value.length;
        inquiryCharCount.textContent = count;
        if (count > 500) {
            inquiryMessage.value = inquiryMessage.value.substring(0, 500);
            inquiryCharCount.textContent = 500;
        }
    });

    const inquiryValidators = {
        name: (val) => val.trim().length >= 3 ? "" : "Please provide your full name (minimum 3 characters).",
        email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? "" : "A valid email is required.",
        message: (val) => val.trim().length >= 10 ? "" : "Message must be at least 10 characters.",
        consent: (checked) => checked ? "" : "You must acknowledge clinical privacy."
    };

    function validateInquiryForm() {
        const errName = document.getElementById("err-inquiry-name");
        const errEmail = document.getElementById("err-inquiry-email");
        const errMsg = document.getElementById("err-inquiry-message");
        const errConsent = document.getElementById("err-inquiry-consent");

        // Checks
        const isNameValid = checkField(inquiryName, inquiryValidators.name, errName);
        const isEmailValid = checkField(inquiryEmail, inquiryValidators.email, errEmail);
        const isMsgValid = checkField(inquiryMessage, inquiryValidators.message, errMsg);
        const isConsentValid = checkField(inquiryConsent, inquiryValidators.consent, errConsent);

        const isValid = isNameValid && isEmailValid && isMsgValid && isConsentValid;
        inquirySubmitBtn.disabled = !isValid;
        return isValid;
    }

    function checkField(inputEl, validatorFunc, errorEl) {
        const val = inputEl.type === 'checkbox' ? inputEl.checked : inputEl.value;
        const msg = validatorFunc(val);
        if (msg) {
            inputEl.classList.add("input-error");
            inputEl.classList.remove("input-valid");
            errorEl.textContent = msg;
            errorEl.style.display = "block";
            return false;
        } else {
            inputEl.classList.remove("input-error");
            inputEl.classList.add("input-valid");
            errorEl.textContent = "";
            errorEl.style.display = "none";
            return true;
        }
    }

    // Attach listeners
    [inquiryName, inquiryEmail, inquiryMessage].forEach(input => {
        input.addEventListener("input", validateInquiryForm);
        input.addEventListener("blur", validateInquiryForm);
    });
    inquiryConsent.addEventListener("change", validateInquiryForm);

    inquiryForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateInquiryForm()) return;

        // Visual loading spinner simulation
        inquirySubmitBtn.classList.add("btn-loading");
        
        setTimeout(() => {
            inquirySubmitBtn.classList.remove("btn-loading");
            
            // Pop success screen
            document.getElementById("inquiry-success-name").textContent = inquiryName.value;
            document.getElementById("inquiry-success-email").textContent = inquiryEmail.value;
            
            inquirySuccessPanel.classList.add("panel-active");
        }, 1800);
    });

    inquiryResetBtn.addEventListener("click", () => {
        inquiryForm.reset();
        inquiryCharCount.textContent = 0;
        inquirySuccessPanel.classList.remove("panel-active");
        
        // Reset valid borders
        [inquiryName, inquiryEmail, inquiryPhone, inquiryMessage, inquiryConsent].forEach(el => {
            el.classList.remove("input-valid", "input-error");
        });
        inquirySubmitBtn.disabled = true;
    });


    // B. Emergency 15-Minute Callback Form elements
    const emergencyForm = document.getElementById("emergency-callback-form");
    const emergencyName = document.getElementById("emergency-name");
    const emergencyPhone = document.getElementById("emergency-phone");
    const emergencySubmitBtn = document.getElementById("emergency-submit-btn");
    const clockPanel = document.getElementById("emergency-clock-panel");
    const cancelCallbackBtn = document.getElementById("emergency-cancel-btn");
    
    // Countdown clock elements
    const minutesDisplay = document.getElementById("countdown-minutes");
    const secondsDisplay = document.getElementById("countdown-seconds");
    const countdownBar = document.getElementById("countdown-bar");

    let timerInterval = null;
    const totalTimeSeconds = 15 * 60; // 15 mins

    const emergencyValidators = {
        name: (val) => val.trim().length >= 2 ? "" : "Patient name is required.",
        phone: (val) => /^[+]*[(]{0,1}[0-9]{1,4}[)]{0,1}[-\s\./0-9]*$/.test(val.trim()) && val.trim().length >= 8 ? "" : "Provide a valid phone number for emergency contact."
    };

    function validateEmergencyForm() {
        const errName = document.getElementById("err-emergency-name");
        const errPhone = document.getElementById("err-emergency-phone");
        
        const isNameValid = checkField(emergencyName, emergencyValidators.name, errName);
        const isPhoneValid = checkField(emergencyPhone, emergencyValidators.phone, errPhone);

        const isValid = isNameValid && isPhoneValid;
        emergencySubmitBtn.disabled = !isValid;
        return isValid;
    }

    [emergencyName, emergencyPhone].forEach(input => {
        input.addEventListener("input", validateEmergencyForm);
        input.addEventListener("blur", validateEmergencyForm);
    });

    emergencyForm.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!validateEmergencyForm()) return;

        emergencySubmitBtn.classList.add("btn-loading");

        setTimeout(() => {
            emergencySubmitBtn.classList.remove("btn-loading");
            
            // Capture callback variables
            const phoneVal = emergencyPhone.value;
            const severityLevel = document.querySelector('input[name="emergency-severity"]:checked').value;
            
            // Route triage dentist dynamically
            let docName = "Dr. Elena Rostova, PhD"; // Default implant/surgery senior
            if (severityLevel === "low") {
                docName = "Dr. Sarah Jenkins, DDS";
            } else if (severityLevel === "moderate") {
                docName = "Dr. Marcus Vance, DMD";
            }

            document.getElementById("assigned-triage-doctor").textContent = docName;
            document.getElementById("callback-phone-display").textContent = phoneVal;

            // Trigger countdown clock
            clockPanel.classList.add("active-clock");
            startEmergencyCountdown();
        }, 1200);
    });

    function startEmergencyCountdown() {
        clearInterval(timerInterval);
        let timeLeft = totalTimeSeconds;
        
        // Reset circular SVG bar
        countdownBar.style.strokeDashoffset = 0;

        timerInterval = setInterval(() => {
            timeLeft--;

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                minutesDisplay.textContent = "00";
                secondsDisplay.textContent = "00";
                countdownBar.style.strokeDashoffset = 283;
                return;
            }

            const mins = Math.floor(timeLeft / 60);
            const secs = timeLeft % 60;

            minutesDisplay.textContent = mins < 10 ? `0${mins}` : mins;
            secondsDisplay.textContent = secs < 10 ? `0${secs}` : secs;

            // Animate SVG circle bar
            const offset = 283 - (timeLeft / totalTimeSeconds) * 283;
            countdownBar.style.strokeDashoffset = offset;

        }, 1000);
    }

    cancelCallbackBtn.addEventListener("click", () => {
        clearInterval(timerInterval);
        clockPanel.classList.remove("active-clock");
        emergencyForm.reset();
        
        [emergencyName, emergencyPhone].forEach(el => {
            el.classList.remove("input-valid", "input-error");
        });
        emergencySubmitBtn.disabled = true;
    });

    // C. Dynamic Clinic Working Indicator Status Bar
    function checkClinicWorkingStatus() {
        const indicatorText = document.getElementById("clinic-indicator-text");
        const indicatorCircle = document.getElementById("clinic-indicator-circle");
        const heroTimeText = document.getElementById("hero-status-time");

        const now = new Date();
        const day = now.getDay(); // 0: Sun, 1: Mon, ... 6: Sat
        const hour = now.getHours();

        let isOpen = false;

        if (day >= 1 && day <= 5) {
            // Weekday: 8 AM (8) to 7 PM (19)
            if (hour >= 8 && hour < 19) isOpen = true;
        } else if (day === 6) {
            // Sat: 9 AM (9) to 4 PM (16)
            if (hour >= 9 && hour < 16) isOpen = true;
        }

        if (isOpen) {
            indicatorCircle.className = "status-indicator-light open-indicator";
            indicatorText.textContent = "WE ARE OPEN NOW";
            if (heroTimeText) {
                heroTimeText.innerHTML = `8:00 AM - 7:00 PM <span class="badge-success-glow">Open</span>`;
            }
        } else {
            indicatorCircle.className = "status-indicator-light closed-indicator";
            indicatorText.textContent = "CLOSED (TRIAGE LINE ACTIVE)";
            if (heroTimeText) {
                heroTimeText.innerHTML = `Mon-Fri: 8:00 AM - 7:00 PM <span class="badge-closed-glow">Closed</span>`;
            }
        }
    }

    checkClinicWorkingStatus();
    setInterval(checkClinicWorkingStatus, 60000); // Check every minute


    // D. Map directions helper
    const directionsBtn = document.getElementById("map-directions-btn");
    directionsBtn.addEventListener("click", () => {
        alert("Simulating Google Maps Navigation directions: Loading your current GPS location and routing to 72 Ocean Breeze Plaza, Suite 400, Miami, FL. Estimated drive: 12 minutes.");
    });


    // E. Footer Newsletter form toast simulation
    const newsletterForm = document.getElementById("newsletter-form");
    const newsletterInput = document.getElementById("newsletter-email");
    const newsletterStatus = document.getElementById("newsletter-status");

    newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailVal = newsletterInput.value.trim();

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
            newsletterStatus.style.color = "var(--color-danger)";
            newsletterStatus.textContent = "Please enter a valid email address.";
            return;
        }

        newsletterStatus.style.color = "var(--color-teal)";
        newsletterStatus.innerHTML = `<i class="fa-solid fa-circle-check"></i> Subscribed! Thank you for joining our Smile Club.`;
        newsletterInput.value = "";
        
        setTimeout(() => {
            newsletterStatus.textContent = "";
        }, 4000);
    });

    // F. Treatment jump links from footer
    document.querySelectorAll('[data-jump-treatment]').forEach(link => {
        link.addEventListener("click", (e) => {
            const treat = e.target.getAttribute("data-jump-treatment");
            const selectEl = document.getElementById("calc-treatment");
            if (selectEl) {
                selectEl.value = treat;
                selectEl.dispatchEvent(new Event("change"));
                document.getElementById("estimator").scrollIntoView({ behavior: "smooth" });
            }
        });
    });
}

/* ==========================================================================
   7. Accordion FAQ Animation Actions
   ========================================================================== */
function initFAQAccordion() {
    const accordions = document.querySelectorAll(".faq-accordion");

    accordions.forEach(acc => {
        const toggle = acc.querySelector(".faq-toggle");
        const content = acc.querySelector(".faq-content");

        toggle.addEventListener("click", () => {
            const isOpen = acc.classList.contains("open-faq");

            // Close all other FAQs for clean visual focus
            accordions.forEach(item => {
                item.classList.remove("open-faq");
                item.querySelector(".faq-content").style.maxHeight = null;
            });

            if (!isOpen) {
                acc.classList.add("open-faq");
                content.style.maxHeight = content.scrollHeight + "px";
            }
        });
    });
}
