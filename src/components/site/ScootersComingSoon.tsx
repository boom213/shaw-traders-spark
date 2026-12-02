import { Button } from "@/components/ui/button";
import { BUSINESS } from "@/lib/catalog";

/** Public fallback while the Owner keeps the scooter storefront switched off. */
export function ScootersComingSoon() {
  return (
    <div className="container-page py-16 text-center">
      <h1 className="font-display text-3xl font-bold tracking-tight">Electric scooters coming soon</h1>
      <p className="mt-3 text-muted-foreground">Call us for details.</p>
      <Button className="mt-6" asChild>
        <a href={`tel:${BUSINESS.phone}`}>Call {BUSINESS.phone}</a>
      </Button>
    </div>
  );
}
