"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Upload,
  Link2,
  X,
  Sparkles,
  Download,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ShieldCheck,
  Check,
  Bookmark,
  Share2,
  Sliders,
  Eye,
  ArrowRight,
  Layers,
  Image as ImageIcon
} from 'lucide-react';

interface AiBackgroundRemoverModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiBackgroundRemoverModal: React.FC<AiBackgroundRemoverModalProps> = ({
  isOpen,
  onClose,
}) => {
  // Processing stages: 'idle' | 'processing' | 'done'
  const [stage, setStage] = useState<'idle' | 'processing' | 'done'>('idle');
  const [progress, setProgress] = useState<number>(0);
  const [progressStepText, setProgressStepText] = useState<string>('Khởi tạo mô hình AI...');

  // Original & processed images
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [processedImageUrl, setProcessedImageUrl] = useState<string | null>(null);
  const [originalFileName, setOriginalFileName] = useState<string>('photo');
  const [imageDimensions, setImageDimensions] = useState<{ width: number; height: number } | null>(null);

  // Drag over state
  const [isDragging, setIsDragging] = useState<boolean>(false);

  // Link paste modal
  const [showLinkInput, setShowLinkInput] = useState<boolean>(false);
  const [linkInputValue, setLinkInputValue] = useState<string>('');

  // Result display controls
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [viewMode, setViewMode] = useState<'slider' | 'cutout' | 'original'>('slider');
  const [bgChoice, setBgChoice] = useState<'transparent' | 'white' | 'black' | 'red' | 'blue' | 'amber' | 'purple'>('transparent');
  const [isZoomed, setIsZoomed] = useState<boolean>(false);

  // Notification banners
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Reset all states
  const handleReset = useCallback(() => {
    if (processedImageUrl && processedImageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(processedImageUrl);
    }
    if (originalImageUrl && originalImageUrl.startsWith('blob:')) {
      URL.revokeObjectURL(originalImageUrl);
    }
    setStage('idle');
    setProgress(0);
    setOriginalImageUrl(null);
    setImageDimensions(null);
    setProcessedImageUrl(null);
    setIsZoomed(false);
    setBgChoice('transparent');
    setViewMode('slider');
    setSliderPosition(50);
  }, [processedImageUrl, originalImageUrl]);

  // Close modal with cleanup
  const handleClose = () => {
    handleReset();
    onClose();
  };

  // Handle actual file processing with Zero-Storage AI API
  const processImageFile = async (file: File) => {
    // 1. Validation
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type.toLowerCase())) {
      alert('Định dạng không hợp lệ. Vui lòng chọn ảnh JPG, PNG hoặc WEBP.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      alert('Dung lượng ảnh vượt quá 15MB. Vui lòng chọn ảnh có kích thước nhỏ hơn.');
      return;
    }

    // Set preview of original
    const origUrl = URL.createObjectURL(file);
    setOriginalImageUrl(origUrl);
    
    // Read original natural dimensions
    const testImg = new window.Image();
    testImg.onload = () => {
      setImageDimensions({ width: testImg.naturalWidth, height: testImg.naturalHeight });
    };
    testImg.src = origUrl;
    setOriginalFileName(file.name.replace(/\.[^/.]+$/, ''));
    setStage('processing');
    setProgress(15);
    setProgressStepText('Đang nạp ảnh vào bộ nhớ tạm RAM (Zero-Storage)...');

    try {
      // Simulate smooth progress ticks while server processes in RAM
      const progressTimer = setInterval(() => {
        setProgress((prev) => {
          if (prev < 40) return prev + 10;
          if (prev < 75) {
            setProgressStepText('AI đang nhận diện khuôn mặt, tóc và đường viền chủ thể...');
            return prev + 5;
          }
          if (prev < 90) {
            setProgressStepText('Tách nền & xuất ảnh PNG kênh Alpha trong suốt...');
            return prev + 2;
          }
          return prev;
        });
      }, 200);

      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/tools/remove-bg', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressTimer);

      if (!response.ok) {
        const errorJson = await response.json().catch(() => ({}));
        throw new Error(errorJson.error || `Lỗi xử lý AI (Mã lỗi ${response.status})`);
      }

      const blob = await response.blob();
      const resultUrl = URL.createObjectURL(blob);

      setProgress(100);
      setProgressStepText('Hoàn tất tách nền thành công!');
      setTimeout(() => {
        setProcessedImageUrl(resultUrl);
        setStage('done');
      }, 400);

    } catch (error: any) {
      console.error('Lỗi khi xóa nền:', error);
      alert(error?.message || 'Không thể xóa nền ảnh. Vui lòng thử lại với ảnh khác.');
      setStage('idle');
    }
  };

  // Clipboard paste listener
  useEffect(() => {
    if (!isOpen) return;

    const handlePaste = (e: ClipboardEvent) => {
      if (stage !== 'idle') return;
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            processImageFile(file);
            break;
          }
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('paste', handlePaste);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('paste', handlePaste);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, stage]);

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  // Download Transparent PNG
  const handleDownloadPng = () => {
    if (!processedImageUrl) return;
    const a = document.createElement('a');
    a.href = processedImageUrl;
    a.download = `hoclamonline-tach-nen-${originalFileName || 'anh'}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Đã tải ảnh PNG trong suốt không watermark!');
  };

  // Handle URL Link input submit
  const handleLinkSubmit = async () => {
    if (!linkInputValue.trim()) return;
    try {
      showToast('Đang tải ảnh từ đường dẫn...');
      const res = await fetch(linkInputValue);
      const blob = await res.blob();
      const file = new File([blob], 'image-from-url.png', { type: blob.type || 'image/png' });
      setShowLinkInput(false);
      setLinkInputValue('');
      processImageFile(file);
    } catch (err) {
      alert('Không thể tải ảnh từ link này do chính sách bảo mật CORS. Bạn vui lòng tải ảnh về máy rồi kéo thả vào đây nhé!');
    }
  };

  // Slider drag logic
  const handleSliderMove = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const offsetX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (offsetX / rect.width) * 100));
    setSliderPosition(percentage);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] bg-slate-900 text-white px-5 py-2.5 rounded-full shadow-2xl text-xs sm:text-sm font-semibold flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-4">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Container */}
      <div 
        className="bg-white rounded-[32px] max-w-4xl w-full p-6 sm:p-10 relative my-6 shadow-2xl border border-slate-100 flex flex-col space-y-6"
        style={{ maxHeight: '94vh', overflowY: 'auto' }}
      >
        
        {/* Nút đóng */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 sm:top-7 sm:right-7 p-2.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-all z-20"
          title="Đóng cửa sổ"
        >
          <X className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>

        {/* 1. TOP METADATA & ACTIONS (Ảnh 1: 499 người đã dùng • Lưu • Chia sẻ) */}
        <div className="flex items-center justify-center gap-3 text-xs sm:text-[13px] text-slate-500 font-medium pt-1">
          <span>499 người đã dùng</span>
          <span className="text-slate-300">•</span>
          <button 
            onClick={() => showToast('Đã lưu công cụ vào danh sách yêu thích!')}
            className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>Lưu</span>
          </button>
          <span className="text-slate-300">•</span>
          <button 
            onClick={() => {
              if (navigator.clipboard) {
                navigator.clipboard.writeText(window.location.href);
                showToast('Đã sao chép liên kết công cụ!');
              }
            }}
            className="flex items-center gap-1 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Chia sẻ</span>
          </button>
        </div>

        {/* 2. TIÊU ĐỀ CHÍNH & MÔ TẢ (Ảnh 1) */}
        <div className="text-center space-y-2.5 max-w-2xl mx-auto">
          <h1 className="text-3xl sm:text-4xl md:text-[46px] font-black text-slate-900 tracking-tight leading-tight">
            Xóa <span className="font-serif italic font-normal text-slate-800">nền</span> ảnh online
          </h1>
          <p className="text-sm sm:text-base text-slate-500 font-normal leading-relaxed">
            Tách nền ảnh trong vài giây, chủ thể giữ nguyên từng chi tiết. Tải PNG trong suốt hoặc thay nền mới.
          </p>
        </div>

        {/* 3. NÚT HÀNH ĐỘNG TOP (Tải ảnh lên / Dán link ảnh) */}
        <div className="flex items-center justify-center gap-3 flex-wrap">
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                processImageFile(e.target.files[0]);
              }
            }}
            accept="image/png, image/jpeg, image/jpg, image/webp"
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs sm:text-sm px-6 sm:px-7 py-3 rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-98"
          >
            <Upload className="w-4 h-4" />
            <span>Tải ảnh lên</span>
          </button>

          <button
            onClick={() => setShowLinkInput(!showLinkInput)}
            className="bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-medium text-xs sm:text-sm px-5 sm:px-6 py-3 rounded-full border border-neutral-200/80 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Link2 className="w-4 h-4 text-neutral-600" />
            <span>Dán link ảnh</span>
          </button>
        </div>

        {/* Pop-up input dán link */}
        {showLinkInput && (
          <div className="max-w-lg mx-auto w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 flex gap-2 animate-in fade-in slide-in-from-top-2">
            <input
              type="url"
              placeholder="Dán link ảnh (https://...)"
              value={linkInputValue}
              onChange={(e) => setLinkInputValue(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
            <button
              onClick={handleLinkSubmit}
              className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all"
            >
              Tách nền
            </button>
          </div>
        )}

        {/* 4. KHUNG TRÌNH DIỄN / KHU VỰC KÉO THẢ (CARD CONTAINER - GIỐNG ẢNH 1) */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative rounded-3xl border-2 transition-all p-6 sm:p-10 flex flex-col items-center justify-center min-h-[380px] sm:min-h-[440px] overflow-hidden ${
            isDragging
              ? 'border-indigo-600 bg-indigo-50/50 scale-[1.01]'
              : 'border-dashed border-slate-200/90 bg-gradient-to-b from-slate-50/60 via-white to-slate-50/40'
          }`}
        >

          {/* BADGE BAY GÓC TRÊN TRÁI: [PNG] Nền trong suốt */}
          <div className="absolute top-4 left-4 sm:top-6 sm:left-6 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white shadow-md border border-slate-200/70 text-xs font-bold text-slate-700 z-10 pointer-events-none select-none">
            <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-black tracking-wider uppercase">
              PNG
            </span>
            <span>Nền trong suốt</span>
          </div>

          {/* BADGE BAY GÓC DƯỚI PHẢI: [✓] Miễn phí, không watermark */}
          <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white shadow-md border border-slate-200/70 text-xs font-bold text-slate-700 z-10 pointer-events-none select-none">
            <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black">
              ✓
            </span>
            <span>Miễn phí, không watermark</span>
          </div>

          {/* ===================================================================== */}
          {/* TRƯỜNG HỢP 1: TRẠNG THÁI CHỜ (IDLE) - HIỂN THỊ 2 CARD NGHIÊNG NHƯ ẢNH 1 */}
          {/* THAY BÌNH HOA THÀNH CHAI NƯỚC HOA SANG TRỌNG THEO YÊU CẦU             */}
          {/* ===================================================================== */}
          {stage === 'idle' && (
            <div className="flex flex-col items-center justify-center w-full py-4 space-y-6">
              
              {/* Hai card nghiêng so sánh Trước / Sau */}
              <div className="flex items-center justify-center relative select-none">
                
                {/* THẺ TRÁI: TRƯỚC (Nghiêng -6 độ) */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative -rotate-6 hover:rotate-0 transition-transform duration-300 cursor-pointer bg-white p-2.5 rounded-2xl shadow-xl border border-slate-200/70 w-44 sm:w-56 h-56 sm:h-72 flex flex-col group"
                >
                  <div className="relative w-full h-full rounded-xl overflow-hidden bg-slate-100">
                    <img
                      src="/images/sample-product-before.png"
                      alt="Ảnh mẫu gốc - Trước khi tách nền"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute bottom-2.5 left-2.5 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-md">
                      TRƯỚC
                    </div>
                  </div>
                </div>

                {/* NÚT MŨI TÊN TRÒN Ở GIỮA */}
                <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-xl border-2 border-white z-20 -mx-3 sm:-mx-4 shrink-0">
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>

                {/* THẺ PHẢI: SAU (Nghiêng 4 độ, Nền Caro trong suốt) */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative rotate-4 hover:rotate-0 transition-transform duration-300 cursor-pointer bg-white p-2.5 rounded-2xl shadow-xl border border-slate-200/70 w-44 sm:w-56 h-56 sm:h-72 flex flex-col group"
                >
                  <div className="relative w-full h-full rounded-xl overflow-hidden flex items-center justify-center">
                    {/* Pattern Caro Transparency */}
                    <div 
                      className="absolute inset-0 opacity-60"
                      style={{
                        backgroundImage: `linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)`,
                        backgroundSize: '16px 16px',
                        backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                        backgroundColor: '#f8fafc'
                      }}
                    />
                    <img
                      src="/images/sample-product-after.png"
                      alt="Ảnh mẫu tách nền thành công"
                      className="relative z-10 w-full h-full object-contain p-1 group-hover:scale-105 transition-transform duration-500 drop-shadow-md"
                    />
                    <div className="absolute bottom-2.5 left-2.5 z-20 bg-slate-900/80 backdrop-blur-xs text-white text-[10px] sm:text-xs font-bold px-2 py-0.5 rounded-md">
                      SAU
                    </div>
                  </div>
                </div>

              </div>

              {/* PILL CHỈ DẪN DƯỚI ĐÁY: Thả ảnh vào đây • hoặc dán Ctrl/Cmd + V */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-5 py-2 rounded-full bg-white shadow-sm border border-slate-200 text-xs sm:text-[13px] text-slate-600 font-medium cursor-pointer hover:bg-slate-50 hover:text-slate-900 transition-all"
              >
                <Download className="w-3.5 h-3.5 rotate-180 text-slate-500" />
                <span>Thả ảnh vào đây • hoặc dán Ctrl/Cmd + V</span>
              </div>

              {/* Ghi chú định dạng & kích thước tối đa */}
              <p className="text-[11px] text-slate-400 text-center">
                Hỗ trợ JPG, JPEG, PNG, WEBP • Tối đa 15MB • Chạy trực tiếp trên RAM, bảo mật 100%
              </p>

            </div>
          )}

          {/* ===================================================================== */}
          {/* TRƯỜNG HỢP 2: ĐANG XỬ LÝ AI (PROCESSING)                              */}
          {/* ===================================================================== */}
          {stage === 'processing' && (
            <div className="flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto py-8">
              
              {/* Spinner & Glow */}
              <div className="relative">
                <div className="w-16 h-16 sm:w-20 sm:h-20 border-4 border-slate-200 border-t-slate-900 rounded-full animate-spin" />
                <Sparkles className="w-6 h-6 text-amber-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
              </div>

              {/* Text tiến trình */}
              <div className="space-y-2 w-full">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900">
                  AI đang nhận diện & tách nền...
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 min-h-[20px]">
                  {progressStepText}
                </p>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden mt-3">
                  <div 
                    className="bg-slate-900 h-full rounded-full transition-all duration-300 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="text-right text-[11px] font-bold text-slate-500">
                  {progress}%
                </div>
              </div>

              {/* Privacy badge */}
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-800 text-[11px] font-medium border border-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Zero-Storage: Không lưu ảnh trên bất kỳ máy chủ nào</span>
              </div>

            </div>
          )}

          {/* ===================================================================== */}
          {/* TRƯỜNG HỢP 3: KẾT QUẢ ĐÃ TÁCH NỀN (DONE)                              */}
          {/* ===================================================================== */}
          {stage === 'done' && processedImageUrl && originalImageUrl && (
            <div className="w-full flex flex-col space-y-5">
              
              {/* Header điều khiển trên ảnh kết quả */}
              <div className="flex items-center justify-between flex-wrap gap-2 pb-1 border-b border-slate-200/60">
                
                {/* Hiển thị kích thước khổ ảnh gốc */}
                {imageDimensions && (
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">
                    <span>Khổ ảnh: {imageDimensions.width} × {imageDimensions.height} px ({imageDimensions.width > imageDimensions.height ? 'Khổ ngang' : imageDimensions.width < imageDimensions.height ? 'Khổ dọc' : 'Khổ vuông'})</span>
                    <span className="text-emerald-600 font-bold">• Giữ nguyên 100%</span>
                  </div>
                )}

                {/* Chế độ xem: Slider / Cutout / Original */}
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  <button
                    onClick={() => setViewMode('slider')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      viewMode === 'slider'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>So sánh Trước / Sau</span>
                  </button>

                  <button
                    onClick={() => setViewMode('cutout')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      viewMode === 'cutout'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>Ảnh đã tách (SAU)</span>
                  </button>

                  <button
                    onClick={() => setViewMode('original')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                      viewMode === 'original'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ảnh gốc (TRƯỚC)</span>
                  </button>
                </div>

                {/* Chọn màu nền xem trước */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-slate-500 mr-1 hidden sm:inline">Thử màu nền:</span>
                  
                  {/* Trong suốt (Caro) */}
                  <button
                    onClick={() => setBgChoice('transparent')}
                    title="Nền caro trong suốt"
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      bgChoice === 'transparent' ? 'border-slate-900 scale-110' : 'border-slate-300'
                    }`}
                    style={{
                      backgroundImage: `linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)`,
                      backgroundSize: '8px 8px',
                      backgroundColor: '#fff'
                    }}
                  />

                  {/* Trắng */}
                  <button
                    onClick={() => setBgChoice('white')}
                    title="Nền trắng"
                    className={`w-6 h-6 rounded-full bg-white border-2 transition-transform ${
                      bgChoice === 'white' ? 'border-slate-900 scale-110' : 'border-slate-300'
                    }`}
                  />

                  {/* Đen */}
                  <button
                    onClick={() => setBgChoice('black')}
                    title="Nền đen"
                    className={`w-6 h-6 rounded-full bg-slate-900 border-2 transition-transform ${
                      bgChoice === 'black' ? 'border-indigo-600 scale-110' : 'border-slate-300'
                    }`}
                  />

                  {/* Đỏ */}
                  <button
                    onClick={() => setBgChoice('red')}
                    title="Nền đỏ"
                    className={`w-6 h-6 rounded-full bg-red-500 border-2 transition-transform ${
                      bgChoice === 'red' ? 'border-slate-900 scale-110' : 'border-slate-300'
                    }`}
                  />

                  {/* Xanh dương */}
                  <button
                    onClick={() => setBgChoice('blue')}
                    title="Nền xanh dương"
                    className={`w-6 h-6 rounded-full bg-blue-600 border-2 transition-transform ${
                      bgChoice === 'blue' ? 'border-slate-900 scale-110' : 'border-slate-300'
                    }`}
                  />

                  {/* Vàng amber */}
                  <button
                    onClick={() => setBgChoice('amber')}
                    title="Nền vàng cam"
                    className={`w-6 h-6 rounded-full bg-amber-500 border-2 transition-transform ${
                      bgChoice === 'amber' ? 'border-slate-900 scale-110' : 'border-slate-300'
                    }`}
                  />

                  {/* Tím gradient */}
                  <button
                    onClick={() => setBgChoice('purple')}
                    title="Nền tím gradient"
                    className={`w-6 h-6 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 border-2 transition-transform ${
                      bgChoice === 'purple' ? 'border-slate-900 scale-110' : 'border-slate-300'
                    }`}
                  />

                  {/* Nút phóng to / thu nhỏ */}
                  <button
                    onClick={() => setIsZoomed(!isZoomed)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors ml-1"
                    title={isZoomed ? "Thu nhỏ" : "Phóng to xem chi tiết"}
                  >
                    {isZoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                  </button>
                </div>

              </div>

              {/* VÙNG HIỂN THỊ ẢNH KẾT QUẢ VỚI THANH KÉO TRƯỚC / SAU */}
              <div 
                ref={sliderContainerRef}
                onMouseMove={viewMode === 'slider' ? handleSliderMove : undefined}
                onTouchMove={viewMode === 'slider' ? handleSliderMove : undefined}
                className={`relative w-full rounded-2xl overflow-hidden border border-slate-200 shadow-inner flex items-center justify-center select-none ${
                  isZoomed ? 'h-[500px] cursor-grab' : 'h-[340px] sm:h-[400px]'
                } ${viewMode === 'slider' ? 'cursor-ew-resize' : ''}`}
                style={{
                  backgroundColor: 
                    bgChoice === 'white' ? '#ffffff' :
                    bgChoice === 'black' ? '#0f172a' :
                    bgChoice === 'red' ? '#ef4444' :
                    bgChoice === 'blue' ? '#2563eb' :
                    bgChoice === 'amber' ? '#f59e0b' :
                    bgChoice === 'purple' ? '#6366f1' : 'transparent'
                }}
              >
                {/* Pattern Caro trong suốt mặc định */}
                {bgChoice === 'transparent' && (
                  <div 
                    className="absolute inset-0 opacity-60 pointer-events-none"
                    style={{
                      backgroundImage: `linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)`,
                      backgroundSize: '16px 16px',
                      backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
                      backgroundColor: '#f8fafc'
                    }}
                  />
                )}

                {/* 1. VIEW MODE: SLIDER COMPARISON */}
                {viewMode === 'slider' && (
                  <>
                    {/* Layer SAU (Ảnh đã tách nền) */}
                    <img
                      src={processedImageUrl}
                      alt="Ảnh sau khi tách nền"
                      className="absolute inset-0 w-full h-full object-contain pointer-events-none z-10"
                    />

                    {/* Layer TRƯỚC (Ảnh gốc có clip-path cắt theo % slider) */}
                    <div 
                      className="absolute inset-0 w-full h-full overflow-hidden z-20 pointer-events-none"
                      style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
                    >
                      <img
                        src={originalImageUrl}
                        alt="Ảnh gốc trước khi tách nền"
                        className="w-full h-full object-contain"
                      />
                    </div>

                    {/* Divider Line & Handle */}
                    <div 
                      className="absolute top-0 bottom-0 z-30 pointer-events-none flex items-center justify-center"
                      style={{ left: `${sliderPosition}%` }}
                    >
                      <div className="w-0.5 h-full bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]" />
                      <div className="absolute w-8 h-8 rounded-full bg-white shadow-xl border border-slate-300 flex items-center justify-center text-slate-800 text-[10px] font-black pointer-events-auto cursor-ew-resize">
                        ⇄
                      </div>
                    </div>

                    {/* Pill labels: TRƯỚC vs SAU */}
                    <div className="absolute bottom-3 left-3 z-30 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-md pointer-events-none">
                      TRƯỚC (Ảnh Gốc)
                    </div>
                    <div className="absolute bottom-3 right-3 z-30 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-md pointer-events-none">
                      SAU (Đã Tách Nền)
                    </div>
                  </>
                )}

                {/* 2. VIEW MODE: CHỈ ẢNH SAU TÁCH NỀN */}
                {viewMode === 'cutout' && (
                  <div className="relative w-full h-full flex items-center justify-center z-10 p-2">
                    <img
                      src={processedImageUrl}
                      alt="Ảnh đã xóa nền"
                      className="w-full h-full object-contain drop-shadow-md"
                    />
                    <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-md pointer-events-none">
                      SAU (Kênh Alpha Trong Suốt)
                    </div>
                  </div>
                )}

                {/* 3. VIEW MODE: CHỈ ẢNH GỐC */}
                {viewMode === 'original' && (
                  <div className="relative w-full h-full flex items-center justify-center z-10 p-2">
                    <img
                      src={originalImageUrl}
                      alt="Ảnh gốc"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-md pointer-events-none">
                      TRƯỚC (Ảnh Gốc)
                    </div>
                  </div>
                )}

              </div>

              {/* THANH CÔNG CỤ HÀNH ĐỘNG SAU KHI TÁCH NỀN */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                
                {/* Nút Xóa ảnh / Tải ảnh khác */}
                <button
                  onClick={handleReset}
                  className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-5 py-3 rounded-full text-xs sm:text-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <RotateCcw className="w-4 h-4 text-slate-500" />
                  <span>Xóa ảnh & tải ảnh mới</span>
                </button>

                {/* Nút TẢI ẢNH PNG (Chính) */}
                <button
                  onClick={handleDownloadPng}
                  className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 text-white font-bold px-8 py-3.5 rounded-full text-xs sm:text-sm shadow-xl hover:shadow-2xl transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>TẢI ẢNH PNG {imageDimensions ? `(${imageDimensions.width}×${imageDimensions.height})` : '(TRONG SUỐT)'}</span>
                </button>

              </div>

            </div>
          )}

        </div>

        {/* 5. GHI CHÚ BẢO MẬT & QUYỀN RIÊNG TƯ (Mục 6 trong yêu cầu) */}
        <div className="text-center text-[11px] sm:text-xs text-slate-400 flex items-center justify-center gap-1.5 pt-2">
          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            Bảo mật tuyệt đối: Ảnh của bạn được xử lý trực tiếp trong RAM, không lưu trữ trên máy chủ và không chia sẻ với bên thứ ba.
          </span>
        </div>

      </div>
    </div>
  );
};
