import { Check, Copy, Edit, Loader2, Mail, MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { InputGroup, InputGroupTextarea } from "@/components/ui/input-group";
import { useLanguage } from "@/lib/LanguageContext";
import { useCopyFeedback } from "@/hooks/useCopyFeedback";
import type { InquiryCopy } from "./message";

export type SendStatus = "idle" | "sending" | "success" | "error";

/**
 * The ready message: copy the address, subject and body to send it yourself,
 * or edit the body and send it directly.
 */
export function InquiryPreview({
  copy,
  subject,
  body,
  onBodyChange,
  canSend,
  status,
  onSend,
}: {
  copy: InquiryCopy;
  subject: string;
  body: string;
  onBodyChange: (body: string) => void;
  canSend: boolean;
  status: SendStatus;
  onSend: () => void;
}) {
  const { t } = useLanguage();
  const [subjectCopied, copySubject] = useCopyFeedback();
  const [copied, copyBody] = useCopyFeedback();

  return (
    <div className="relative">
      <div className="sticky top-8 bg-neutral-900 border border-white/10 rounded-2xl p-4 md:p-5">
        <div className="flex items-center justify-between mb-12">
          <h3 className="text-2xl font-semibold text-white flex items-center gap-2">
            <span className="w-12 h-12 rounded-lg  flex items-center justify-center text-primary">
              <MessageSquare className="w-6 h-6" />
            </span>
            {copy.preview.title}
          </h3>
        </div>

        {/* Review & Send Body (the address is never shown, to keep it away from scrapers) */}
        <div className="space-y-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-linear-to-br from-primary/20 to-primary/10 border border-primary/30 text-primary font-bold text-sm shrink-0">
              1
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                <Edit className="w-4 h-4 text-primary" />
                {copy.preview?.editMessage || "Edit Message"}
              </h4>
              <p className="text-xs text-neutral-400 mt-0.5">
                {t.contact.step2custom}
              </p>
            </div>
          </div>

          {/* Subject Display */}
          <div className="space-y-2 mb-4 mt-6">
            <div className="flex items-center justify-between">
              <SectionHeader className="mb-0">
                {copy.preview.subject}
              </SectionHeader>
            </div>
            <div className="p-3 bg-black/10 border border-white/5 rounded-lg text-xs text-white truncate flex items-center justify-between gap-2">
              {subject}{" "}
              <button
                type="button"
                onClick={() => copySubject(subject)}
                className={`text-[10px] flex items-center gap-1.5 px-2 py-1 rounded-md transition-all duration-200 ${
                  subjectCopied
                    ? "text-green-500 bg-green-500/10"
                    : "text-primary hover:text-primary/80 hover:bg-primary/10"
                }`}
              >
                {subjectCopied ? (
                  <Check className="w-3 h-3" />
                ) : (
                  <Copy className="w-3 h-3" />
                )}
                {subjectCopied
                  ? copy.preview.subjectCopied
                  : copy.preview.copySubject}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <SectionHeader>{copy.preview.body}</SectionHeader>
            <InputGroup>
              <InputGroupTextarea
                value={body}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onBodyChange(e.target.value)}
                className="bg-black/20 text-gray-300 min-h-[300px] text-xs border-0 resize-y focus-visible:ring-0"
              />
            </InputGroup>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <Button
              onClick={() => copyBody(body)}
              variant="outline"
              className={`w-full transition-all duration-200 border-neutral-700 bg-transparent hover:bg-neutral-800 text-neutral-300 ${
                copied
                  ? "bg-green-600/10 text-green-500 border-green-500/50"
                  : ""
              }`}
            >
              {copied ? (
                <Check className="w-4 h-4 mr-2" />
              ) : (
                <Copy className="w-4 h-4 mr-2" />
              )}
              {copied
                ? copy.buttons.copied
                : copy.buttons.copyInquiry}
            </Button>

            <Button
              onClick={onSend}
              disabled={status === "sending" || !canSend}
              className={`w-full transition-all duration-200 ${
                status === "success"
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : status === "error"
                    ? "bg-red-600 hover:bg-red-700 text-white"
                    : "bg-primary hover:bg-amber-600 text-white"
              }`}
            >
              {status === "sending" ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : status === "success" ? (
                <Check className="w-4 h-4 mr-2" />
              ) : status === "error" ? (
                <Mail className="w-4 h-4 mr-2" />
              ) : (
                <Send className="w-4 h-4 mr-2" />
              )}

              {status === "sending"
                ? copy.preview?.sending || "Sending..."
                : status === "success"
                  ? copy.preview?.sent || "Sent!"
                  : status === "error"
                    ? copy.preview?.error || "Failed"
                    : copy.preview?.sendMessage || "Send Email"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
