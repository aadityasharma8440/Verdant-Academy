"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MagneticButton } from "@/components/common/animations/MagneticButton";
import { contactSchema, type ContactFormValues } from "@/validations";

export function ContactForm() {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      setSubmitting(true);
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(json?.message || "Failed to send message. Please try again.");
      }
      toast.success(
        `Thanks, ${values.fullName}! Your message has been sent to our support team.`
      );
      reset();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while sending your message.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-[12px] border border-[#E5E7EB] bg-white p-6 sm:p-8"
    >
      <div>
        <h2 className="text-xl font-bold text-[#1F2937]">Send Us a Message</h2>
        <p className="mt-1 text-sm text-[#6B7280]">
          Have a question about a course, team access, or teaching on CoreCraft? Fill out the form below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            placeholder="Alex Morgan"
            aria-invalid={Boolean(errors.fullName)}
            {...register("fullName")}
          />
          {errors.fullName && (
            <p className="text-xs text-[#DC2626]">{errors.fullName.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <Input
            id="email"
            type="email"
            placeholder="alex@example.com"
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-[#DC2626]">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="subject">Subject</Label>
        <Input
          id="subject"
          placeholder="Course inquiry or instructor partnership"
          aria-invalid={Boolean(errors.subject)}
          {...register("subject")}
        />
        {errors.subject && (
          <p className="text-xs text-[#DC2626]">{errors.subject.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          placeholder="Tell us how we can help..."
          rows={5}
          aria-invalid={Boolean(errors.message)}
          {...register("message")}
        />
        {errors.message && (
          <p className="text-xs text-[#DC2626]">{errors.message.message}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-xs text-[#6B7280]">
          Messages are sent directly to our support team.
        </p>
        <MagneticButton disabled={submitting}>
          <Button
            type="submit"
            size="lg"
            disabled={submitting}
            className="group bg-[#6B8F71] text-white shadow-[0_10px_25px_-6px_rgba(47,72,53,0.35)] transition-shadow duration-200 hover:bg-[#58785E] hover:shadow-[0_14px_30px_-6px_rgba(47,72,53,0.45)]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                Send Message
              </>
            )}
          </Button>
        </MagneticButton>
      </div>
    </form>
  );
}
