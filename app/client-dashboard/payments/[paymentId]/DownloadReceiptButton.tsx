
"use client";

export default function DownloadReceiptButton() {
  return (
    <button
  type="button"
  onClick={() => window.print()}
  aria-label="Download payment receipt as PDF"
  className="mt-8 rounded-lg bg-[#680105] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#4f0004]"
>
  Download Receipt (PDF)
</button>
  );
}
