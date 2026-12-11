import emailjs from "@emailjs/browser";

/**
 * Sends the inquiry through EmailJS, then (if configured) a best-effort auto-reply to the
 * sender. Resolves true once the main email is accepted, false on missing config or failure.
 */
export async function sendInquiryEmail(params: {
  fromName: string;
  fromEmail: string;
  subject: string;
  message: string;
}): Promise<boolean> {
  const env = import.meta.env;
  if (!env.VITE_EMAILJS_SERVICE_ID || !env.VITE_EMAILJS_PUBLIC_KEY || !env.VITE_EMAILJS_TEMPLATE_ID) {
    console.error("Missing EmailJS environment variables.");
    return false;
  }
  const templateParams = {
    from_name: params.fromName,
    from_email: params.fromEmail,
    subject: params.subject,
    message: params.message,
    to_name: "Michał Jeliński",
  };
  try {
    await emailjs.send(env.VITE_EMAILJS_SERVICE_ID, env.VITE_EMAILJS_TEMPLATE_ID, templateParams, {
      publicKey: env.VITE_EMAILJS_PUBLIC_KEY,
    });
    if (env.VITE_EMAILJS_USER_TEMPLATE_ID) {
      void emailjs
        .send(env.VITE_EMAILJS_SERVICE_ID, env.VITE_EMAILJS_USER_TEMPLATE_ID, templateParams, {
          publicKey: env.VITE_EMAILJS_PUBLIC_KEY,
        })
        .catch((error: unknown) => console.warn("Auto-reply failed:", error));
    }
    return true;
  } catch (err) {
    console.error("EmailJS failed:", err);
    return false;
  }
}
