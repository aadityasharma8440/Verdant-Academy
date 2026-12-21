import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContactForm } from "@/components/landing/contact/ContactForm";
import { ContactInfoCards } from "@/components/landing/contact/ContactInfoCards";
import { FadeInView } from "@/components/common/animations/FadeInView";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { FAQ_ITEMS } from "@/data/faq";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach out to CoreCraft support, browse office contact details, or explore common questions.",
  openGraph: {
    title: "Contact Us | CoreCraft",
    description:
      "Reach out to CoreCraft support, browse office contact details, or explore common questions.",
    type: "website",
  },
};

export default function ContactPage() {
  const quickFaqs = FAQ_ITEMS.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#F9FAF9]">
      {/* Contact Hero */}
      <section className="border-b border-[#E5E7EB] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
          />
          <Badge className="mt-4 mb-2">Support &amp; Inquiries</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-[#1F2937] sm:text-4xl">
            Get in Touch
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#6B7280] sm:text-base">
            Whether you have questions about course syllabi, certificates, or becoming an instructor, our team is happy to help.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Information (dynamically managed from Admin Settings) */}
          <div className="lg:col-span-5">
            <ContactInfoCards />
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <FadeInView delay={0.1}>
              <ContactForm />
            </FadeInView>
          </div>
        </div>

        {/* Frequently Asked Questions Preview */}
        <section className="border-t border-[#E5E7EB] pt-12">
          <FadeInView>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#1F2937]">
                  Frequently Asked Questions
                </h2>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Quick answers to the most common learner questions.
                </p>
              </div>
              <Button asChild variant="outline">
                <Link href="/faq">
                  Browse Full FAQ
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </FadeInView>

          <Accordion type="single" collapsible className="mt-6 space-y-3">
            {quickFaqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </div>
    </div>
  );
}
