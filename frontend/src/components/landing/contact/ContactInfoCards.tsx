"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Copy, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import { toast } from "sonner";
import { StaggerGrid, StaggerItem } from "@/components/common/animations/StaggerGrid";
import { SITE_CONFIG } from "@/config/site";
import { fetchPublicPlatformSettings } from "@/lib/services/settings.service";

interface ContactDisplayState {
  email: string;
  phone: string;
  hours: string;
  address: string;
  responseTimeNote: string;
}

const DEFAULT_CONTACT_STATE: ContactDisplayState = {
  email: SITE_CONFIG.contact.email,
  phone: SITE_CONFIG.contact.phone,
  hours: SITE_CONFIG.contact.hours,
  address: `${SITE_CONFIG.contact.addressLine1}\n${SITE_CONFIG.contact.addressLine2}`,
  responseTimeNote:
    "We respond to learner inquiries within one business day and instructor partnership notes within 48 hours.",
};

export function ContactInfoCards() {
  const [contact, setContact] = useState<ContactDisplayState>(DEFAULT_CONTACT_STATE);
  const [copiedField, setCopiedField] = useState<"email" | "phone" | null>(null);

  const handleCopy = async (value: string, field: "email" | "phone") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(
        field === "email"
          ? "Email address copied!"
          : "Phone number copied!"
      );
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      toast.error("Unable to copy. Please copy manually.");
    }
  };

  useEffect(() => {
    let active = true;
    fetchPublicPlatformSettings().then((data) => {
      if (!active || !data) return;
      setContact({
        email: data.supportEmail || DEFAULT_CONTACT_STATE.email,
        phone: data.contactPhone || DEFAULT_CONTACT_STATE.phone,
        hours: data.contactHours || DEFAULT_CONTACT_STATE.hours,
        address: data.address || DEFAULT_CONTACT_STATE.address,
        responseTimeNote:
          data.responseTimeNote || DEFAULT_CONTACT_STATE.responseTimeNote,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const addressLines = contact.address
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
    contact.email
  )}`;
  const mapsUrl =
    "https://www.google.com/maps/search/?api=1&query=26.894361,75.746611";

  return (
    <StaggerGrid className="space-y-4">
      <StaggerItem>
        <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-6 transition-all duration-200 hover:border-[#D5E1D7] hover:shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71]">
              <Mail className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-[#1F2937]">
                Email Information
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">
                General &amp; learner support:
              </p>
              <a
                href={gmailComposeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-sm font-medium text-[#6B8F71] hover:underline"
              >
                {contact.email}
              </a>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <a
                  href={gmailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#D5E1D7] bg-[#EEF3EE] px-2.5 py-1 text-xs font-medium text-[#2F4835] transition-colors hover:bg-[#DFE9E0]"
                >
                  Open in Gmail
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(contact.email, "email")}
                  className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#E5E7EB] bg-white px-2.5 py-1 text-xs font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAF9] hover:text-[#1F2937]"
                >
                  {copiedField === "email" ? (
                    <>
                      <Check className="h-3 w-3 text-[#16A34A]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-6 transition-all duration-200 hover:border-[#D5E1D7] hover:shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71]">
              <Phone className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold text-[#1F2937]">
                Phone Information
              </h2>
              <p className="mt-1 text-sm text-[#6B7280]">{contact.hours}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <a
                  href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                  className="text-sm font-medium text-[#1F2937] hover:text-[#6B8F71] hover:underline"
                >
                  {contact.phone}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(contact.phone, "phone")}
                  aria-label="Copy phone number"
                  className="inline-flex items-center gap-1 rounded-[6px] border border-[#E5E7EB] bg-white px-2 py-0.5 text-[11px] font-medium text-[#4B5563] transition-colors hover:bg-[#F9FAF9] hover:text-[#1F2937]"
                >
                  {copiedField === "phone" ? (
                    <>
                      <Check className="h-3 w-3 text-[#16A34A]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="rounded-[12px] border border-[#E5E7EB] bg-white p-6 transition-all duration-200 hover:border-[#D5E1D7] hover:shadow-xs">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#D5E1D7] bg-[#EEF3EE] text-[#6B8F71]">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#1F2937]">
                Office Address
              </h2>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block text-sm leading-relaxed text-[#6B7280] transition-colors hover:text-[#6B8F71] hover:underline"
              >
                {addressLines.map((line, idx) => (
                  <span key={`${line}-${idx}`}>
                    {line}
                    {idx < addressLines.length - 1 && <br />}
                  </span>
                ))}
              </a>
            </div>
          </div>
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="rounded-[12px] border border-[#D5E1D7] bg-[#EEF3EE] p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#1F2937]">
            <Clock className="h-4 w-4 text-[#6B8F71]" />
            Typical Response Time
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">
            {contact.responseTimeNote}
          </p>
        </div>
      </StaggerItem>
    </StaggerGrid>
  );
}
