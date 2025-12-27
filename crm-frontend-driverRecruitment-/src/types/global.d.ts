declare module "html2pdf.js" {
  const html2pdf: any;
  export default html2pdf;
}

declare module "html-to-docx" {
  export default function htmlToDocx(
    html: string,
    headerHTML?: string | undefined,
    options?: any
  ): Promise<ArrayBuffer>;
}
