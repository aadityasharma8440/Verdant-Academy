"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { fetchPublicPlatformSettings } from "@/lib/services/settings.service";

interface FooterContactState {
  email: string;
  phone: string;
  address: string;
}

const DEFAULT_FOOTER_CONTACT: FooterContactState = {
  email: SITE_CONFIG.contact.email,
  phone: SITE_CONFIG.contact.phone,
  address: `${SITE_CONFIG.contact.addressLine1}\n${SITE_CONFIG.contact.addressLine2}`,
};

export function FooterContactList() {
  const [contact, setContact] = useState<FooterContactState>(DEFAULT_FOOTER_CONTACT);

  useEffect(() => {
    let active = true;
    fetchPublicPlatformSettings().then((data) => {
      if (!active || !data) return;
      setContact({
        email: data.supportEmail || DEFAULT_FOOTER_CONTACT.email,
        phone: data.contactPhone || DEFAULT_FOOTER_CONTACT.phone,
        address: data.address || DEFAULT_FOOTER_CONTACT.address,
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

  return (
    <ul className="mt-4 space-y-3 text-sm text-[#6B7280]">
      <li className="flex items-start gap-2.5">
        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#6B8F71]" />
        <a
          href={`mailto:${contact.email}`}
          className="break-all hover:text-[#6B8F71]"
        >
          {contact.email}
        </a>
      </li>
      <li className="flex items-start gap-2.5">
        <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#6B8F71]" />
        <a
          href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
          className="hover:text-[#6B8F71]"
        >
          {contact.phone}
        </a>
      </li>
      <li className="flex items-start gap-2.5">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#6B8F71]" />
        <span>
          {addressLines.map((line, idx) => (
            <span key={`${line}-${idx}`}>
              {line}
              {idx < addressLines.length - 1 && <br />}
            </span>
          ))}
        </span>
      </li>
    </ul>
  );
}
