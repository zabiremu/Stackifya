// import type { FormSubmission } from "../types/FormType";

// // Convert an image URL to a base64 data URL (for Word compatibility)
// export async function toDataUrl(src?: string): Promise<string | undefined> {
//   if (!src) return undefined;
//   if (src.startsWith("data:")) return src;

//   try {
//     const abs = src.startsWith("http")
//       ? src
//       : new URL(src, window.location.origin).toString();

//     const res = await fetch(abs, { mode: "cors", credentials: "omit" });
//     if (!res.ok) throw new Error(`HTTP ${res.status}`);

//     const blob = await res.blob();
//     const reader = new FileReader();
//     return await new Promise<string>((resolve, reject) => {
//       reader.onerror = () => reject(reader.error);
//       reader.onloadend = () => resolve(String(reader.result));
//       reader.readAsDataURL(blob);
//     });
//   } catch {
//     return undefined;
//   }
// }

// function clone<T>(v: T): T {
//   return JSON.parse(JSON.stringify(v ?? {}));
// }

// // Build a version of the submission where all dynamic images are base64
// export async function embedSubmissionImages(row: FormSubmission, logoUrl?: string) {
//   const r = clone(row);

//   const logoData = await toDataUrl(logoUrl);

//   // Driver profile photos
//   const dr = r?.payload?.driver_profile ?? {};
//   if (dr.photos) {
//     dr.photos.front = (await toDataUrl(dr.photos.front)) ?? dr.photos.front;
//     dr.photos.back = (await toDataUrl(dr.photos.back)) ?? dr.photos.back;
//   }

//   // Common signature fields
//   const checks = [
//     r?.payload?.driver_check,
//     r?.payload?.individual_employment_agreement,
//     r?.payload?.tax_code_declaration,
//     r?.payload?.pre_employment_check,
//     r?.payload?.acceptance_and_signatory,
//   ];

//   for (const c of checks) {
//     if (c?.signature_image) {
//       c.signature_image = (await toDataUrl(c.signature_image)) ?? c.signature_image;
//     }
//   }

//   return { embeddedRow: r, embeddedLogo: logoData ?? logoUrl };
// }


import type { FormSubmission } from "../types/FormType";

export async function toDataUrl(src?: string): Promise<string | undefined> {
  if (!src) return undefined;
  if (/^data:/i.test(src)) return src;

  try {
    const abs = /^https?:/i.test(src) ? src : new URL(src, window.location.origin).toString();
    const res = await fetch(abs, { mode: "cors", credentials: "omit" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const reader = new FileReader();
    return await new Promise<string>((resolve, reject) => {
      reader.onerror = () => reject(reader.error);
      reader.onloadend = () => resolve(String(reader.result));
      reader.readAsDataURL(blob);
    });
  } catch {
    return undefined;
  }
}

function deepClone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v ?? {}));
}

/** Convert logo and any dynamic images in the submission to data: URLs for Word/PDF reliability. */
export async function embedSubmissionImages(row: FormSubmission, logoUrl?: string) {
  const r = deepClone(row);

  const embeddedLogo = await toDataUrl(logoUrl);

  // Driver profile photos
  const dr = r?.payload?.driver_profile ?? {};
  if (dr.photos) {
    if (dr.photos.front) dr.photos.front = (await toDataUrl(dr.photos.front)) ?? dr.photos.front;
    if (dr.photos.back) dr.photos.back = (await toDataUrl(dr.photos.back)) ?? dr.photos.back;
  }

  // Common signature fields
  const checks = [
    r?.payload?.driver_check,
    r?.payload?.independent_contractor,
    r?.payload?.tax_code_declaration,
    r?.payload?.pre_employment_check,
    r?.payload?.acceptance_and_signatory,
  ];

  for (const c of checks) {
    if (c?.signature_image) {
      c.signature_image = (await toDataUrl(c.signature_image)) ?? c.signature_image;
    }
  }

  return { embeddedRow: r, embeddedLogo: embeddedLogo ?? logoUrl };
}
