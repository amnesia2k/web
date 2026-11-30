"use client";

import { useActionState, useEffect, useRef, type FormEvent } from "react";
import { sendContactMessage } from "@/app/actions/contact";
import { notify } from "@/components/ui/Toast";
import { track } from "@/lib/analytics";
import {
  contactLimits,
  initialContactState,
  type ContactField,
} from "@/lib/validation/contact";

const fields: { name: ContactField; label: string; autoComplete?: string; type?: string }[] = [
  { name: "name", label: "Name", autoComplete: "name" },
  { name: "email", label: "Email", autoComplete: "email", type: "email" },
  { name: "message", label: "Message" },
];

const TOAST_ID = "contact-form";

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialContactState);
  // Who just wrote in, so the "sent" toast can thank them by name.
  const sender = useRef({ name: "", email: "" });

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const values = state.status === "error" ? state.values : undefined;

  // Each reply from the server turns the "Sending" toast into the result.
  // (Toasts are announced to screen readers by Sonner's live region.)
  useEffect(() => {
    if (state.status === "idle") return;
    // Only the outcome is sent, never what was written.
    track("contact_submitted", { status: state.status === "success" ? "success" : "error" });
    if (state.status === "success") {
      const firstName = sender.current.name.trim().split(/\s+/)[0];
      notify({
        id: TOAST_ID,
        tone: "success",
        title: "Message sent",
        description: `Thanks${firstName ? `, ${firstName}` : ""}. I’ll get back to you${
          sender.current.email ? ` at ${sender.current.email}` : ""
        } soon.`,
      });
    } else {
      notify({ id: TOAST_ID, tone: "error", title: "Message not sent", description: state.message });
    }
  }, [state]);

  // Mirror the old site: whitespace-only answers fail before submitting.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    for (const field of fields) {
      const element = form.elements.namedItem(field.name);
      if (!(element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement)) continue;
      if (element.value.trim()) continue;
      event.preventDefault();
      element.setCustomValidity("Please fill in this field.");
      element.reportValidity();
      return;
    }
    const data = new FormData(form);
    sender.current = { name: String(data.get("name") ?? ""), email: String(data.get("email") ?? "").trim() };
    notify({ id: TOAST_ID, tone: "loading", title: "Sending your message", description: "This only takes a moment." });
  }

  return (
    <form
      className="contact-form"
      action={formAction}
      onSubmit={handleSubmit}
      onInput={(event) => {
        if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
          event.target.setCustomValidity("");
        }
      }}
      aria-label="Send Ola a message"
    >
      <fieldset className="contact-fields" disabled={pending}>
        {fields.map((field) => {
          const id = `contact-${field.name}`;
          const error = fieldErrors?.[field.name];
          const shared = {
            id,
            name: field.name,
            autoComplete: field.autoComplete,
            maxLength: contactLimits[field.name],
            required: true,
            defaultValue: values?.[field.name],
            "aria-invalid": error ? true : undefined,
            "aria-describedby": error ? `${id}-error` : undefined,
          };
          return (
            <div
              key={field.name}
              className={field.name === "message" ? "form-field form-field-message" : "form-field"}
            >
              <label htmlFor={id}>{field.label}</label>
              {field.name === "message" ? (
                <textarea {...shared} rows={4} />
              ) : (
                <input {...shared} type={field.type ?? "text"} />
              )}
              {error ? (
                <p className="form-error" id={`${id}-error`}>
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
        <div className="form-honeypot" aria-hidden="true">
          <label htmlFor="contact-company">Company</label>
          <input id="contact-company" name="company" tabIndex={-1} autoComplete="off" />
        </div>
      </fieldset>
      <div className="form-actions">
        <button className="button button-ink" type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
        </button>
      </div>
    </form>
  );
}
