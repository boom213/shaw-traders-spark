import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { BUSINESS, visibleNavCategories, whatsappLink } from "@/lib/catalog";
import { categoriesQuery } from "@/lib/queries";
import { useCategoryName } from "@/lib/i18n";
import { shopSettingsQuery } from "@/lib/shop-settings";
import { reopenConsent } from "@/components/site/CookieConsent";
import { SocialLinks } from "@/components/site/SocialLinks";

export function Footer() {
  const { data: categories } = useSuspenseQuery(categoriesQuery());
  const categoryName = useCategoryName();
  const { data: settings } = useSuspenseQuery(shopSettingsQuery());
  const legalName = settings?.legalName || BUSINESS.name;

  return (
    <footer className="mt-20 border-t border-border bg-surface pb-24 lg:pb-0">
      <div className="container-page grid gap-10 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Shaw Traders EV" width={36} height={36} className="size-9 rounded-xl object-contain" />
            <span className="font-display text-base font-bold">Shaw Traders EV</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{BUSINESS.tagline} for EV owners, mechanics, workshops and dealers.</p>
          <p className="mt-4 flex gap-2 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-4 shrink-0" />
            {BUSINESS.address}
          </p>
          <a href={`tel:${BUSINESS.phone}`} className="mt-2 flex min-h-8 items-center gap-2 text-sm font-medium hover:text-primary">
            <Phone className="size-4" /> {BUSINESS.phone}
          </a>
          <a
            href={whatsappLink(`Hello ${BUSINESS.name}, I would like to enquire about EV parts.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-2 rounded-md bg-whatsapp px-3 py-2 text-sm font-semibold text-whatsapp-foreground transition-opacity hover:opacity-90"
          >
            <MessageCircle className="size-4" />
            Contact us on WhatsApp
          </a>
          {settings?.supportEmail && (
            <a href={`mailto:${settings.supportEmail}`} className="mt-2 flex min-h-8 items-center text-sm text-muted-foreground hover:text-foreground">
              {settings.supportEmail}
            </a>
          )}
          <div className="mt-5">
            <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Follow us</p>
            <SocialLinks />
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Shop</h4>
          <ul className="mt-3 grid gap-0.5 text-sm text-muted-foreground">
            {visibleNavCategories(categories).slice(0, 7).map((c) => (
              <li key={c.slug}>
                <Link to="/category/$slug" params={{ slug: c.slug }} className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">
                  {categoryName(c)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Customer</h4>
          <ul className="mt-3 grid gap-0.5 text-sm text-muted-foreground">
            <li><Link to="/account" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">My Account</Link></li>
            <li><Link to="/track" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Track Order</Link></li>
            <li><Link to="/cart" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Cart</Link></li>
            <li><Link to="/offers" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Offers</Link></li>
            <li><Link to="/service" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Service & History</Link></li>
            <li><Link to="/about" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">About Shaw Traders</Link></li>
            <li><Link to="/bulk" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Bulk Order Enquiry (one-off quote)</Link></li>
            <li><Link to="/trade" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Trade / Wholesale Account (trade prices &amp; credit)</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold">Policies</h4>
          <ul className="mt-3 grid gap-0.5 text-sm text-muted-foreground">
            <li><Link to="/returns" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Returns, Replacement & Refund</Link></li>
            <li><Link to="/shipping" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Shipping Policy</Link></li>
            <li><Link to="/warranty" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Warranty Policy</Link></li>
            <li><Link to="/privacy" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Privacy Policy</Link></li>
            <li><Link to="/terms" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Terms of Service</Link></li>
            <li><Link to="/contact" className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">Contact & Grievance Officer</Link></li>
            <li>
              <button type="button" onClick={reopenConsent} className="inline-flex min-h-8 min-w-8 items-center text-left hover:text-foreground">
                Cookie settings
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        <p>
          {legalName}
          {settings?.gstin ? ` · GSTIN ${settings.gstin}` : ""}
          {settings?.gstEnabled ? ` · All prices ${settings.pricesIncludeGst ? "include" : "exclude"} GST at ${settings.gstRate}%` : ""}
        </p>
        <p className="mt-1">© {new Date().getFullYear()} Shaw Traders EV, Bud Bud, Bardhaman. All rights reserved.</p>
      </div>
    </footer>
  );
}
