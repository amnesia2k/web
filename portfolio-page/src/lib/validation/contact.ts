import { z } from "zod";

export const contactLimits = { name: 100, email: 254, message: 3000 } as const;

const required = "Please fill in this field.";

export const contactSchema = z.object({
  name: z.string().trim().min(1, required).max(contactLimits.name, "Please use a shorter name."),
  email: z
    .string()
    .trim()
    .min(1, required)
    .max(contactLimits.email, "Please use a shorter email address.")
    .pipe(z.email("Please enter a valid email address.")),
  message: z
    .string()
    .trim()
    .min(1, required)
    .max(contactLimits.message, "Please keep your message under 3,000 characters."),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;

export type ContactState =
  | { status: "idle" }
  | {
      status: "success" | "error";
      message: string;
      fieldErrors?: Partial<Record<ContactField, string>>;
      /** Echoed back on error so the form keeps what the visitor typed. */
      values?: Partial<ContactInput>;
    };

export const initialContactState: ContactState = { status: "idle" };
