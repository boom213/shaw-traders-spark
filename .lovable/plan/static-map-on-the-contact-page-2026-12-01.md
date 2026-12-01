# Static map on the Contact page

## What changes
The interactive map on the Contact page becomes a still map image of the shop location, with a red pin. Clicking the image opens the shop in Google Maps in a new tab, so visitors can still get directions. The rest of the page stays the same.

## Technical details
- `src/routes/contact.tsx`: replace the `<iframe>` with an `<a href={MAPS_PLACE_URL} target="_blank" rel="noopener">` wrapping an `<img>` from Maps Static API: `center=23.3975466,87.5584964`, `zoom=17`, `size=640x288`, `scale=2`, red marker, using the restricted browser key `VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY` (already allowed by the project rule).
- Image: `loading="lazy"`, `crossOrigin="anonymous"`, `referrerPolicy="strict-origin-when-cross-origin"`, fixed `h-72 w-full object-cover`, alt "Map showing Shaw Traders EV, Bud Bud".
- On the editor preview host (`*-devserver-*.lovableproject.com`, credential-bearing) and when the key is missing, show a plain placeholder card with an "Open in Google Maps" link instead of requesting the image.
- If the image fails to load, fall back to the same placeholder.
- Check the CSP header allows `img-src https://maps.googleapis.com`; add it if not, and drop the now-unused `frame-src` Google Maps entry only if nothing else uses it.
- Verify in the preview that the placeholder/link renders and the build passes; the real image can only be confirmed on the published site.
