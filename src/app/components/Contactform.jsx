"use client";
import { useState, useEffect, useRef } from "react";
import { FaUser } from "react-icons/fa";
import { motion } from "framer-motion";
import { CalendarDays, Clock3 } from "lucide-react";
import InternationalPhoneInput, {
  getInternationalPhoneValue,
  isValidInternationalPhone,
} from "./InternationalPhoneInput";

export default function ContactForm({
  onClose,
  title = "Talk to an Expert",
  eventDetails,
}) {
  const isEvent = Boolean(eventDetails);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ fullName: "", phone: "" });
  const [showPopup, setShowPopup] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [recaptchaLoaded, setRecaptchaLoaded] = useState(false);
  const [recaptchaToken, setRecaptchaToken] = useState("");
  const [isLocalDevelopment, setIsLocalDevelopment] = useState(false);
  const recaptchaRef = useRef(null);
  const widgetIdRef = useRef(null);
  const submittingRef = useRef(false);
  const mountedRef = useRef(false);
  const closeTimerRef = useRef(null);
  const dialogRef = useRef(null);
  const submissionHistoryRef = useRef({ count: 0, time: 0 });
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;
  const hasValidFields = Boolean(
    formData.fullName.trim() &&
    formData.fullName.trim().length <= 200 &&
    isValidInternationalPhone(formData.phone)
  );
  const verificationEligible = hasValidFields && !isLocalDevelopment && !showPopup;
  const verificationEligibleRef = useRef(false);

  const handleClose = () => {
    if (onClose && typeof onClose === 'function') {
      onClose();
    }
  };

  useEffect(() => {
    mountedRef.current = true;

    try {
      submissionHistoryRef.current = {
        count: Number(localStorage.getItem("formSubmissionCount")) || 0,
        time: Number(localStorage.getItem("lastSubmissionTime")) || 0,
      };
    } catch {
      // Browser storage restrictions must not prevent a CRM submission.
    }

    setIsLocalDevelopment(
      process.env.NODE_ENV === "development" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)
    );

    return () => {
      mountedRef.current = false;
      window.clearTimeout(closeTimerRef.current);
      if (widgetIdRef.current !== null) {
        try {
          window.grecaptcha?.reset(widgetIdRef.current);
        } catch {
          // The widget may already have been removed when the modal closes.
        }
      }
    };
  }, []);

  useEffect(() => {
    verificationEligibleRef.current = verificationEligible;
    if (!verificationEligible) {
      setRecaptchaLoaded(false);
      setRecaptchaToken("");
      if (widgetIdRef.current !== null && !showPopup) {
        try {
          window.grecaptcha?.reset(widgetIdRef.current);
        } catch {
          // The success view may already have removed this widget.
        }
      }
      return;
    }

    let readinessTimer;
    let script;
    let attempts = 0;
    let cancelled = false;

    const loadingFailed = () => {
      window.clearTimeout(readinessTimer);
      if (cancelled || !mountedRef.current) return;
      setRecaptchaLoaded(false);
      setRecaptchaToken("");
      setErrorMessage(
        "Verification could not load. Please check your connection and refresh the page."
      );
    };

    const renderWhenReady = () => {
      if (cancelled || !mountedRef.current) return;

      // api.js can finish loading before the widget API is ready.
      if (typeof window.grecaptcha?.render !== "function") {
        if (attempts++ < 150) {
          readinessTimer = window.setTimeout(renderWhenReady, 100);
        } else {
          loadingFailed();
        }
        return;
      }

      try {
        if (widgetIdRef.current === null) {
          widgetIdRef.current = window.grecaptcha.render(recaptchaRef.current, {
            sitekey: siteKey,
            theme: isEvent ? "light" : "dark",
            size: isEvent ? "compact" : "normal",
            callback: (token) => {
              if (!mountedRef.current || !verificationEligibleRef.current) return;
              setRecaptchaToken(token);
              setErrorMessage("");
            },
            "expired-callback": () => {
              if (!mountedRef.current || !verificationEligibleRef.current || submittingRef.current) return;
              setRecaptchaToken("");
              setErrorMessage("Verification expired. Please verify again.");
            },
            "error-callback": () => {
              if (!mountedRef.current || !verificationEligibleRef.current || submittingRef.current) return;
              setRecaptchaToken("");
              setErrorMessage("Verification failed. Please check your connection and try again.");
            },
          });
        }
        setRecaptchaLoaded(true);
      } catch {
        loadingFailed();
      }
    };

    if (!siteKey) {
      setErrorMessage("Verification is temporarily unavailable. Please contact us directly.");
    } else {
      // Share the existing script, but keep this form's widget and token separate.
      script = document.querySelector('script[src^="https://www.google.com/recaptcha/api.js"]');
      if (!script && typeof window.grecaptcha?.render !== "function") {
        script = document.createElement("script");
        script.src = "https://www.google.com/recaptcha/api.js";
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script?.addEventListener("error", loadingFailed);
      renderWhenReady();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(readinessTimer);
      script?.removeEventListener("error", loadingFailed);
    };
  }, [siteKey, verificationEligible, showPopup, isEvent]);

  useEffect(() => {
    const previousFocus = document.activeElement;
    dialogRef.current?.querySelector("button")?.focus({ preventScroll: true });

    const handleDialogKey = (event) => {
      if (event.key === "Escape") {
        onClose?.();
        return;
      }
      if (event.key !== "Tab") return;

      const controls = [...(dialogRef.current?.querySelectorAll(
        'button:not(:disabled), input:not(:disabled):not([type="hidden"]), a[href], iframe, [tabindex="0"]'
      ) || [])];
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", handleDialogKey);
    return () => {
      document.removeEventListener("keydown", handleDialogKey);
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
    setErrorMessage("");
  };

  const validateForm = () => {
    if (!formData.fullName.trim() || !formData.phone) {
      setErrorMessage("Please fill in all fields");
      return false;
    }

    if (formData.fullName.trim().length > 200) {
      setErrorMessage("Please enter a name of 200 characters or fewer.");
      return false;
    }

    if (!isValidInternationalPhone(formData.phone)) {
      setErrorMessage("Please enter a valid international phone number");
      return false;
    }

    const now = Date.now();
    const history = submissionHistoryRef.current;
    const hoursPassed = (now - history.time) / (1000 * 60 * 60);

    if (hoursPassed >= 24) {
      submissionHistoryRef.current = { count: 0, time: 0 };
    } else if (history.count >= 3) {
      setErrorMessage(
        "You have reached the maximum submission limit. Try again after 24 hours."
      );
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setErrorMessage("");

    if (!validateForm()) return;

    if (!isLocalDevelopment && (!recaptchaLoaded || !recaptchaToken)) {
      setErrorMessage("Please complete the verification before submitting.");
      return;
    }

    submittingRef.current = true;
    setIsLoading(true);

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          phone: getInternationalPhoneValue(formData.phone),
          ...(isEvent ? { leadContext: "homepage-event" } : {}),
          ...(isLocalDevelopment
            ? { formType: "contact-modal" }
            : { recaptchaToken }),
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok || data?.success !== true) {
        throw new Error(data?.message || "Unable to submit your request. Please try again.");
      }

      if (!mountedRef.current) return;

      setFormData({ fullName: "", phone: "" });
      setShowPopup(true);
      const history = {
        count: submissionHistoryRef.current.count + 1,
        time: Date.now(),
      };
      submissionHistoryRef.current = history;
      try {
        localStorage.setItem("formSubmissionCount", history.count.toString());
        localStorage.setItem("lastSubmissionTime", history.time.toString());
      } catch {
        // The lead was accepted even if browser storage is unavailable.
      }

      closeTimerRef.current = window.setTimeout(() => onClose?.(), 2000);
      try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: "lead_form" });
        window.dataLayer.push({
          event: "form_submission_success",
          form_name: isEvent ? "homepage_event_popup" : "contact_us_form",
          lead_source: isEvent ? "dholera_events" : "website_form",
        });
      } catch {
        // Analytics must not change the outcome of a successful submission.
      }
    } catch (error) {
      console.error("Form submission error:", error);
      if (mountedRef.current) {
        setErrorMessage(error.message || "Error submitting form. Please try again.");
      }
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) {
        setIsLoading(false);
        setRecaptchaToken("");
        if (widgetIdRef.current !== null) {
          try {
            window.grecaptcha?.reset(widgetIdRef.current);
          } catch {
            setRecaptchaLoaded(false);
          }
        }
      }
    }
  };

  return (
    <div
      className="fixed inset-0 flex justify-center items-start overflow-y-auto overscroll-contain bg-black bg-opacity-50 p-4 z-[1000]"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-form-title"
    >
      <motion.div
        ref={dialogRef}
        id="contact-form-container"
        initial={{ scale: 0.9, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 50 }}
        className={isEvent
          ? "relative my-auto w-full max-w-[380px] rounded-[20px] border-[3px] border-white bg-white text-[#162033] shadow-2xl"
          : "my-auto bg-[#051A3A] text-[#FDFCFA] p-8 rounded-xl shadow-2xl border border-[#F6C343] max-w-md w-full relative"}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleClose();
          }}
          className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full text-[#FDFCFA]/80 hover:text-[#F6C343] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6C343]"
          aria-label="Close form"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={isEvent
            ? "rounded-t-[16px] bg-[#062a51] px-5 pb-7 pt-6 sm:px-6"
            : "text-center mb-6"}
        >
          <h2
            id="contact-form-title"
            className={isEvent
              ? "pr-10 text-[28px] font-extrabold leading-[1.12] tracking-tight text-white sm:text-[32px]"
              : "text-xl md:text-3xl font-bold text-white mb-2"}
          >
            {title}
          </h2>
          {isEvent && (
            <>
              <div aria-hidden="true" className="mb-5 mt-4 h-2 w-[92px] rounded-full bg-[#ffe600]" />
              <div className="space-y-3 text-[clamp(0.75rem,3.5vw,0.875rem)] font-bold leading-6 text-white">
                <div className="flex items-center gap-2 sm:gap-3">
                  <CalendarDays aria-hidden="true" className="h-5 w-5 shrink-0 text-[#ffe600] sm:h-6 sm:w-6" />
                  <p className="flex flex-nowrap items-center gap-x-1 whitespace-nowrap sm:gap-x-2">
                    <time dateTime={eventDetails.dateTime}>{eventDetails.date}</time>
                    <span aria-hidden="true">|</span>
                    <span>{eventDetails.location}</span>
                  </p>
                </div>
                <p className="flex items-center gap-2 whitespace-nowrap sm:gap-3">
                  <Clock3 aria-hidden="true" className="h-5 w-5 shrink-0 text-[#ffe600] sm:h-6 sm:w-6" />
                  <span>{eventDetails.time} IST</span>
                </p>
              </div>
            </>
          )}
        </motion.div>

        {showPopup ? (
          <div role="status" className={`text-center py-8 ${isEvent ? "px-6" : ""}`}>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="mb-4 inline-block"
            >
              <div className="w-16 h-16 bg-[#F6C343] rounded-full flex items-center justify-center mx-auto">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-10 w-10 text-[#051A3A]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </motion.div>
            <h3 className={`text-2xl font-bold mb-2 ${isEvent ? "text-[#051A3A]" : "text-white"}`}>Thank You!</h3>
            <p className={isEvent ? "text-[#526071]" : "text-[#FDFCFA]/80"}>
              {isEvent
                ? "Your consultation request has been submitted. Our team will contact you to confirm your slot."
                : "Your request has been submitted successfully. We'll contact you shortly."}
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            aria-label={isEvent ? "Event consultation booking" : "Expert callback request"}
            aria-busy={isLoading}
            className={isEvent ? "space-y-3.5 px-5 py-5 sm:px-6" : "space-y-5"}
          >
            {errorMessage && (
              <div role="alert" className={`rounded-lg border border-[#B42318] p-3 text-sm ${isEvent ? "bg-[#B42318]/10 text-[#B42318]" : "bg-[#B42318]/15 text-[#FDFCFA]"}`}>
                {errorMessage}
              </div>
            )}

            <div className="relative">
              <FaUser className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#6C7484]" />
              <label htmlFor={isEvent ? "event-popup-name" : "contact-full-name"} className="sr-only">Full name</label>
              <input
                id={isEvent ? "event-popup-name" : "contact-full-name"}
                name="fullName"
                placeholder="Full Name"
                value={formData.fullName}
                onChange={handleChange}
                required
                maxLength={200}
                autoComplete="name"
                disabled={isLoading}
                className={`w-full rounded-lg border bg-[#FDFCFA] p-4 pl-12 text-[#162033] placeholder:text-[#6C7484] focus:outline-none focus:ring-2 focus:ring-[#F6C343] ${isEvent ? "h-[54px] border-[#b8bcc3] shadow-sm" : "border-[#2B364D]"}`}
              />
            </div>

            <div className="relative">
              <label htmlFor={isEvent ? "event-popup-phone" : "phone"} className="sr-only">Phone number</label>
              <InternationalPhoneInput
                value={formData.phone}
                onChange={(phone) => {
                  setFormData((prevData) => ({ ...prevData, phone }));
                  setErrorMessage("");
                }}
                inputProps={{
                  id: isEvent ? "event-popup-phone" : "phone",
                  name: "phone",
                  placeholder: "Phone Number",
                  disabled: isLoading,
                }}
                inputClass={isEvent ? "!w-full !h-[54px] !rounded-lg !border !border-[#b8bcc3] !bg-[#FDFCFA] !py-3 !pl-14 !pr-4 !text-base !text-[#162033] !shadow-sm focus:!outline-none focus:!ring-2 focus:!ring-[#F6C343]" : undefined}
                buttonClass={isEvent ? "!rounded-l-lg !border-[#b8bcc3] !bg-[#FDFCFA] hover:!bg-[#FDFCFA]" : undefined}
              />
            </div>

            <div
              className={verificationEligible ? "flex justify-center" : "hidden"}
              aria-hidden={!verificationEligible}
            >
              <div ref={recaptchaRef}></div>
            </div>

            <button
              id={isEvent ? "homepage-event-consultation-btn" : "common-popup-callback-btn"}
              type="submit"
              disabled={isLoading || (verificationEligible && !recaptchaLoaded)}
              className={`w-full py-3 px-6 text-[#051A3A] rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#051A3A] focus-visible:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed ${isEvent ? "min-h-[54px] bg-[#ffc438] hover:bg-[#efb52a] font-bold" : "bg-[#F6C343] hover:bg-[#FDFCFA] shadow-lg hover:shadow-[#F6C343]/20 font-semibold"}`}
            >
              {isLoading
                ? "Submitting..."
                : verificationEligible && !recaptchaLoaded
                  ? "Loading verification..."
                  : isEvent ? "Book Your Consultation" : "Get a Call Back"}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
