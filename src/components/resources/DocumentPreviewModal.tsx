"use client";

import React from "react";
import { X, ExternalLink, Download, FileText } from "lucide-react";
import { Button } from "../ui/Button";

export interface DocumentPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentTitle: string;
  fileFormat: string;
  previewUrl?: string;
  fileUrl?: string;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  isOpen,
  onClose,
  documentTitle,
  fileFormat,
  previewUrl,
  fileUrl,
}) => {
  if (!isOpen) return null;

  // Google Docs Viewer fallback link for online preview
  const embedViewerUrl =
    previewUrl ||
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-6 overflow-hidden">
      <div className="relative w-full max-w-5xl h-[85vh] bg-white rounded-3xl shadow-2xl border border-[#D9E8F8] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 bg-[#F5FAFF] border-b border-[#D9E8F8] shrink-0">
          <div className="flex items-center gap-2 text-[#10234A] font-bold text-sm sm:text-base line-clamp-1 pr-4">
            <FileText className="w-5 h-5 text-[#1261FF] shrink-0" />
            <span>Xem trực tuyến: {documentTitle}</span>
            <span className="text-xs bg-blue-100 text-[#1261FF] px-2 py-0.5 rounded font-extrabold border border-blue-200 uppercase">
              {fileFormat}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {fileUrl && fileUrl !== "#" && (
              <a href={fileUrl} download target="_blank" rel="noreferrer">
                <Button
                  variant="primary"
                  size="sm"
                  className="bg-[#1261FF] hover:bg-[#0747C9] text-white font-bold text-xs rounded-full px-3 py-1.5 gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Tải tệp về máy</span>
                </Button>
              </a>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Embedded Viewer Iframe Container */}
        <div className="flex-1 bg-slate-900 relative">
          <iframe
            src={embedViewerUrl}
            title={documentTitle}
            className="w-full h-full border-0"
            allowFullScreen
          />
        </div>

        {/* Modal Footer Notice */}
        <div className="p-3 bg-[#F5FAFF] border-t border-[#D9E8F8] flex items-center justify-between text-xs text-[#526987]">
          <span>✨ Trình xem trực tuyến dành cho Giáo viên. Thầy/Cô có thể tải file gốc để chỉnh sửa.</span>
          {fileUrl && (
            <a
              href={fileUrl}
              target="_blank"
              rel="noreferrer"
              className="text-[#1261FF] font-bold hover:underline inline-flex items-center gap-1"
            >
              <span>Mở tab mới</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
