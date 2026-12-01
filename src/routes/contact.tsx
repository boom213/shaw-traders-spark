import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { MapPin, Navigation, Phone } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SectionHeading } from "@/components/site/Empty";
import { SparkRing } from "@/components/site/SparkLoaders";
import { BUSINESS, breadcrumbLd, canonical, whatsappLink } from "@/lib/catalog";
import { useQuery } from "@tanstack/react-query";
import { getGoogleMapsBrowserConfig } from "@/lib/google-maps.functions";
import { shopSettingsQuery } from "@/lib/shop-settings";
import { createGeneralEnquiry } from "@/lib/enquiries.functions";
import { errorCount, focusFirstInvalid, validateNameAndPhones, validationSummary, type FieldErrors } from "@/lib/form-validation";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Shaw Traders EV — Bud Bud, Bardhaman" },
      { name: "description", content: "Call, WhatsApp or visit Shaw Traders EV at Shaw Traders Bud Bud, Sukantanagar, Purba Bardhaman, West Bengal, 713403 for EV spare parts, batteries and chargers." },
      { property: "og:title", content: "Contact Shaw Traders EV" },
      { property: "og:description", content: "Phone 7501849610 — EV spare parts counter in Bud Bud, Bardhaman." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { property: "og:url", content: canonical("/contact") },
    ],
    links: [{ rel: "canonical", href: canonical("/contact") }],
    scripts: [breadcrumbLd([{ name: "Contact", path: "/contact" }])],
  }),

  component: ContactPage,
});

// const MAPS_QUERY = encodeURIComponent(BUSINESS.address);

const MAPS_PLACE_URL = "https://maps.app.goo.gl/oM8Y9hAGqytZiHj99";
const MAPS_COORDINATES = "23.3975466,87.5584964";

function ContactPage() {
  const { data: settings } = useQuery(shopSettingsQuery());
  const [f, setF] = useState({ name: "", phone: "", alternatePhone: "", email: "", product: "", message: "" });
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);
  const errors: FieldErrors<"name" | "phone" | "alternatePhone"> = submitted ? validateNameAndPhones(f) : {};

  const send = async () => {
    const phone = f.phone.replace(/\D/g, "");
    const alternatePhone = f.alternatePhone.replace(/\D/g, "");
    setSubmitted(true);
    const validationErrors = validateNameAndPhones(f);
    if (errorCount(validationErrors) > 0) {
      toast.error(validationSummary(validationErrors));
      focusFirstInvalid(formRef.current);
      return;
    }
    setSending(true);
    const res = await createGeneralEnquiry({ data: { source: "contact", name: f.name, phone, alternatePhone, subject: f.product || "Contact enquiry", note: [f.email ? `Email: ${f.email}` : "", f.message].filter(Boolean).join(" — ") } });
    setSending(false);
    if (!res.ok) return toast.error(res.message);
    const text = [`Hello ${BUSINESS.name}`, `Name: ${f.name}`, `Phone: ${phone}`, alternatePhone ? `Alternate Number: ${alternatePhone}` : "", f.email ? `Email: ${f.email}` : "", f.product ? `Part needed: ${f.product}` : "", f.message].filter(Boolean).join("\n");
    window.open(whatsappLink(text), "_blank", "noreferrer");
  };

  return (
    <div className="container-page py-10">
      <SectionHeading as="h1" title="Contact us" subtitle="Call, message on WhatsApp or visit our counter in Bud Bud." />

      <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div>
          <div className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
            <h3 className="font-display text-base font-bold">{BUSINESS.name}</h3>
            <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" /> {BUSINESS.address}
            </p>
            <p className="mt-2 flex gap-2 text-sm text-muted-foreground">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary" /> {BUSINESS.phone}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild><a href={`tel:${BUSINESS.phone}`}>Call now</a></Button>
              <Button variant="outline" asChild>
                <a href={whatsappLink(`Hello ${BUSINESS.name}, I have a question about EV parts.`)} target="_blank" rel="noreferrer">WhatsApp</a>
              </Button>
              <Button variant="ghost" asChild>
                <a href={MAPS_PLACE_URL} target="_blank" rel="noreferrer">
                  <Navigation className="size-4" /> Get directions
                </a>
              </Button>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
            <h3 className="font-display text-base font-bold">Business & grievance details</h3>
            <dl className="mt-3 grid gap-1.5 text-sm text-muted-foreground">
              <div>
                <dt className="inline font-medium text-foreground">Registered business name: </dt>
                <dd className="inline">{settings?.legalName || BUSINESS.name}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-foreground">Registered address: </dt>
                <dd className="inline">{settings?.billingAddress || BUSINESS.address}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-foreground">Phone: </dt>
                <dd className="inline">{BUSINESS.phone}</dd>
              </div>
              {settings?.supportEmail && (
                <div>
                  <dt className="inline font-medium text-foreground">Email: </dt>
                  <dd className="inline">{settings.supportEmail}</dd>
                </div>
              )}
              {settings?.gstin && (
                <div>
                  <dt className="inline font-medium text-foreground">GSTIN: </dt>
                  <dd className="inline">{settings.gstin}</dd>
                </div>
              )}
            </dl>
            <div className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
              <p className="font-medium text-foreground">Grievance officer</p>
              {settings?.grievanceName ? (
                <p className="mt-1">
                  {settings.grievanceName}
                  {settings.grievanceEmail ? ` · ${settings.grievanceEmail}` : ""}
                  {settings.grievancePhone ? ` · ${settings.grievancePhone}` : ""}
                </p>
              ) : (
                <p className="mt-1">Call or WhatsApp {BUSINESS.phone} and ask for the grievance officer.</p>
              )}
              <p className="mt-2 text-xs">
                Every complaint is acknowledged within 48 hours and settled within 30 days, as required by the
                Consumer Protection (E-Commerce) Rules, 2020.
              </p>
            </div>
          </div>

          <div className="mt-4 overflow-hidden rounded-2xl border border-border shadow-[var(--shadow-card)]">
            <StaticShopMap />
          </div>
        </div>

        <div className="h-fit rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
          <h3 className="font-display text-base font-bold">Send an enquiry</h3>
          <div ref={formRef} className="mt-4 grid gap-3">
            <Row label="Your name" v={f.name} on={(v) => setF({ ...f, name: v })} error={errors.name} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Row label="Phone number" v={f.phone} on={(v) => setF({ ...f, phone: v })} numeric error={errors.phone} />
              <Row label="Alternate Number (optional)" v={f.alternatePhone} on={(v) => setF({ ...f, alternatePhone: v })} numeric error={errors.alternatePhone} />
            </div>
            <Row label="Email (optional)" v={f.email} on={(v) => setF({ ...f, email: v })} />
            <Row label="Part / product enquiry" v={f.product} on={(v) => setF({ ...f, product: v })} />
            <div className="grid gap-1.5">
              <Label className="text-xs">Message</Label>
              <Textarea rows={4} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} />
            </div>
            <Button disabled={sending} onClick={() => void send()}>{sending ? <SparkRing /> : null}{sending ? "Saving…" : "Send on WhatsApp"}</Button>
            <p className="text-xs text-muted-foreground">Your enquiry opens in WhatsApp so we can reply quickly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, v, on, numeric = false, error }: { label: string; v: string; on: (v: string) => void; numeric?: boolean; error?: string }) {
  const id = `contact-${label.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  const errorId = `${id}-error`;
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-xs">{label}</Label>
      <Input id={id} inputMode={numeric ? "numeric" : undefined} maxLength={numeric ? 10 : undefined} value={v} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined} onChange={(e) => on(numeric ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value)} />
      {error && <p id={errorId} role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function StaticShopMap() {
  const { data } = useQuery({
    queryKey: ["google-maps-browser-config"],
    queryFn: () => getGoogleMapsBrowserConfig(),
    staleTime: Infinity,
  });
  const [failed, setFailed] = useState(false);
  const host = typeof window === "undefined" ? "" : window.location.hostname;
  const previewHost = /-devserver-/.test(host);
  const key = data?.key ?? "";
  const show = !!key && !previewHost && !failed && !!host;
  const src = show
    ? `https://maps.googleapis.com/maps/api/staticmap?center=${MAPS_COORDINATES}&zoom=17&size=640x288&scale=2&markers=color:red%7C${MAPS_COORDINATES}&key=${encodeURIComponent(key)}`
    : "";
  return (
    <a
      href={MAPS_PLACE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Open Shaw Traders EV in Google Maps"
      className="block h-72 w-full bg-muted"
    >
      {show ? (
        <img
          crossOrigin="anonymous"
          referrerPolicy="strict-origin-when-cross-origin"
          src={src}
          alt="Map showing Shaw Traders EV, Bud Bud"
          loading="lazy"
          width={640}
          height={288}
          onError={() => setFailed(true)}
          className="h-72 w-full object-cover"
        />
      ) : (
        <span className="flex h-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
          <MapPin className="h-6 w-6 text-primary" />
          <span className="font-medium text-foreground">Open in Google Maps</span>
        </span>
      )}
    </a>
  );
}
