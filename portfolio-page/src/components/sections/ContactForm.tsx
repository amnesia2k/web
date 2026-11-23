"use client";

import { useActionState, useState, type FormEvent } from "react";
import { sendContactMessage } from "@/app/actions/contact";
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

export function ContactForm() {
  const [state, formAction, pending] = useActionState(sendContactMessage, initialContactState);
  // Hide a finished status as soon as the visitor edits the form again.
  const [statusDismissed, setStatusDismissed] = useState(false);

  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const values = state.status === "error" ? state.values : undefined;
  let status = "";
  if (pending) status = "Sending your message.";
  else if (state.status !== "idle" && !statusDismissed) status = state.message;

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
    setStatusDismissed(false);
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
        setStatusDismissed(true);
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
        <p className="form-status" role="status" aria-atomic="true">
          {status}
        </p>
      </div>
    </form>
  );
}
