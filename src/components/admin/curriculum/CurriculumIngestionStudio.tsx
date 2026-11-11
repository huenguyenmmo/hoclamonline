"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Upload,
  BookOpen,
  ArrowRight,
  RefreshCw,
  GraduationCap,
  AlertCircle,
  ShieldCheck,
  Download,
  FileSpreadsheet,
  Check,
  X,
  FileText,
  HelpCircle,
  Layers,
  ChevronRight,
  Info,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

interface ProgramItem {
  id: string;
  code: string;
  name: string;
  type: "NATIONAL" | "INTERNATIONAL" | "PRIVATE";
}

interface GradeItem {
  id: string;
  code: string;
  name: string;
  sort_order: number;
}

interface UnitItem {
  id: string;
  code: string;
  title: string;
  grade?: string;
  subject?: string;
  book?: string;
}

export function CurriculumIngestionStudio() {
  const excelInputRef = useRef<HTMLInputElement>(null);

  // 1. Cascading Selector States
  // Cấp cao: pho_thong | quoc_te | khac
  const [selectedCategory, setSelectedCategory] = useState<string>("pho_thong");
  const [categories, setCategories] = useState<{ id: string; name: string; type: string }[]>([
    { id: "pho_thong", name: "Chương trình Phổ thông", type: "NATIONAL" },
    { id: "quoc_te", name: "Chương trình Quốc tế", type: "INTERNATIONAL" },
    { id: "khac", name: "Chương trình Khác", type: "CUSTOM" },
  ]);

  // Chương trình con: vn_gdpt_2018 | cambridge | ib | other_intl | custom_school | custom_input
  const [selectedSubProgram, setSelectedSubProgram] = useState<string>("vn_gdpt_2018");
  const [subPrograms, setSubPrograms] = useState<{ id: string; name: string }[]>([
    { id: "vn_gdpt_2018", name: "Chương trình GDPT 2018 (Việt Nam)" },
  ]);
  const [customProgramName, setCustomProgramName] = useState<string>("");

  const [grades, setGrades] = useState<GradeItem[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<string>("");

  const [subjects, setSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>("");

  // Edition choice for GDPT 2018
  const [editionChoice, setEditionChoice] = useState<"ket_noi" | "khac">("ket_noi");
  const [customBookName, setCustomBookName] = useState<string>("");
  const [customBookError, setCustomBookError] = useState<string>("");

  // International book/syllabus
  const [internationalBook, setInternationalBook] = useState<string>("");

  // Registered books in database for validation
  const [registeredBooks, setRegisteredBooks] = useState<string[]>([]);

  // Units list & Custom Unit Title
  const [units, setUnits] = useState<UnitItem[]>([]);
  const [selectedUnitTitle, setSelectedUnitTitle] = useState<string>("");

  // Loading & Error States
  const [isLoadingContext, setIsLoadingContext] = useState<boolean>(false);
  const [contextError, setContextError] = useState<string>("");

  // Upload, Validation & Preview States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState<boolean>(false);
  const [importMessage, setImportMessage] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);

  // Modal kiểm tra tệp Excel & Hộp thoại trùng lặp
  const [excelPreviewModal, setExcelPreviewModal] = useState<{
    isOpen: boolean;
    file?: File;
    summary?: any;
    duplicateAnalysis?: {
      totalItems: number;
      newCount: number;
      duplicateCount: number;
      changedCount: number;
      details: {
        recordType: "KNOWLEDGE" | "QUESTION";
        code: string;
        title: string;
        currentValue: string;
        proposedValue: string;
        reviewStatus: string;
        canUpdate: boolean;
      }[];
    } | null;
    validationErrors?: any[];
    warnings?: string[];
    isExecuting?: boolean;
    showDuplicateDialog?: boolean;
  }>({ isOpen: false });

  // Modal / Màn hình báo cáo thành công chuyên sâu (Mục 5)
  const [successReport, setSuccessReport] = useState<{
    isOpen: boolean;
    program: string;
    grade: string;
    subject: string;
    book: string;
    newKnowledgeCount: number;
    newQuestionsCount: number;
    answersAndOptionsCount: number;
    knowledgeLinksCount: number;
    updatedCount: number;
    skippedDuplicateCount: number;
    totalErrors: number;
    reviewStatus: string;
  } | null>(null);

  // 2. Fetch Context Data from API
  const fetchContextOptions = useCallback(
    async (cat: string, subProg: string, gradeCode?: string, subjectName?: string) => {
      try {
        setIsLoadingContext(true);
        const params = new URLSearchParams({
          category: cat,
          subProgram: subProg,
        });
        if (gradeCode) params.append("grade", gradeCode);
        if (subjectName) params.append("subject", subjectName);

        const res = await fetch(`/api/admin/curriculum/context-options?${params.toString()}`);
        if (!res.ok) {
          console.error("[CurriculumIngestionStudio] Không thể tải danh mục cấu hình học liệu từ máy chủ. HTTP:", res.status);
          return;
        }
        const data = await res.json();
        if (data.success && data.data) {
          if (data.data.categories) setCategories(data.data.categories);
          if (data.data.subPrograms) setSubPrograms(data.data.subPrograms);
          setGrades(data.data.grades || []);
          setSubjects(data.data.subjects || []);
          setRegisteredBooks(data.data.registeredBooks || []);
          setUnits(data.data.units || []);

          // Nếu chưa chọn môn hoặc môn đã chọn không tồn tại trong danh mục mới -> giữ rỗng
          if (!subjectName || !data.data.subjects || !data.data.subjects.includes(subjectName)) {
            setSelectedSubject("");
          }
        }
      } catch (err: any) {
        console.error("[CurriculumIngestionStudio] Lỗi tải cấu hình danh mục:", err);
      } finally {
        setIsLoadingContext(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchContextOptions(selectedCategory, selectedSubProgram, selectedGrade, selectedSubject);
  }, [selectedCategory, selectedSubProgram, selectedGrade, fetchContextOptions]);

  // Handlers for Cascading Resets
  const handleCategoryChange = (newCat: string) => {
    setSelectedCategory(newCat);
    setSelectedGrade("");
    setSelectedSubject("");
    setSelectedUnitTitle("");
    if (newCat === "pho_thong") {
      setSelectedSubProgram("vn_gdpt_2018");
      setEditionChoice("ket_noi");
      fetchContextOptions("pho_thong", "vn_gdpt_2018", "", "");
    } else if (newCat === "quoc_te") {
      setSelectedSubProgram("cambridge");
      setInternationalBook("Cambridge Checkpoint English Coursebook 7");
      fetchContextOptions("quoc_te", "cambridge", "", "");
    } else {
      setSelectedSubProgram("custom_school");
      setInternationalBook("Giáo trình Nội bộ");
      fetchContextOptions("khac", "custom_school", "", "");
    }
    setCustomBookName("");
    setCustomBookError("");
    setCustomProgramName("");
    setSelectedFile(null);
    setImportMessage(null);
  };

  const handleSubProgramChange = (newSub: string) => {
    setSelectedSubProgram(newSub);
    setSelectedGrade("");
    setSelectedSubject("");
    setSelectedUnitTitle("");
    if (newSub === "cambridge") {
      setInternationalBook("Cambridge Checkpoint English Coursebook 7");
    } else if (newSub === "ib") {
      setInternationalBook("IB MYP English Language Acquisition 2");
    }
    setSelectedFile(null);
    fetchContextOptions(selectedCategory, newSub, "", "");
  };

  const handleGradeChange = (newGrade: string) => {
    setSelectedGrade(newGrade);
    setSelectedSubject(""); // Reset môn học khi đổi lớp
    setSelectedUnitTitle("");
    setSelectedFile(null);
    // Khi khối lớp thay đổi, danh mục môn học GDPT 2018 sẽ tự động lọc tương ứng
    fetchContextOptions(selectedCategory, selectedSubProgram, newGrade, "");
  };

  const handleSubjectChange = (newSubject: string) => {
    setSelectedSubject(newSubject);
    setSelectedFile(null);
    fetchContextOptions(selectedCategory, selectedSubProgram, selectedGrade, newSubject);
  };

  // Validate Sách khác
  const handleCustomBookChange = (val: string) => {
    setCustomBookName(val);
    const trimmed = val.trim();
    if (!trimmed) {
      setCustomBookError("Tên bộ sách không được để trống.");
      return;
    }
    if (trimmed.toLowerCase().includes("kết nối tri thức") || trimmed.toLowerCase().includes("global success")) {
      setCustomBookError("Tên sách này thuộc bộ 'Kết nối tri thức với cuộc sống'. Vui lòng chọn mục phía trên.");
      return;
    }
    setCustomBookError("");
  };

  // Compute Active Book Name
  const getActiveBookName = (): string => {
    if (selectedCategory === "pho_thong") {
      return editionChoice === "ket_noi"
        ? "Bộ Kết Nối Tri Thức với cuộc sống"
        : customBookName.trim() || "Chưa nhập tên sách";
    }
    return internationalBook.trim() || "Giáo trình Quốc tế";
  };

  // Lấy mã chương trình thực tế gửi API
  const getEffectiveProgramCode = (): string => {
    if (selectedCategory === "pho_thong") return "vn_gdpt_2018";
    if (selectedCategory === "quoc_te") return selectedSubProgram;
    if (selectedSubProgram === "custom_input" && customProgramName.trim()) {
      return customProgramName.trim();
    }
    return "other_program";
  };

  // File Upload
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".xlsx") && !file.name.endsWith(".xls")) {
      setImportMessage({ type: "error", text: "Chỉ chấp nhận tệp bảng tính định dạng Excel (.xlsx, .xls)." });
      e.target.value = "";
      return;
    }

    if (selectedCategory === "pho_thong" && editionChoice === "khac" && !customBookName.trim()) {
      setCustomBookError("Vui lòng nhập tên bộ sách cụ thể trước khi chọn tệp!");
      setImportMessage({ type: "error", text: "Thiếu tên bộ sách cụ thể. Hãy điền tên sách trước khi nạp tệp." });
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
    setImportMessage({ type: "info", text: `Đã chọn tệp: ${file.name} (${(file.size / 1024).toFixed(1)} KB). Bấm "KIỂM TRA VÀ LƯU HỌC LIỆU" để tiếp tục.` });
    e.target.value = "";
  };

  // Thực hiện Kiểm tra (Dry-run) và phát hiện dữ liệu trùng
  const handleCheckAndImport = async () => {
    // 1. Kiểm tra bắt buộc chọn Khối lớp
    if (!selectedGrade) {
      setImportMessage({ type: "error", text: "Vui lòng chọn khối lớp." });
      return;
    }

    // 2. Kiểm tra bắt buộc chọn Môn học
    if (!selectedSubject) {
      setImportMessage({ type: "error", text: "Vui lòng chọn môn học." });
      return;
    }

    // 3. Kiểm tra tên sách khác nếu chọn
    if (selectedCategory === "pho_thong" && editionChoice === "khac" && !customBookName.trim()) {
      setCustomBookError("Vui lòng nhập tên bộ sách cụ thể!");
      setImportMessage({ type: "error", text: "Thiếu tên bộ sách cụ thể. Hãy điền tên sách trước khi nạp tệp." });
      return;
    }

    // 4. Kiểm tra tệp Excel đã chọn
    if (!selectedFile) {
      setImportMessage({ type: "error", text: "Vui lòng chọn tệp Excel trước khi kiểm tra và lưu." });
      return;
    }

    try {
      setIsImporting(true);
      setImportMessage(null);

      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("subject", selectedSubject);
      formData.append("grade", selectedGrade);
      formData.append("edition", getActiveBookName());
      formData.append("program", getEffectiveProgramCode());
      if (selectedUnitTitle.trim()) {
        formData.append("unitCode", selectedUnitTitle.trim());
      }
      formData.append("dryRun", "true"); // Bước kiểm tra trước

      const res = await fetch("/api/admin/curriculum/import-excel", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setExcelPreviewModal({
          isOpen: true,
          file: selectedFile,
          summary: null,
          duplicateAnalysis: null,
          validationErrors: data.validationErrors || [{ message: data.error || "Lỗi kiểm định tệp Excel." }],
          warnings: data.warnings || [],
          isExecuting: false,
          showDuplicateDialog: false,
        });
        return;
      }

      // Kiểm tra có dữ liệu trùng lặp không
      const dup = data.duplicateAnalysis;
      const hasDuplicates = dup && dup.duplicateCount > 0;

      setExcelPreviewModal({
        isOpen: true,
        file: selectedFile,
        summary: data,
        duplicateAnalysis: dup || null,
        validationErrors: [],
        warnings: data.warnings || [],
        isExecuting: false,
        showDuplicateDialog: hasDuplicates,
      });
    } catch (err: any) {
      setImportMessage({ type: "error", text: "Lỗi kiểm tra tệp: " + (err?.message || err) });
    } finally {
      setIsImporting(false);
    }
  };

  // Xác nhận nạp thật vào CSDL với lựa chọn xử lý trùng lặp
  const handleExecuteConfirmedImport = async (duplicateMode: "skip" | "update" | "cancel") => {
    if (duplicateMode === "cancel") {
      setExcelPreviewModal({ isOpen: false });
      return;
    }

    if (!excelPreviewModal.file) return;

    try {
      setExcelPreviewModal((prev) => ({ ...prev, isExecuting: true }));
      const formData = new FormData();
      formData.append("file", excelPreviewModal.file);
      formData.append("subject", selectedSubject);
      formData.append("grade", selectedGrade);
      formData.append("edition", getActiveBookName());
      formData.append("program", getEffectiveProgramCode());
      formData.append("duplicateMode", duplicateMode);
      if (selectedUnitTitle.trim()) {
        formData.append("unitCode", selectedUnitTitle.trim());
      }
      formData.append("dryRun", "false"); // Lưu thật

      const res = await fetch("/api/admin/curriculum/import-excel", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Không thể lưu dữ liệu vào cơ sở dữ liệu.");
      }

      const resMeta = data.result || {};
      const dupAnalysis = excelPreviewModal.duplicateAnalysis;

      setExcelPreviewModal({ isOpen: false });
      setSelectedFile(null);

      // Hiển thị màn hình thông báo lưu thành công chuyên sâu (Mục 5)
      setSuccessReport({
        isOpen: true,
        program: categories.find((c) => c.id === selectedCategory)?.name || "Chương trình Phổ thông",
        grade: grades.find((g) => g.code === selectedGrade)?.name || selectedGrade,
        subject: selectedSubject,
        book: getActiveBookName(),
        newKnowledgeCount: resMeta.termsCount || resMeta.insertedCount || 0,
        newQuestionsCount: resMeta.unitsCount || 0,
        answersAndOptionsCount: resMeta.lessonsCount || 0,
        knowledgeLinksCount: resMeta.termsCount || 0,
        updatedCount: resMeta.updatedCount || 0,
        skippedDuplicateCount: resMeta.skippedDuplicateCount || (duplicateMode === "skip" ? dupAnalysis?.duplicateCount || 0 : 0),
        totalErrors: 0,
        reviewStatus: "NEEDS_REVIEW",
      });

      // Làm mới lại bối cảnh
      fetchContextOptions(selectedCategory, selectedSubProgram, selectedGrade, selectedSubject);
    } catch (err: any) {
      alert("❌ " + (err?.message || "Lỗi khi lưu dữ liệu vào cơ sở dữ liệu."));
    } finally {
      setExcelPreviewModal((prev) => ({ ...prev, isExecuting: false }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Ẩn native file input */}
      <input
        type="file"
        ref={excelInputRef}
        className="hidden"
        accept=".xlsx,.xls"
        onChange={handleFileSelect}
      />

      {/* Header Bar */}
      <div className="bg-white rounded-3xl border border-[#D9E8F8] p-6 lg:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-blue-50 text-blue-700 border border-blue-200">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                Học Liệu Chuẩn Lớp 1 - 12 (Zero AI)
              </span>
              <span className="text-xs font-semibold text-slate-500">
                Đa Chương Trình • Đa Môn • Đa Bộ Sách
              </span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-extrabold text-[#10234A] tracking-tight">
              TRUNG TÂM NHẬP HỌC LIỆU CHUẨN GVCN
            </h1>
            <p className="text-xs text-slate-600 max-w-2xl leading-relaxed">
              Quy trình nhập dữ liệu bảng tính Excel theo chuẩn sư phạm, phân lập theo từng chương trình đào tạo. Dữ liệu sau khi nạp được lưu trữ an toàn ở trạng thái <strong>CHỜ DUYỆT (NEEDS_REVIEW)</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => fetchContextOptions(selectedCategory, selectedSubProgram, selectedGrade, selectedSubject)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 transition-colors cursor-pointer"
              title="Làm mới cấu hình bối cảnh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingContext ? "animate-spin" : ""}`} />
              <span>Làm mới danh mục</span>
            </button>

            <Link
              href="/admin/hoc-lieu/kiem-duyet"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Vào Kiểm Duyệt (04D)</span>
            </Link>

            <Link
              href="/admin/ngan-hang-cau-hoi"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-slate-800 hover:bg-slate-900 shadow-sm transition-all cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
              <span>Ngân Hàng Câu Hỏi</span>
            </Link>
          </div>
        </div>

        {/* Thông báo trạng thái */}
        {importMessage && (
          <div
            className={`mt-5 p-4 rounded-2xl text-xs font-bold flex items-center justify-between border animate-in fade-in ${
              importMessage.type === "success"
                ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                : importMessage.type === "error"
                ? "bg-rose-50 text-rose-900 border-rose-300"
                : "bg-blue-50 text-blue-900 border-blue-200"
            }`}
          >
            <div className="flex items-center gap-2.5">
              {importMessage.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : importMessage.type === "error" ? (
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              ) : (
                <Info className="w-5 h-5 text-blue-600 shrink-0" />
              )}
              <span>{importMessage.text}</span>
            </div>
            <button
              onClick={() => setImportMessage(null)}
              className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Xóa bỏ banner vàng tự động theo yêu cầu để tránh báo lỗi giả khi mở trang */}
      </div>

      {/* Main Form Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Cascading Selector (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-[#D9E8F8] p-6 shadow-sm space-y-5">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#10234A] flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-[#1261FF]" />
                1. Bộ Chọn Ngữ Cảnh Dữ Liệu (Cascading Selector)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Thứ tự: Chương Trình → Khối Lớp/Year → Môn Học → Bộ Sách/Giáo Trình → Unit/Chủ Đề
              </p>
            </div>

            {/* Bước 1: Chương trình Đào tạo (3 Cấp độ cao) */}
            <div className="space-y-3">
              <label className="text-xs font-extrabold text-slate-800 block">
                [1] Chương trình đào tạo:
              </label>

              {/* 3 Lựa chọn cấp cao */}
              <div className="grid grid-cols-3 gap-2.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`py-3 px-3 rounded-2xl border text-xs font-extrabold transition-all text-center cursor-pointer ${
                      selectedCategory === cat.id
                        ? "bg-blue-50 border-[#1261FF] text-blue-900 shadow-2xs"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold"
                    }`}
                  >
                    {cat.name.replace("Chương trình ", "")}
                  </button>
                ))}
              </div>

              {/* Nhánh A: Chương trình Quốc tế -> Chọn Cambridge, IB hoặc Quốc tế khác */}
              {selectedCategory === "quoc_te" && (
                <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200 space-y-2 animate-in fade-in">
                  <label className="text-xs font-extrabold text-indigo-950 block">
                    Chọn hệ chương trình quốc tế:
                  </label>
                  <select
                    value={selectedSubProgram}
                    onChange={(e) => handleSubProgramChange(e.target.value)}
                    className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-indigo-300 bg-white focus:outline-none focus:border-indigo-600"
                  >
                    {subPrograms.map((sp) => (
                      <option key={sp.id} value={sp.id}>
                        {sp.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Nhánh B: Chương trình Khác -> Nhập tên hoặc chọn chương trình */}
              {selectedCategory === "khac" && (
                <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-300 space-y-2.5 animate-in fade-in">
                  <label className="text-xs font-extrabold text-amber-950 block">
                    Khai báo chương trình đào tạo khác:
                  </label>
                  <select
                    value={selectedSubProgram}
                    onChange={(e) => handleSubProgramChange(e.target.value)}
                    className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white focus:outline-none focus:border-amber-600"
                  >
                    <option value="custom_school">Chương trình Riêng của Nhà Trường</option>
                    <option value="custom_input">Khai báo tên chương trình mới...</option>
                  </select>

                  {selectedSubProgram === "custom_input" && (
                    <input
                      type="text"
                      placeholder="Nhập tên chương trình đào tạo cụ thể..."
                      value={customProgramName}
                      onChange={(e) => setCustomProgramName(e.target.value)}
                      className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-amber-300 bg-white focus:outline-none focus:border-amber-600"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Bước 2: Khối lớp / Year */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-800 block">
                  [2] Khối lớp / Year / Stage: <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedGrade}
                  onChange={(e) => handleGradeChange(e.target.value)}
                  className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#1261FF]"
                >
                  <option value="">Chọn lớp</option>
                  {grades.map((g) => (
                    <option key={g.id} value={g.code}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Bước 3: Môn học */}
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-slate-800 block">
                  [3] Môn học theo chương trình: <span className="text-rose-500">*</span>
                </label>
                <select
                  value={selectedSubject}
                  disabled={!selectedGrade || isLoadingContext}
                  onChange={(e) => handleSubjectChange(e.target.value)}
                  className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 disabled:bg-slate-100 disabled:text-slate-400 focus:bg-white focus:outline-none focus:border-[#1261FF]"
                >
                  {!selectedGrade ? (
                    <option value="">Vui lòng chọn khối lớp trước</option>
                  ) : (
                    <>
                      <option value="">Chọn môn học</option>
                      {subjects.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Bước 4: Bộ sách / Giáo trình */}
            <div className="space-y-2 pt-2 border-t border-slate-100">
              <label className="text-xs font-extrabold text-slate-800 block">
                [4] Bộ sách / Giáo trình dữ liệu:
              </label>

              {/* Trường hợp A: Chương trình Phổ thông GDPT 2018 */}
              {selectedCategory === "pho_thong" ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <label
                      className={`p-3 rounded-2xl border cursor-pointer flex items-center gap-2.5 transition-all ${
                        editionChoice === "ket_noi"
                          ? "bg-blue-50/90 border-[#1261FF] text-blue-950 font-extrabold shadow-2xs"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-bold"
                      }`}
                    >
                      <input
                        type="radio"
                        name="edition_choice"
                        value="ket_noi"
                        checked={editionChoice === "ket_noi"}
                        onChange={() => {
                          setEditionChoice("ket_noi");
                          setCustomBookError("");
                        }}
                        className="w-4 h-4 text-[#1261FF] focus:ring-0 cursor-pointer"
                      />
                      <span className="text-xs">Kết nối tri thức với cuộc sống</span>
                    </label>

                    <label
                      className={`p-3 rounded-2xl border cursor-pointer flex items-center gap-2.5 transition-all ${
                        editionChoice === "khac"
                          ? "bg-amber-50/90 border-amber-500 text-amber-950 font-extrabold shadow-2xs"
                          : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 font-bold"
                      }`}
                    >
                      <input
                        type="radio"
                        name="edition_choice"
                        value="khac"
                        checked={editionChoice === "khac"}
                        onChange={() => setEditionChoice("khac")}
                        className="w-4 h-4 text-amber-600 focus:ring-0 cursor-pointer"
                      />
                      <span className="text-xs">Sách khác (Nhập tên sách)</span>
                    </label>
                  </div>

                  {/* Nhập tên Sách khác */}
                  {editionChoice === "khac" && (
                    <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-300 space-y-2 animate-in fade-in">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-extrabold text-amber-950 block">
                          Tên bộ sách cụ thể: <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] text-amber-800">
                          Ví dụ: Cánh Diều, Chân Trời Sáng Tạo, Friends Plus...
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Nhập chính xác tên bộ sách..."
                        value={customBookName}
                        onChange={(e) => handleCustomBookChange(e.target.value)}
                        className={`w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border bg-white focus:outline-none ${
                          customBookError
                            ? "border-rose-400 text-rose-900 focus:border-rose-600"
                            : "border-amber-300 text-slate-900 focus:border-blue-600"
                        }`}
                      />
                      {customBookError ? (
                        <p className="text-[11px] font-bold text-rose-600 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{customBookError}</span>
                        </p>
                      ) : customBookName.trim() ? (
                        <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Tên bộ sách hợp lệ. Sẽ được phân tách độc lập trong CSDL.</span>
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>
              ) : (
                /* Trường hợp B: Chương trình Quốc tế / Riêng */
                <div className="space-y-2">
                  <input
                    type="text"
                    required
                    placeholder="Nhập tên giáo trình / ấn bản quốc tế..."
                    value={internationalBook}
                    onChange={(e) => setInternationalBook(e.target.value)}
                    className="w-full text-xs font-bold px-3.5 py-2.5 rounded-xl border border-blue-200 bg-blue-50/30 text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                  <p className="text-[10px] text-slate-500">
                    💡 Khối lớp, giáo trình và thang đo quốc tế được cấu hình riêng, không áp đặt tương đương với lớp Việt Nam.
                  </p>
                </div>
              )}
            </div>

            {/* Bước 5: Unit / Bài / Chủ đề */}
            <div className="space-y-1.5 pt-2 border-t border-slate-100">
              <label className="text-xs font-extrabold text-slate-800 flex items-center justify-between">
                <span>[5] Tên bài / Unit / Chủ đề (Không bắt buộc)</span>
                <span className="text-[10px] text-slate-500">
                  Tùy chọn, có thể để trống
                </span>
              </label>
              <input
                type="text"
                placeholder="Nhập tên bài hoặc chủ đề, ví dụ: Unit 1 – Hobbies"
                value={selectedUnitTitle}
                onChange={(e) => setSelectedUnitTitle(e.target.value)}
                className="w-full text-xs font-semibold px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-[#1261FF]"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Template Download & Excel Upload (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Section 2: Tải Mẫu Excel Chuẩn V2.0 */}
          <div className="bg-white rounded-3xl border border-[#D9E8F8] p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-extrabold text-[#10234A] flex items-center gap-2">
                <Download className="w-5 h-5 text-indigo-600" />
                2. Tải Mẫu Excel Chuẩn V2.0
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Tệp bảng tính 6 sheet chuẩn hóa toàn diện (Lớp 1 - 12)
              </p>
            </div>

            {/* Group 1: Mẫu Kiến Thức */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-all space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-blue-950 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-600" />
                  Mẫu Kiến Thức Chuẩn (Core + Chuyên môn)
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  6 Sheet
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Bao gồm: KNOWLEDGE_CORE, ENGLISH_SPECIALIZED, MATH_SPECIALIZED (LaTeX), DICTIONARY...
              </p>
              <a
                href={`/api/admin/curriculum/excel-template?type=knowledge&program=${encodeURIComponent(
                  getEffectiveProgramCode()
                )}&grade=${encodeURIComponent(selectedGrade || "grade-7")}&gradeLabel=${encodeURIComponent(
                  grades.find((g) => g.code === selectedGrade)?.name || (selectedGrade ? selectedGrade : "Lớp 7")
                )}&subject=${encodeURIComponent(selectedSubject || "Tiếng Anh")}&bookSeries=${encodeURIComponent(
                  getActiveBookName()
                )}&bookTitle=${encodeURIComponent(getActiveBookName())}&unit=${encodeURIComponent(
                  selectedUnitTitle.trim()
                )}`}
                onClick={(e) => {
                  if (!selectedGrade || !selectedSubject) {
                    e.preventDefault();
                    setImportMessage({
                      type: "error",
                      text: "Vui lòng chọn khối lớp và môn học trước khi tải mẫu Excel để hệ thống gắn đúng ngữ cảnh.",
                    });
                  }
                }}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải GVCN_KIEN_THUC_CHUAN.xlsx (v2.1)</span>
              </a>
            </div>

            {/* Group 2: Mẫu Ngân Hàng Câu Hỏi */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-slate-50 transition-all space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-indigo-950 flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-600" />
                  Mẫu Ngân Hàng Câu Hỏi & Barem Điểm
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                  6 Sheet
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Bao gồm: QUESTIONS, OPTIONS, ANSWERS_AND_RUBRICS, QUESTION_KNOWLEDGE...
              </p>
              <a
                href={`/api/admin/curriculum/excel-template?type=questions&program=${encodeURIComponent(
                  getEffectiveProgramCode()
                )}&grade=${encodeURIComponent(selectedGrade || "grade-7")}&gradeLabel=${encodeURIComponent(
                  grades.find((g) => g.code === selectedGrade)?.name || (selectedGrade ? selectedGrade : "Lớp 7")
                )}&subject=${encodeURIComponent(selectedSubject || "Tiếng Anh")}&bookSeries=${encodeURIComponent(
                  getActiveBookName()
                )}&bookTitle=${encodeURIComponent(getActiveBookName())}&unit=${encodeURIComponent(
                  selectedUnitTitle.trim()
                )}`}
                onClick={(e) => {
                  if (!selectedGrade || !selectedSubject) {
                    e.preventDefault();
                    setImportMessage({
                      type: "error",
                      text: "Vui lòng chọn khối lớp và môn học trước khi tải mẫu Excel để hệ thống gắn đúng ngữ cảnh.",
                    });
                  }
                }}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-2xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải GVCN_NGAN_HANG_CAU_HOI.xlsx (v2.1)</span>
              </a>
            </div>
          </div>

          {/* Section 3: Khu vực Upload & Nhập Dữ Liệu */}
          <div className="bg-white rounded-3xl border border-emerald-200 p-6 shadow-sm space-y-4">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-emerald-950 flex items-center gap-2">
                  <Upload className="w-5 h-5 text-emerald-600" />
                  3. TẢI FILE EXCEL VÀ NHẬP DỮ LIỆU
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Kiểm tra tính toàn vẹn và lưu học liệu vào cơ sở dữ liệu
                </p>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                100% Nội bộ
              </span>
            </div>

            {/* Chọn file box */}
            <div className="border-2 border-dashed border-emerald-300 rounded-2xl p-4 bg-emerald-50/30 text-center space-y-2">
              <FileSpreadsheet className="w-8 h-8 text-emerald-600 mx-auto" />
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {selectedFile ? selectedFile.name : "Chưa chọn tệp Excel"}
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {selectedFile
                    ? `${(selectedFile.size / 1024).toFixed(1)} KB • Sẵn sàng kiểm tra`
                    : "Hỗ trợ tệp 4 sheet hoặc 6 sheet chuẩn"}
                </p>
              </div>

              <div className="pt-1 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => excelInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50 shadow-2xs transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{selectedFile ? "Chọn tệp khác" : "Chọn tệp Excel (.xlsx)"}</span>
                </button>

                {selectedFile && (
                  <button
                    type="button"
                    onClick={() => setSelectedFile(null)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Bỏ chọn tệp"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Nút hành động Kiểm Tra Và Lưu */}
            <button
              type="button"
              onClick={handleCheckAndImport}
              disabled={isImporting}
              className="w-full py-3 rounded-2xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 disabled:opacity-50 cursor-pointer"
            >
              {isImporting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Đang kiểm tra tính toàn vẹn dữ liệu...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>KIỂM TRA VÀ LƯU HỌC LIỆU</span>
                </>
              )}
            </button>

            <div className="text-[10px] text-emerald-900 bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                Toàn bộ dữ liệu kiểm định đạt chuẩn sẽ được lưu trữ với trạng thái{" "}
                <strong>CHỜ DUYỆT (NEEDS_REVIEW)</strong>.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* HỘP THOẠI XÁC NHẬN KIỂM TRA & PHÁT HIỆN DỮ LIỆU ĐÃ TỒN TẠI (MỤC 3 & 4) */}
      {excelPreviewModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-extrabold text-[#10234A] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  {excelPreviewModal.showDuplicateDialog ? "PHÁT HIỆN DỮ LIỆU ĐÃ TỒN TẠI" : "Kết Quả Kiểm Tra Tính Toàn Vẹn Tệp"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tệp: <strong>{excelPreviewModal.file?.name}</strong> • Ngữ cảnh: <strong>{getActiveBookName()}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExcelPreviewModal({ isOpen: false })}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Trạng thái Lỗi Kiểm Định */}
            {excelPreviewModal.validationErrors && excelPreviewModal.validationErrors.length > 0 ? (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-300 text-rose-950 text-xs font-bold flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  <span>
                    Phát hiện {excelPreviewModal.validationErrors.length} lỗi nội dung hoặc barem. Hệ thống dừng thao tác và không lưu vào cơ sở dữ liệu!
                  </span>
                </div>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {excelPreviewModal.validationErrors.map((err, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-50 border border-rose-200 text-xs text-rose-900">
                      <span className="font-bold">Sheet [{err.sheet || "CHUNG"}] Hàng {err.row || "-"}:</span> {err.message}
                    </div>
                  ))}
                </div>
              </div>
            ) : excelPreviewModal.showDuplicateDialog && excelPreviewModal.duplicateAnalysis ? (
              /* HỘP THOẠI PHÁT HIỆN DỮ LIỆU TRÙNG (YÊU CẦU MỤC 3) */
              <div className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs font-bold flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                  <span>
                    Phát hiện {excelPreviewModal.duplicateAnalysis.duplicateCount} bản ghi đã tồn tại trong cơ sở dữ liệu.
                  </span>
                </div>

                {/* Thống kê chi tiết số lượng */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Bản ghi mới</p>
                    <p className="text-lg font-black text-emerald-600">{excelPreviewModal.duplicateAnalysis.newCount}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Bản ghi trùng</p>
                    <p className="text-lg font-black text-amber-600">{excelPreviewModal.duplicateAnalysis.duplicateCount}</p>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                    <p className="text-[10px] text-slate-500 font-bold uppercase">Có thay đổi nội dung</p>
                    <p className="text-lg font-black text-blue-600">{excelPreviewModal.duplicateAnalysis.changedCount}</p>
                  </div>
                </div>

                {/* Bảng chi tiết mã, tên, giá trị hiện tại vs đề xuất */}
                <div className="space-y-1.5">
                  <p className="text-xs font-extrabold text-slate-800">Danh sách bản ghi trùng lặp đối soát:</p>
                  <div className="max-h-48 overflow-y-auto space-y-2 pr-1">
                    {excelPreviewModal.duplicateAnalysis.details.map((item, idx) => (
                      <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50 text-[11px] space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-slate-900">
                            [{item.recordType}] {item.code}: {item.title}
                          </span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                            item.reviewStatus === "NEEDS_REVIEW"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}>
                            {item.reviewStatus}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-600 pt-1 border-t border-slate-100">
                          <div>
                            <span className="font-semibold text-slate-500">Giá trị hiện tại:</span>
                            <p className="truncate text-slate-700">{item.currentValue}</p>
                          </div>
                          <div>
                            <span className="font-semibold text-blue-600">Đề xuất cập nhật:</span>
                            <p className="truncate text-blue-900">{item.proposedValue}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3 Lựa chọn hành động theo quy tắc */}
                <div className="p-3.5 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs space-y-2">
                  <p className="font-extrabold text-blue-950">Chọn phương án xử lý dữ liệu trùng:</p>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleExecuteConfirmedImport("skip")}
                      disabled={excelPreviewModal.isExecuting}
                      className="flex-1 py-2.5 px-3 rounded-xl font-bold bg-white text-slate-800 hover:bg-slate-100 border border-slate-300 text-center cursor-pointer text-xs"
                    >
                      1. Bỏ qua trùng, chỉ thêm mới ({excelPreviewModal.duplicateAnalysis.newCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExecuteConfirmedImport("update")}
                      disabled={excelPreviewModal.isExecuting}
                      className="flex-1 py-2.5 px-3 rounded-xl font-extrabold bg-blue-600 text-white hover:bg-blue-700 text-center cursor-pointer text-xs"
                    >
                      2. Cập nhật các bản ghi được phép
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExecuteConfirmedImport("cancel")}
                      disabled={excelPreviewModal.isExecuting}
                      className="py-2.5 px-3 rounded-xl font-bold bg-slate-200 text-slate-700 hover:bg-slate-300 text-center cursor-pointer text-xs"
                    >
                      3. Hủy bỏ
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Trạng thái Tệp Hoàn Toàn Mới Hợp Lệ */
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>
                    Tệp Excel hợp lệ! Cấu trúc bảng tính, liên kết ma trận và barem điểm đạt chuẩn sư phạm.
                  </span>
                </div>

                {excelPreviewModal.summary && (
                  <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                    <p className="font-extrabold text-slate-800">Thống kê nội dung phát hiện:</p>
                    <ul className="list-disc pl-5 text-slate-600 space-y-1 text-[11px]">
                      <li>Loại tài liệu: <strong>{excelPreviewModal.summary.workbookType || "COMBINED"}</strong></li>
                      <li>Số lượng bản ghi sẵn sàng nạp: <strong>{excelPreviewModal.summary.itemsCount || 0} mục</strong></li>
                      <li>Trạng thái lưu trữ mặc định: <strong className="text-amber-700">NEEDS_REVIEW (Chờ kiểm duyệt)</strong></li>
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* Warnings nếu có */}
            {excelPreviewModal.warnings && excelPreviewModal.warnings.length > 0 && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs space-y-1">
                <span className="font-bold flex items-center gap-1 text-amber-800">
                  <AlertCircle className="w-3.5 h-3.5" /> Lưu ý cảnh báo:
                </span>
                <ul className="list-disc pl-5 text-[11px] text-amber-900 space-y-0.5">
                  {excelPreviewModal.warnings.map((w, idx) => (
                    <li key={idx}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions (Khi không có dữ liệu trùng) */}
            {!excelPreviewModal.showDuplicateDialog && (
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setExcelPreviewModal({ isOpen: false })}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Đóng
                </button>

                {(!excelPreviewModal.validationErrors || excelPreviewModal.validationErrors.length === 0) && (
                  <button
                    type="button"
                    onClick={() => handleExecuteConfirmedImport("skip")}
                    disabled={excelPreviewModal.isExecuting}
                    className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {excelPreviewModal.isExecuting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Đang lưu vào cơ sở dữ liệu...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Xác Nhận Lưu Vào Cơ Sở Dữ Liệu</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MÀN HÌNH BÁO CÁO LƯU THÀNH CÔNG (MỤC 5) */}
      {successReport && successReport.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full p-6 space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-emerald-950">
                  LƯU HỌC LIỆU THÀNH CÔNG
                </h3>
                <p className="text-xs text-slate-500">
                  Dữ liệu đã được ghi nhận an toàn vào cơ sở dữ liệu Supabase DEV
                </p>
              </div>
            </div>

            {/* Thông tin ngữ cảnh & số lượng chi tiết */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2 text-slate-700">
                <div>
                  <span className="font-semibold text-slate-500">Chương trình:</span>{" "}
                  <strong className="text-slate-900">{successReport.program}</strong>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Khối lớp:</span>{" "}
                  <strong className="text-slate-900">{successReport.grade}</strong>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Môn học:</span>{" "}
                  <strong className="text-slate-900">{successReport.subject}</strong>
                </div>
                <div>
                  <span className="font-semibold text-slate-500">Bộ sách:</span>{" "}
                  <strong className="text-slate-900">{successReport.book}</strong>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-center">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Kiến thức mới</p>
                  <p className="text-base font-black text-emerald-700">{successReport.newKnowledgeCount}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-center">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Câu hỏi mới</p>
                  <p className="text-base font-black text-blue-700">{successReport.newQuestionsCount}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-center">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Đáp án & Lựa chọn</p>
                  <p className="text-base font-black text-indigo-700">{successReport.answersAndOptionsCount}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-center">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Liên kết kiến thức</p>
                  <p className="text-base font-black text-purple-700">{successReport.knowledgeLinksCount}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-center">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Đã cập nhật</p>
                  <p className="text-base font-black text-amber-700">{successReport.updatedCount}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-center">
                  <p className="text-[10px] text-slate-500 font-bold uppercase">Trùng được bỏ qua</p>
                  <p className="text-base font-black text-slate-600">{successReport.skippedDuplicateCount}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                <span className="text-slate-600">
                  Trạng thái lưu: <strong className="text-amber-800 font-black">NEEDS_REVIEW (Chờ kiểm duyệt)</strong>
                </span>
                <span className="text-emerald-700 font-bold text-[11px]">
                  Tổng số lỗi: 0
                </span>
              </div>
            </div>

            {/* Các nút điều hướng theo Mục 5 */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <Link
                href="/admin/hoc-lieu/kiem-duyet"
                className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
              >
                XEM HỌC LIỆU ĐÃ LƯU
              </Link>

              <button
                type="button"
                onClick={() => setSuccessReport(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-extrabold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all cursor-pointer"
              >
                TIẾP TỤC NHẬP DỮ LIỆU
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
