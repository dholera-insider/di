"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CheckCircle2, LoaderCircle } from "lucide-react";
import Link from "next/link";
import InternationalPhoneInput, {
  getInternationalPhoneValue,
  isValidInternationalPhone,
} from "@/app/components/InternationalPhoneInput";

export default function EventRegistration() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [verificationStarted, setVerificationStarted] = useState(false);
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const captchaContainer = useRef(null);
  const widgetId = useRef(null);
  const submitting = useRef(false);
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  useEffect(() => {
    if (!verificationStarted || submitted) return;
    if (!siteKey) {
      setError("Verification is temporarily unavailable. Please contact us directly.");
      return;
    }

    let cancelled = false;
    let timer;
    let attempts = 0;
    let script = document.querySelector(
      'script[src^="https://www.google.com/recaptcha/api.js"]',
    );

    const loadingFailed = () => {
      window.clearTimeout(timer);
      if (!cancelled) {
        setError("Verification could not load. Please refresh and try again.");
      }
    };

    const renderWhenReady = () => {
      if (cancelled) return;
      if (typeof window.grecaptcha?.render !== "function") {
        if (attempts++ < 150) {
          timer = window.setTimeout(renderWhenReady, 100);
        } else {
          loadingFailed();
        }
        return;
      }

      try {
        if (widgetId.current === null && captchaContainer.current) {
          widgetId.current = window.grecaptcha.render(captchaContainer.current, {
            sitekey: siteKey,
            size: "compact",
            callback: (value) => {
              if (!cancelled) {
                setToken(value);
                setError("");
              }
            },
            "expired-callback": () => {
              if (!cancelled) setToken("");
            },
            "error-callback": () => {
              if (!cancelled) {
                setToken("");
                setError("Verification failed. Please refresh and try again.");
              }
            },
          });
        }
      } catch {
        loadingFailed();
      }
    };

    // Reuse the site's CAPTCHA script while keeping this widget independent.
    if (!script && typeof window.grecaptcha?.render !== "function") {
      script = document.createElement("script");
      script.src = "https://www.google.com/recaptcha/api.js";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script?.addEventListener("error", loadingFailed);
    renderWhenReady();

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      script?.removeEventListener("error", loadingFailed);
      if (widgetId.current !== null) {
        try {
          window.grecaptcha?.reset(widgetId.current);
        } catch {
          // Navigation can remove the widget before its cleanup runs.
        }
      }
    };
  }, [verificationStarted, siteKey, submitted]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current || submitted) return;
    setError("");
    setVerificationStarted(true);

    if (!fullName.trim() || !isValidInternationalPhone(phone)) {
      setError("Please enter your full name and a valid international phone number.");
      return;
    }
    if (!siteKey || !token) {
      setError(siteKey
        ? "Please complete the verification before registering."
        : "Verification is temporarily unavailable. Please contact us directly.");
      return;
    }

    submitting.current = true;
    setPending(true);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 35000);

    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: getInternationalPhoneValue(phone),
          recaptchaToken: token,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || data?.success !== true) {
        throw new Error(data?.message || "Unable to register right now. Please try again.");
      }

      setSubmitted(true);
      setFullName("");
      setPhone("");
      try {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({
          event: "lead_form",
          form_name: "dholera_event_registration",
          lead_source: "dholera_events",
        });
      } catch {
        // A tracking error must not change a successful submission.
      }
    } catch (submissionError) {
      setError(submissionError.name === "AbortError"
        ? "We could not confirm your registration. Please contact us before trying again."
        : submissionError.message);
    } finally {
      window.clearTimeout(timeout);
      submitting.current = false;
      setPending(false);
      setToken("");
      if (widgetId.current !== null) {
        try {
          window.grecaptcha?.reset(widgetId.current);
        } catch {
          // Preserve the submission outcome if the CAPTCHA has been removed.
        }
      }
    }
  }

  if (submitted) {
    return (
      <div role="status" className="py-8 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto mb-5 h-12 w-12 text-[#051A3A]" />
        <h3 className="text-xl font-bold text-[#051A3A]">Thank you for registering your interest.</h3>
        <p className="mt-3 text-sm leading-7 text-[#6C7484]">Your request has been submitted. Our team will contact you shortly.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} onFocusCapture={() => setVerificationStarted(true)} className="mt-6 space-y-5" aria-label="Event registration" aria-busy={pending}>
      <div>
        <label htmlFor="event-full-name" className="mb-2 block text-sm font-semibold text-[#051A3A]">Full name</label>
        <input
          id="event-full-name"
          name="fullName"
          autoComplete="name"
          placeholder="Enter name"
          required
          maxLength={200}
          disabled={pending}
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className="h-[52px] w-full rounded-lg border border-[#051A3A]/15 bg-[#FDFCFA] px-4 text-base text-[#051A3A] placeholder:text-[#6C7484] focus:border-[#F6C343] focus:outline-none focus:ring-2 focus:ring-[#F6C343]/30 disabled:opacity-60"
        />
      </div>
      <div>
        <label htmlFor="event-phone" className="mb-2 block text-sm font-semibold text-[#051A3A]">Phone number</label>
        <InternationalPhoneInput
          value={phone}
          onChange={setPhone}
          containerClass="relative z-10 w-full"
          inputProps={{ id: "event-phone", name: "phone", disabled: pending, "aria-describedby": error ? "event-registration-error" : undefined }}
          inputClass="!h-[52px] !w-full !rounded-lg !border !border-[#051A3A]/15 !bg-[#FDFCFA] !pl-14 !pr-3 !text-base !text-[#051A3A] focus:!outline-none focus:!ring-2 focus:!ring-[#F6C343]/30"
          buttonClass="!rounded-l-lg !border-[#051A3A]/15 !bg-[#FDFCFA]"
          dropdownClass="!max-h-48 !max-w-[calc(100vw-5rem)] !text-[#051A3A]"
        />
      </div>
      {verificationStarted && <div ref={captchaContainer} className="min-h-[144px]" />}
      {error && (
        <p id="event-registration-error" role="alert" className="text-sm leading-6 text-[#B42318]">
          {error} <Link href="/contact" className="font-semibold underline underline-offset-4">Contact us</Link>
        </p>
      )}
      <button type="submit" disabled={pending} className="group flex min-h-[52px] w-full items-center justify-between gap-4 rounded-lg bg-[#F6C343] px-5 py-3 text-base font-bold text-[#051A3A] transition-colors hover:bg-[#e7b432] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#051A3A] disabled:cursor-wait disabled:opacity-70">
        {pending ? "Registering…" : "Register"}
        {pending ? <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin" /> : <ArrowUpRight aria-hidden="true" className="h-5 w-5 transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />}
      </button>
    </form>
  );
}
