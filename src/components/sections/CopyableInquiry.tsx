import { useState } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { sendInquiryEmail } from "@/lib/inquiryEmail";
import { INITIAL_FIELDS, composeInquiryMessage, composeInquirySubject, type InquiryFields } from "./inquiry/message";
import { InquiryForm } from "./inquiry/InquiryForm";
import { InquiryPreview, type SendStatus } from "./inquiry/InquiryPreview";

/**
 * Inquiry builder: fill in a few details and get a ready-written message that can be
 * copied into your own email client or sent directly.
 */
export function CopyableInquiry() {
  const { t } = useLanguage();
  const copy = t.contact.inquiry;

  const [fields, setFields] = useState<InquiryFields>(INITIAL_FIELDS);
  const update = (patch: Partial<InquiryFields>) => setFields((prev) => ({ ...prev, ...patch }));

  // The body follows the form (and language) until the visitor edits it by hand
  const [editedBody, setEditedBody] = useState<string | null>(null);
  const body = editedBody ?? composeInquiryMessage(copy, fields);
  const subject = composeInquirySubject(copy, fields);

  const [status, setStatus] = useState<SendStatus>("idle");
  const send = async () => {
    if (fields._honey) {
      console.warn("EmailJS: Honeypot triggered. Likely a bot.");
      return;
    }
    setStatus("sending");
    const ok = await sendInquiryEmail({ fromName: fields.name, fromEmail: fields.email, subject, message: body });
    setStatus(ok ? "success" : "error");
    setTimeout(() => setStatus("idle"), 5000);
  };

  return (
    <div className="w-full max-w-xl mx-auto grid grid-cols-1 gap-8 lg:gap-12 mb-24">
      <InquiryForm copy={copy} fields={fields} onChange={update} />

      {/* Honeypot field for anti-bot protection */}
      <input
        type="text"
        name="_honey"
        style={{ display: "none" }}
        value={fields._honey}
        tabIndex={-1}
        autoComplete="off"
        onChange={(e) => update({ _honey: e.target.value })}
      />

      <InquiryPreview
        copy={copy}
        subject={subject}
        body={body}
        onBodyChange={setEditedBody}
        canSend={Boolean(fields.email)}
        status={status}
        onSend={send}
      />
    </div>
  );
}
