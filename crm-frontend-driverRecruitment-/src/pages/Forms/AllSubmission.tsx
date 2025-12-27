import { useEffect, useMemo, useState } from "react";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import {
  fetchAllSubmission,
  resetSubmissions,
  fetchForms,
} from "../../redux/features/form/slice";
import type { FormSubmission } from "../../types/FormType";
import LoadingSpinner from "../../components/ui/loader/spinner";
import {
  buildDocHtml,
  buildPayrollDocHtml,
  buildPdfHtml,
} from "../../utils/buildSubmissionDocs";
import { embedSubmissionImages } from "../../utils/embedImages";

/* DOCX + download */
import {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  TextRun,
  ImageRun,
  AlignmentType,
} from "docx";
import type { IImageOptions } from "docx";
import { saveAs } from "file-saver";

const logo = `${window.location.origin}/images/logo/driver-logo.png`;

export default function AllSubmission() {
  const dispatch = useAppDispatch();
  const { allSubmission, status, error } = useAppSelector((s) => s.form);
  const { forms } = useAppSelector((f) => f.form);

  const [pageSize, setPageSize] = useState<number>(
    allSubmission?.per_page ?? 15
  );

  useEffect(() => {
    dispatch(resetSubmissions());
    dispatch(fetchAllSubmission({ per_page: pageSize }));
    dispatch(fetchForms());
  }, [dispatch, pageSize]);

  const isLoading = status === "loading";
  const hasItems = useMemo(
    () => (allSubmission?.submissions?.length ?? 0) > 0,
    [allSubmission?.submissions]
  );

  // Show big loader only on the very first load
  const isInitialLoading = isLoading && !hasItems;

  const onLoadMore = () => {
    const next = allSubmission?.next_cursor;
    if (!next || isLoading) return;
    dispatch(fetchAllSubmission({ per_page: pageSize, next_cursor: next }));
  };

  /* =========================
   * EXISTING BUILDERS
   * ========================= */
  function downloadAsPDF(row: FormSubmission, allowedSections: Set<string>) {
    const html = buildPdfHtml(row, allowedSections, logo);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);

    const win = window.open(url, "_blank");
    if (!win) return;

    win.onload = () => {
      try {
        win.focus();
        win.print();
      } catch {
        /* ignore */
      }
    };

    setTimeout(() => URL.revokeObjectURL(url), 15000);
  }

  async function downloadAsDoc(
    row: FormSubmission,
    allowedSections: Set<string>
  ) {
    const absoluteLogo = new URL(
      "/images/logo/driver-logo.png",
      window.location.origin
    ).toString();
    const { embeddedRow, embeddedLogo } = await embedSubmissionImages(
      row,
      absoluteLogo
    );

    const payload = (embeddedRow?.payload ?? {}) as Record<string, unknown>;
    const mergedAllowed = new Set<string>(allowedSections);
    const icSection = payload["license_and_qualification"] as unknown;
    const invSection = payload["invoicing"] as unknown;
    if (icSection && typeof icSection === "object" && Object.keys(icSection as Record<string, unknown>).length) {
      mergedAllowed.add("license_and_qualification");
    }
    if (invSection && typeof invSection === "object" && Object.keys(invSection as Record<string, unknown>).length) {
      mergedAllowed.add("invoicing");
    }

    const html = buildDocHtml(embeddedRow, mergedAllowed, embeddedLogo);
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `submission_${row.id}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function downloadPayrollDoc(row: FormSubmission) {
    const absoluteLogo = new URL(
      "/images/logo/driver-logo.png",
      window.location.origin
    ).toString();
    const { embeddedRow, embeddedLogo } = await embedSubmissionImages(
      row,
      absoluteLogo
    );

    const html = buildPayrollDocHtml(embeddedRow, embeddedLogo);
    const blob = new Blob(["\ufeff", html], { type: "application/msword" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `payroll_${row.id}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* =========================
   * NEW: TRUE .DOCX BUILDER
   * (Fixes TS union by forcing bitmap branch)
   * ========================= */

  // ---- Image helpers: always feed bitmap -> ImageRun ----
  const toArrayBufferFromDataUrl = async (
    dataUrl: string
  ): Promise<ArrayBuffer> => {
    const res = await fetch(dataUrl);
    return res.arrayBuffer();
  };

  const isSvgDataUrl = (s: string) => /^data:image\/svg/i.test(s);

  /** Convert SVG data URL to PNG bytes (ArrayBuffer) */
  const svgToPngArrayBuffer = (svgDataUrl: string): Promise<ArrayBuffer> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = img.width || 800;
        canvas.height = img.height || 400;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("No 2D context"));
        ctx.drawImage(img, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (!blob) return reject(new Error("PNG blob failed"));
            blob.arrayBuffer().then(resolve, reject);
          },
          "image/png",
          0.92
        );
      };
      img.onerror = reject;
      img.src = svgDataUrl;
    });

  /** Build a strongly-typed bitmap ImageRun options object */
  const bitmapImageOpts = (
    ab: ArrayBuffer,
    width: number,
    height: number
  ): IImageOptions =>
    ({
      data: new Uint8Array(ab), // use Uint8Array for bitmap branch
      transformation: { width, height },
    } as IImageOptions);

  async function downloadAsDocx(
    row: FormSubmission,
    allowedSections: Set<string>
  ) {
    const absoluteLogo = new URL(
      "/images/logo/driver-logo.png",
      window.location.origin
    ).toString();
    const { embeddedRow, embeddedLogo } = await embedSubmissionImages(
      row,
      absoluteLogo
    );

    const createdAt = row?.created_at
      ? new Date(row.created_at).toLocaleString()
      : "";
    const updatedAt = row?.updated_at
      ? new Date(row.updated_at).toLocaleString()
      : "";
    const payload = (embeddedRow?.payload ?? {}) as Record<string, unknown>;
    const profile = ((payload as Record<string, unknown>)["driver_profile"] ??
      (payload as Record<string, unknown>)["profile"] ??
      {}) as Record<string, unknown>;

    const nameParts = [
      profile["first_name"],
      profile["middle_name"],
      profile["last_name"],
    ].filter(Boolean);
    const fullName = nameParts.join(" ");
    const email =
      (profile["email"] as unknown) || (profile["driver_profile_email"] as unknown) || "";
    const phone = (profile["phone"] as unknown) || (profile["phone_number"] as unknown) || "";

    const children: Paragraph[] = [];

    // Optional logo (convert SVG -> PNG; pass bitmap bytes)
    if (embeddedLogo && typeof embeddedLogo === "string") {
      try {
        const logoAb = isSvgDataUrl(embeddedLogo)
          ? await svgToPngArrayBuffer(embeddedLogo)
          : await toArrayBufferFromDataUrl(embeddedLogo);

        children.push(
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new ImageRun(bitmapImageOpts(logoAb, 140, 40))],
          })
        );
      } catch {
        // ignore logo failure
      }
    }

    // Header details
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        children: [new TextRun({ text: "Form Submission", bold: true })],
      }),
      new Paragraph({ children: [new TextRun({ text: `ID: ${row.id}` })] }),
      new Paragraph({
        children: [new TextRun({ text: `Form ID: ${row.form_id ?? ""}` })],
      }),
      new Paragraph({
        children: [new TextRun({ text: `Created: ${createdAt}` })],
      }),
      new Paragraph({
        children: [new TextRun({ text: `Updated: ${updatedAt}` })],
      }),
      new Paragraph({ children: [new TextRun({ text: "" })] })
    );

    // Details section
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        children: [new TextRun({ text: "Details", bold: true })],
      }),
      new Paragraph({
        children: [new TextRun({ text: `Full Name: ${fullName}` })],
      }),
      new Paragraph({ children: [new TextRun({ text: `Email: ${email}` })] }),
      new Paragraph({ children: [new TextRun({ text: `Phone: ${phone}` })] })
    );

    // Respect allowed sections
    if (allowedSections.has("driver_profile") && Object.keys(profile).length) {
      children.push(
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          children: [new TextRun({ text: "Driver Profile", bold: true })],
        })
      );

      Object.entries(profile).forEach(([k, v]) => {
        const val = typeof v === "object" ? JSON.stringify(v) : String(v ?? "");
        children.push(
          new Paragraph({ children: [new TextRun({ text: `${k}: ${val}` })] })
        );
      });
    }

    // Embed images from payload (PNG/JPEG or convert SVG -> PNG if needed)
    const imageFields = ["photo", "signature", "id_front", "id_back"];
    for (const field of imageFields) {
      const dataUrl: unknown = profile?.[field as keyof typeof profile] as unknown;
      if (typeof dataUrl === "string" && dataUrl.startsWith("data:image/")) {
        try {
          const ab = isSvgDataUrl(dataUrl)
            ? await svgToPngArrayBuffer(dataUrl)
            : await toArrayBufferFromDataUrl(dataUrl);

          children.push(
            new Paragraph({ children: [new TextRun({ text: "" })] }),
            new Paragraph({
              children: [
                new TextRun({
                  text: field.replace(/_/g, " ").toUpperCase(),
                  bold: true,
                }),
              ],
            }),
            new Paragraph({
              children: [new ImageRun(bitmapImageOpts(ab, 320, 180))],
            })
          );
        } catch {
          // ignore bad image
        }
      }
    }

    const ic = (((payload as Record<string, unknown>)["license_and_qualification"] ?? {}) as Record<
      string,
      unknown
    >);
    if (allowedSections.has("license_qualification_invoicing") && Object.keys(ic).length) {
      children.push(
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          children: [new TextRun({ text: "License, Qualification and Invoicing", bold: true })],
        })
      );

      const icLicencesText = ic["licences_text"];
      if (icLicencesText != null && String(icLicencesText).length) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Licences and compliance details: ${String(icLicencesText)}`,
              }),
            ],
          })
        );
      }

      const icLicencesUploadRaw = ic["licences_upload"];
      const icLicencesUpload = Array.isArray(icLicencesUploadRaw)
        ? icLicencesUploadRaw
        : icLicencesUploadRaw
        ? [icLicencesUploadRaw]
        : [];
      if (icLicencesUpload.length) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Licences attachments: ${icLicencesUpload.map(String).join(", ")}`,
              }),
            ],
          })
        );
      }

      const icInsuranceText = ic["insurance_text"];
      if (icInsuranceText != null && String(icInsuranceText).length) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({ text: `Insurance details: ${String(icInsuranceText)}` }),
            ],
          })
        );
      }

      const icInsuranceUploadRaw = ic["insurance_upload"];
      const icInsuranceUpload = Array.isArray(icInsuranceUploadRaw)
        ? icInsuranceUploadRaw
        : icInsuranceUploadRaw
        ? [icInsuranceUploadRaw]
        : [];
      if (icInsuranceUpload.length) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `Insurance attachments: ${icInsuranceUpload.map(String).join(", ")}`,
              }),
            ],
          })
        );
      }
    }

    const inv = (((payload as Record<string, unknown>)["invoicing"] ?? {}) as Record<string, unknown>);
    if (allowedSections.has("license_qualification_invoicing") && Object.keys(inv).length) {
      children.push(
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          children: [new TextRun({ text: "Invoicing", bold: true })],
        })
      );

      const wt = inv["withholding_tax"] ?? "";
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `Withholding tax: ${String(wt || "")} ` })],
        })
      );
    }

    const doc = new Document({
      sections: [{ properties: {}, children }],
    });

    const blob = await Packer.toBlob(doc);
    saveAs(blob, `submission_${row.id}.docx`);
  }

  const fmt = (s?: string | number | Date) =>
    s ? new Date(s).toLocaleString() : "";

  return (
    <div className="p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">All Submissions</h1>

        <div className="flex items-center gap-3">
          <label htmlFor="perpage" className="text-sm text-gray-700">
            Per page
          </label>
          <select
            id="perpage"
            className="border rounded-md px-3 py-2 text-sm"
            value={pageSize}
            onChange={(e) => setPageSize(Number.parseInt(e.target.value, 10))}
            disabled={isLoading}
          >
            {[10, 15, 20, 30, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !hasItems && !error && (
        <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-500">
          No submissions found.
        </div>
      )}

      {/* Table / Loader */}
      {isInitialLoading ? (
        <div className="rounded-lg border border-gray-200 bg-white">
          <div className="flex items-center justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      ) : hasItems ? (
        <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-50">
              <tr className="text-gray-600">
                <th className="px-4 py-3 font-medium">ID</th>
                <th className="px-4 py-3 font-medium">Form ID</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium">Updated</th>
                <th className="px-4 py-3 font-medium">Detail</th>
                <th className="px-4 py-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody>
              {allSubmission.submissions.map((row: FormSubmission) => {
                const formsList = (forms ?? []) as unknown as Array<{ id: string | number; sections?: string[] }>;
                const form = formsList.find((x) => String(x.id) === String(row.form_id));
                const allowedSections = new Set<string>(form?.sections ?? []);
                const rowId = String(row.id);
                const profile = (((row.payload ?? {}) as Record<string, unknown>)["driver_profile"] ?? {}) as Record<string, unknown>;
                const firstName = String(profile["first_name"] ?? "");
                const lastName = String(profile["last_name"] ?? "");
                const email = String(profile["email"] ?? "");

                return (
                  <tr key={rowId} className="border-t last:border-b">
                    <td className="px-4 py-3">{rowId}</td>
                    <td className="px-4 py-3">{row.form_id}</td>
                    <td className="px-4 py-3">{fmt(row.created_at)}</td>
                    <td className="px-4 py-3">{fmt(row.updated_at)}</td>
                    <td className="px-4 py-3 align-top">
                      <div className="text-xs text-gray-700">
                        <div className="mb-1">
                          <span className="font-semibold">First Name:</span>{" "}
                          <span className="text-gray-600">{firstName}</span>
                        </div>
                        <div className="mb-1">
                          <span className="font-semibold">Last Name:</span>{" "}
                          <span className="text-gray-600">{lastName}</span>
                        </div>
                        <div className="mb-1">
                          <span className="font-semibold">Email:</span>{" "}
                          <span className="text-gray-600">{email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => downloadAsPDF(row, allowedSections)}
                          className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
                          title="Download PDF"
                        >
                          Download PDF
                        </button>

                        <button
                          onClick={async () => {
                            await downloadAsDoc(row, allowedSections);
                          }}
                          className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
                          title="Download DOC (HTML)"
                        >
                          Download DOC
                        </button>

                        {/* TRUE .DOCX */}
                        <button
                          onClick={async () => {
                            await downloadAsDocx(row, allowedSections);
                          }}
                          className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
                          title="Download DOCX (Word)"
                        >
                          Download DOCX
                        </button>

                        <button
                          onClick={async () => {
                            await downloadPayrollDoc(row);
                          }}
                          className="rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-gray-50"
                          title="Download Payroll DOC"
                        >
                          Payroll DOC
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {/* Inline loader row during pagination */}
              {isLoading && hasItems && (
                <tr>
                  <td colSpan={6} className="px-4 py-6">
                    <div className="flex items-center justify-center">
                      <LoadingSpinner className="w-5 h-5" />
                      <span className="ml-2 text-sm text-gray-600">
                        Loading…
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Footer actions */}
          <div className="flex items-center justify-between border-t px-4 py-3">
            <div className="text-xs text-gray-500">
              Showing {allSubmission.submissions.length} item
              {allSubmission.submissions.length !== 1 ? "s" : ""}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onLoadMore}
                disabled={
                  !allSubmission.has_more ||
                  !allSubmission.next_cursor ||
                  isLoading
                }
                className={`rounded-md px-4 py-2 text-sm font-medium ${
                  !allSubmission.has_more ||
                  !allSubmission.next_cursor ||
                  isLoading
                    ? "cursor-not-allowed border bg-gray-100 text-gray-400"
                    : "border bg-white hover:bg-gray-50"
                }`}
                aria-busy={isLoading ? "true" : "false"}
              >
                {isLoading
                  ? "Loading…"
                  : allSubmission.has_more
                  ? "Load more"
                  : "No more"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}