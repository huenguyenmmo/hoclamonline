"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { LeadFormSettings, DEFAULT_LEAD_FORM_SETTINGS, CourseFormItem } from '@/types/form-settings';
import {
  Award,
  CheckCircle2,
  Play,
  Users,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Zap,
  Target,
  BookOpen,
  Layers,
  Cpu,
  Video,
  ImageIcon,
  Share2,
  Send,
  MessageCircle,
  HelpCircle,
  PhoneCall,
  Star,
  Clock,
  Trophy,
  ChevronDown,
  Check,
  ExternalLink,
  Flame,
  Bot,
  BarChart3,
  MonitorPlay,
  Wand2,
  DollarSign,
  HeartHandshake,
  Workflow,
  Eye,
  Calendar,
  MapPin,
  User,
  X,
} from 'lucide-react';

interface ExpertTrainerHueNguyenPageProps {
  onRegisterClick?: () => void;
  onConsultClick?: () => void;
}

export function ExpertTrainerHueNguyenPage({
  onRegisterClick,
  onConsultClick,
}: ExpertTrainerHueNguyenPageProps) {
  // Trạng thái FAQ đóng/mở
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  // Modal xem ảnh phóng to
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // State form đăng ký khóa học cuối trang
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    courseName: '',
    referrerName: '',
    referrerPhone: '',
    reason: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Cấu hình Form Đăng Ký từ Quản Trị CMS
  const [leadSettings, setLeadSettings] = useState<LeadFormSettings>(DEFAULT_LEAD_FORM_SETTINGS);

  // Danh sách khóa học nạp từ Database / Lead Form Settings
  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<any | null>(null);
  const [showCourseInfoModal, setShowCourseInfoModal] = useState(false);

  // Danh sách khóa học hợp lệ hiển thị trên form (chỉ lấy khóa học được tick chọn enabled !== false)
  const availableFormCourses = useMemo(() => {
    if (leadSettings?.courses && Array.isArray(leadSettings.courses) && leadSettings.courses.length > 0) {
      const active = leadSettings.courses.filter((c: CourseFormItem) => c.enabled !== false);
      if (active.length > 0) return active;
    }
    if (coursesList.length > 0) return coursesList;
    return [];
  }, [leadSettings?.courses, coursesList]);

  useEffect(() => {
    // 1. Nạp cấu hình Form từ API
    const fetchLeadSettings = async () => {
      try {
        const res = await fetch('/api/lead-form-settings');
        const data = await res.json();
        if (data.success && data.settings) {
          setLeadSettings(data.settings);
          // Tự động chọn khóa học đầu tiên nếu có khóa học được tick hiển thị
          if (Array.isArray(data.settings.courses)) {
            const active = data.settings.courses.filter((c: CourseFormItem) => c.enabled !== false);
            if (active.length > 0) {
              setFormData((prev) => ({
                ...prev,
                courseName: prev.courseName || active[0].title,
              }));
              setSelectedCourseForModal((prev: any) => prev || active[0]);
            }
          }
        }
      } catch (err) {
        console.warn('Lỗi fetch cấu hình lead form:', err);
      }
    };
    fetchLeadSettings();

    // 2. Nạp danh sách khóa học fallback từ DB
    const fetchCourses = async () => {
      try {
        const res = await fetch('/api/courses');
        const data = await res.json();
        if (data.courses && Array.isArray(data.courses) && data.courses.length > 0) {
          setCoursesList(data.courses);
          // Mặc định chọn khóa học đầu tiên cho form nếu chưa chọn
          setFormData((prev) => {
            if (!prev.courseName && data.courses[0]) {
              return { ...prev, courseName: data.courses[0].title };
            }
            return prev;
          });
          setSelectedCourseForModal((prev: any) => prev || data.courses[0]);
        }
      } catch (err) {
        console.warn('Lỗi fetch danh sách khóa học cho form:', err);
      }
    };
    fetchCourses();

    // 3. Nếu điều hướng tới /gioi-thieu#form-dang-ky thì cuộn mượt tới form đăng ký
    if (typeof window !== 'undefined' && window.location.hash === '#form-dang-ky') {
      setTimeout(() => {
        document.getElementById('form-dang-ky')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 180);
    }
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanFullName = formData.fullName.trim();
    const cleanPhone = formData.phone.trim();
    const cleanEmail = formData.email.trim();
    const cleanAddress = formData.address.trim();
    const cleanCourseName =
      formData.courseName.trim() ||
      (availableFormCourses.length > 0 ? availableFormCourses[0].title : 'Khóa học chung');
    const cleanReferrerName = formData.referrerName.trim();
    const cleanReferrerPhone = formData.referrerPhone.trim();
    const cleanReason = formData.reason.trim();

    // Ràng buộc động dựa trên cấu hình trang quản trị
    const reqName = leadSettings.fields.fullName.enabled && leadSettings.fields.fullName.required;
    const reqPhone = leadSettings.fields.phone.enabled && leadSettings.fields.phone.required;
    const reqEmail = leadSettings.fields.email.enabled && leadSettings.fields.email.required;
    const reqCourse =
      leadSettings.fields.courseSelect?.enabled && leadSettings.fields.courseSelect?.required;

    const scrollToForm = () => {
      if (typeof window !== 'undefined') {
        const formEl = document.getElementById('form-dang-ky');
        if (formEl) {
          formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    };

    if (reqName && !cleanFullName) {
      setFormError('Vui lòng điền Họ và tên của bạn.');
      scrollToForm();
      return;
    }
    if (reqPhone && !cleanPhone) {
      setFormError('Vui lòng điền Số điện thoại (Zalo) của bạn.');
      scrollToForm();
      return;
    }
    if (reqEmail) {
      if (!cleanEmail) {
        setFormError('Vui lòng điền địa chỉ Email của bạn.');
        scrollToForm();
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setFormError('Địa chỉ Email không đúng định dạng. Vui lòng kiểm tra lại.');
        scrollToForm();
        return;
      }
    }
    if (reqCourse && !cleanCourseName) {
      setFormError('Vui lòng chọn khóa học bạn muốn tham gia.');
      scrollToForm();
      return;
    }

    setFormSubmitting(true);
    setFormError(null);
    try {
      const payloadToSend = {
        fullName: cleanFullName,
        phone: cleanPhone,
        email: cleanEmail,
        address: cleanAddress,
        courseName: cleanCourseName,
        referrerName: cleanReferrerName,
        referrerPhone: cleanReferrerPhone,
        reason: cleanReason,
      };

      const res = await fetch('/api/lead-registration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payloadToSend),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setFormSuccess(true);
        setShowSuccessModal(true); // Mở popup thành công ngay chính giữa màn hình (đặc biệt tối ưu cho người dùng Mobile)
        if (data.successState) {
          setLeadSettings((prev) => ({
            ...prev,
            funnel: data.funnel || prev.funnel,
            successState: data.successState || prev.successState,
          }));
        }

        // Tự động cuộn mượt mà đưa khối thông báo thành công vào đúng tầm mắt người dùng
        if (typeof window !== 'undefined') {
          setTimeout(() => {
            const formEl = document.getElementById('form-dang-ky');
            if (formEl) {
              formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }, 80);
        }
      } else {
        setFormError(data.error || 'Có lỗi xảy ra, vui lòng thử lại.');
        scrollToForm();
      }
    } catch {
      setFormError('Không thể kết nối máy chủ. Vui lòng thử lại hoặc nhắn Zalo 0975949538.');
      scrollToForm();
    } finally {
      setFormSubmitting(false);
    }
  };

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex(openFaqIndex === idx ? null : idx);
  };

  const handleCallHotline = () => {
    if (typeof window !== 'undefined') {
      window.open('https://zalo.me/0975949538', '_blank');
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF8F6] text-[#111827] overflow-x-hidden">
      {/* ========================================================================= */}
      {/* 1. HERO SECTION: ĐỊNH VỊ CHUYÊN GIA & THÔNG ĐIỆP BÙNG NỔ                  */}
      {/* ========================================================================= */}
      <section className="relative pt-12 pb-20 md:pt-16 md:pb-28 overflow-hidden bg-gradient-to-b from-[#FFF0ED] via-[#FFF8F6] to-[#FFF8F6] border-b border-[#F2D9D3]">
        {/* Ambient Glows */}
        <div className="absolute top-0 right-1/4 -mt-20 w-96 h-96 bg-gradient-to-br from-[#FF914D]/25 to-[#C45050]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 left-0 -ml-20 w-80 h-80 bg-gradient-to-tr from-amber-400/20 to-orange-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            
            {/* Cột trái: Tiêu đề & Thông điệp định vị */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              {/* Badge Định Vị */}
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#D97777]/50 shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[#FF914D] animate-ping" />
                <span className="text-xs font-black uppercase tracking-wider bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                  CHUYÊN GIA ĐÀO TẠO &amp; THỰC CHIẾN ỨNG DỤNG AI AGENT 2026
                </span>
              </div>

              {/* Tiêu đề chính */}
              <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-black text-[#111827] tracking-tight leading-[1.2]">
                Hành Trình Chuyển Hóa Vận Hành{' '}
                <span className="bg-gradient-to-r from-[#FF914D] via-[#E25C38] to-[#C45050] bg-clip-text text-transparent">
                  Bằng Trí Tuệ Nhân Tạo
                </span>{' '}
                &amp; Xây Dựng Hệ Thống 1 Người Bán Hàng 24/7
              </h1>

              {/* Mô tả phụ đề sâu sắc */}
              <p className="text-base sm:text-lg text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto lg:mx-0">
                Không dạy lý thuyết suông. Huệ Nguyễn đồng hành giúp bạn biến một cá nhân bình thường thành người nắm trong tay sức mạnh của cả một <strong>Agency 10 người</strong>: tự động sản xuất video triệu view, nuôi kênh đa nền tảng, tạo hình ảnh thương hiệu đỉnh cao, đăng bài tự động và thiết lập cỗ máy vận hành 24/7.
              </p>

              {/* 4 Thước Đo Bằng Chứng Số Thực Tế */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 pt-2">
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#F2D9D3] shadow-xs text-center">
                  <div className="text-2xl sm:text-3xl font-black text-[#DC2626] tracking-tight">28.1M+</div>
                  <div className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">Lượt xem thực tế</div>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#F2D9D3] shadow-xs text-center">
                  <div className="text-2xl sm:text-3xl font-black text-[#FF914D] tracking-tight">64.2K+</div>
                  <div className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">Người theo dõi</div>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#F2D9D3] shadow-xs text-center">
                  <div className="text-2xl sm:text-3xl font-black text-emerald-600 tracking-tight">7 Trợ Lý</div>
                  <div className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">AI chạy việc 24/7</div>
                </div>
                <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#F2D9D3] shadow-xs text-center">
                  <div className="text-2xl sm:text-3xl font-black text-indigo-600 tracking-tight">100%</div>
                  <div className="text-[11px] sm:text-xs font-bold text-slate-600 mt-0.5">Thực chiến ra việc</div>
                </div>
              </div>

              {/* Nút Kêu Gọi Hành Động Hero */}
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <button
                  type="button"
                  onClick={handleCallHotline}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#FF914D] via-[#E25C38] to-[#C45050] text-white font-black text-sm sm:text-base tracking-wide shadow-lg shadow-[#FF914D]/30 hover:shadow-[#C45050]/40 hover:-translate-y-0.5 transition-all cursor-pointer flex items-center justify-center gap-2.5"
                >
                  <MessageCircle className="w-5 h-5" />
                  <span>Đăng Ký Tư Vấn Cùng Huệ Nguyễn</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Cam kết ngắn */}
              <div className="flex items-center justify-center lg:justify-start gap-4 text-xs text-slate-500 font-medium pt-1">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Cầm tay chỉ việc 1-1
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#FF914D]" /> Thực hành trực tiếp trên máy
                </span>
              </div>
            </div>

            {/* Cột phải: Hình ảnh thực tế Chị Huệ đứng lớp học */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                {/* Viền gradient sang trọng */}
                <div className="relative rounded-3xl p-2 sm:p-2.5 bg-gradient-to-b from-[#FF914D]/40 via-white to-[#C45050]/30 shadow-2xl">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-slate-900 group">
                    <img
                      src="/images/hue-nguyen/hue-nguyen-class-heart.jpg"
                      alt="Huệ Nguyễn giảng dạy lớp học AI thực chiến đông đảo học viên"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 cursor-pointer"
                      onClick={() => setLightboxImage('/images/hue-nguyen/hue-nguyen-class-heart.jpg')}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />
                    
                    {/* Caption đè trên ảnh */}
                    <div className="absolute bottom-4 left-4 right-4 text-white space-y-1">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md text-[#FF914D] text-[11px] font-black tracking-wide border border-white/10">
                        <Users className="w-3.5 h-3.5" />
                        <span>LỚP HỌC THỰC CHIẾN HUỆ NGUYỄN</span>
                      </div>
                      <h3 className="text-base sm:text-lg font-black leading-snug">
                        Huệ Nguyễn (Huệ Xây Kênh)
                      </h3>
                      <p className="text-xs text-slate-200 font-normal line-clamp-2">
                        Đào tạo và đồng hành cùng hàng nghìn học viên, chủ kinh doanh ứng dụng AI tự động hóa vận hành.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Card nổi bên cạnh: YouTube 28M Views */}
                <div className="absolute -bottom-6 -left-4 sm:-left-6 bg-white/95 backdrop-blur-md p-3.5 sm:p-4 rounded-2xl border border-[#F2D9D3] shadow-xl flex items-center gap-3 max-w-[240px]">
                  <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                    <MonitorPlay className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Kênh YouTube</div>
                    <div className="text-sm font-black text-slate-900 truncate">28.126.479 Lượt Xem</div>
                    <div className="text-[10px] text-emerald-600 font-bold">Tăng &gt;999% mỗi năm</div>
                  </div>
                </div>

                {/* Card nổi góc trên phải: 1 Người Vận Hành */}
                <div className="hidden sm:flex absolute -top-4 -right-4 bg-white/95 backdrop-blur-md p-3 rounded-2xl border border-[#F2D9D3] shadow-lg items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-500">Mô hình 2026</div>
                    <div className="text-xs font-black text-slate-900">1 Người = 10 Nhân Sự</div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2. PAIN POINTS: NHỮNG VẤN ĐỀ BẠN ĐANG ĐỐI MẶT MỖI NGÀY                    */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-20 bg-white border-b border-[#F2D9D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto mb-12 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs font-black tracking-wide">
              <span>BẠN CÓ ĐANG RƠI VÀO BẾ TẮC NÀY?</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111827] tracking-tight leading-snug whitespace-normal md:whitespace-nowrap">
              Tại Sao Bạn Cần Ứng Dụng AI{' '}
              <span className="text-[#DC2626]">Ngay Bây Giờ?</span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Thị trường kinh doanh số 2026 đang đào thải khốc liệt những ai vẫn làm việc bằng tư duy thủ công cũ kỹ.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                num: '01',
                title: 'Cạn Kiệt Ý Tưởng & Bí Kịch Bản',
                desc: 'Mỗi ngày thức dậy không biết phải quay gì, nói gì. Viết kịch bản mất hàng giờ nhưng khi đăng lên chỉ lèo tèo vài lượt xem.',
                icon: <Flame className="w-6 h-6 text-red-500" />,
              },
              {
                num: '02',
                title: 'Chi Phí Nhân Sự Quá Tốn Kém',
                desc: 'Thuê 1 copywriter, 1 editor, 1 designer tốn 25-40 triệu/tháng nhưng chất lượng trồi sụt, hay trễ deadline và dễ nghỉ việc bất thình lình.',
                icon: <DollarSign className="w-6 h-6 text-amber-500" />,
              },
              {
                num: '03',
                title: 'Quay & Edit Video Kiệt Sức',
                desc: 'Phải ngồi trước ống kính quay đi quay lại hàng chục lần, rồi vật lộn cắt ghép timeline, gõ từng dòng phụ đề đến 2-3 giờ sáng.',
                icon: <Video className="w-6 h-6 text-blue-500" />,
              },
              {
                num: '04',
                title: 'Video Triệu View Nhưng 0 Đơn Hàng',
                desc: 'Học theo các trend giật gân thu hút view ảo nhưng không có phễu chuyển đổi, không có quà tặng dẫn lead, tiền chạy quảng cáo đội nón ra đi.',
                icon: <TrendingUp className="w-6 h-6 text-purple-500" />,
              },
              {
                num: '05',
                title: 'Lạc Lối Trong Ma Trận Công Cụ AI',
                desc: 'Cài đặt hàng chục app AI từ ChatGPT, Midjourney, CapCut nhưng không biết ráp nối chúng thành một dây chuyền làm việc khép kín ra tiền.',
                icon: <Workflow className="w-6 h-6 text-orange-500" />,
              },
              {
                num: '06',
                title: 'Một Mình Làm Hết Mọi Việc (Burnout)',
                desc: 'Vừa nhập hàng, vừa chăm sóc khách, vừa làm marketing đến mức kiệt sức, không còn thời gian cho bản thân và gia đình.',
                icon: <Clock className="w-6 h-6 text-emerald-500" />,
              },
            ].map((pain, idx) => (
              <div
                key={idx}
                className="bg-[#FFF8F6] rounded-3xl p-6 sm:p-7 border border-[#F2D9D3] hover:border-[#D97777] hover:shadow-lg transition-all duration-300 relative group"
              >
                <div className="relative mb-5 flex justify-center items-center">
                  <div className="w-14 h-14 rounded-2xl bg-white border border-[#F2D9D3] flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                    {pain.icon}
                  </div>
                  <span className="absolute right-0 top-1/2 -translate-y-1/2 text-xl font-black text-slate-300 group-hover:text-[#FF914D] transition-colors">
                    {pain.num}
                  </span>
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-2 leading-snug">
                  {pain.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  {pain.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Dẫn dắt sang giải pháp */}
          <div className="mt-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#111827] to-[#1F2937] text-white text-center max-w-4xl mx-auto shadow-xl">
            <h3 className="text-xl sm:text-2xl font-black mb-2 text-amber-300">
              💡 Giải pháp của Huệ Nguyễn dành riêng cho bạn:
            </h3>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Bạn không cần phải làm việc chăm chỉ hơn gấp đôi — Bạn chỉ cần <strong>nhân bản chính mình</strong> bằng một hệ thống <strong>Đội Ngũ Trợ Lý AI Agent</strong> được thiết lập sẵn quy trình chuẩn hoá từng khâu!
            </p>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 3. VÌ SAO PHẢI HỌC CÙNG HUỆ NGUYỄN? (5 LÝ DO VÀNG KẾT QUẢ THẬT)            */}
      {/* ========================================================================= */}
      <section id="ly-do-hoc-hue-nguyen" className="py-16 sm:py-24 bg-[#FFF8F6] border-b border-[#F2D9D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-4xl mx-auto mb-14 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0ED] border border-[#D97777]/50 text-[#C45050] text-xs font-black tracking-wide">
              <Trophy className="w-3.5 h-3.5 text-[#FF914D]" />
              <span>UY TÍN TẠO NÊN TỪ KẾT QUẢ THỰC TẾ</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111827] tracking-tight leading-snug">
              5 Lý Do Bạn Không Thể Bỏ Qua{' '}
              <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                Nếu Muốn Sở Hữu Hệ Thống AI Agent
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Giữa hàng trăm khóa học lý thuyết lan man trên mạng, Huệ Nguyễn chứng minh năng lực bằng chính các con số triệu view và hệ thống tự động hoá đang chạy thật mỗi ngày.
            </p>
          </div>

          <div className="space-y-12">
            
            {/* Lý do 1: Người thật - Kết quả thật (Kênh 28.1M view) */}
            <div className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-black">
                  <span>LÝ DO #1 • BẰNG CHỨNG XÃ HỘI THẬT</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  Sở Hữu Kênh Triệu View &amp; Đã Chạm Mốc 28.1 Triệu Lượt Xem Thực Tế
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Huệ Nguyễn không dạy bạn những điều học qua sách vở. Kênh <strong>"Xây Kênh Cùng Huệ"</strong> (@xaykenhcunghue) đã đạt <strong>64.200 người đăng ký</strong>, với <strong>28.126.479 lượt xem</strong> trong 365 ngày qua (trung bình hơn 8.3 triệu view/tháng). Từng video đạt 685k, 1 triệu lượt xem đều được dựng và tối ưu hoá bằng đúng phương pháp được truyền dạy.
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className="px-3 py-1.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3] text-xs font-bold text-slate-700">
                    🔥 28.1M+ View trong 365 ngày
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3] text-xs font-bold text-slate-700">
                    🔥 8.3M+ View trong 28 ngày
                  </span>
                  <span className="px-3 py-1.5 rounded-xl bg-[#FFF8F6] border border-[#F2D9D3] text-xs font-bold text-slate-700">
                    🔥 64.2K Người đăng ký
                  </span>
                </div>
              </div>
              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className="rounded-2xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer bg-slate-900"
                  onClick={() => setLightboxImage('/images/hue-nguyen/youtube-channel-xaykenhcunghue.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/youtube-channel-xaykenhcunghue.jpg"
                    alt="Kênh YouTube Xây Kênh Cùng Huệ 64k sub"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="p-3 bg-white text-center">
                    <span className="text-xs font-black text-slate-800">Kênh YouTube 64.2K Sub</span>
                  </div>
                </div>
                <div
                  className="rounded-2xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer bg-slate-900"
                  onClick={() => setLightboxImage('/images/hue-nguyen/youtube-analytics-28m-views.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/youtube-analytics-28m-views.jpg"
                    alt="YouTube Analytics 28.1 triệu view"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="p-3 bg-white text-center">
                    <span className="text-xs font-black text-[#DC2626]">Báo cáo 28.1M View 365 ngày</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Lý do 2: Đã trải qua hành trình lột xác từ con số 0 */}
            <div className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1">
                <div
                  className="rounded-3xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer aspect-video bg-slate-100"
                  onClick={() => setLightboxImage('/images/hue-nguyen/youtube-analytics-8m-monthly.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/youtube-analytics-8m-monthly.jpg"
                    alt="YouTube Analytics 8.3 Triệu view 28 ngày"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
              <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-black">
                  <span>LÝ DO #2 • THẤU HIỂU NỖI ĐAU HỌC VIÊN</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  Chính Huệ Đã Đi Từ Con Số 0 Bước Ra Khỏi Vùng An Toàn
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Năm 2023, Huệ quyết định từ bỏ công việc văn phòng ổn định để khởi nghiệp. Không có nhiều vốn, không có ekip đông đúc, Huệ từng nếm trải tất cả nỗi sợ: sợ đứng trước ống kính, sợ bị chê cười, sợ làm không ai xem. Chính vì tự tay vượt qua từng rào cản đó bằng công nghệ AI, Huệ hiểu chính xác bạn đang vướng ở bước nào và biết cách cầm tay chỉ việc giúp bạn vượt qua trong thời gian ngắn nhất.
                </p>
                <blockquote className="p-4 rounded-2xl bg-[#FFF8F6] border-l-4 border-[#FF914D] text-xs sm:text-sm text-slate-700 italic font-medium">
                  "Tôi không sinh ra đã giỏi công nghệ. Tôi thành công vì dám thử nghiệm, đóng gói quy trình và để Trí Tuệ Nhân Tạo phục vụ công việc của mình."
                </blockquote>
              </div>
            </div>

            {/* Lý do 3: Dây chuyền Trợ lý AI tự động hoá 100% */}
            <div className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black">
                  <span>LÝ DO #3 • CÔNG NGHỆ ĐỘC QUYỀN 2026</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  Sở Hữu Dây Chuyền Trợ Lý AI Tự Động Đăng Kênh &amp; Bán Hàng 24/7
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Điểm khác biệt vượt trội của hệ thống là khả năng <strong>tự động hoá phân phối đa kênh</strong>. Video dựng xong được <strong>Trợ lý Quốc Bảo</strong> tự động đẩy lên YouTube Shorts qua Google OAuth API trong 5 giây mà không cần thao tác tay. Tiếp đó, <strong>Trợ lý Uyên My</strong> trực chiến trả lời bình luận công khai, và hệ thống chăm sóc khách hàng tự động.
                </p>
                <div className="space-y-2 pt-1 text-xs text-slate-700 font-bold">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Tự động hóa kết nối YouTube/TikTok/Facebook API không cần bấm tay</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Trực bình luận khách hàng 24/7 theo phản xạ tâm lý tự nhiên</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Chốt đơn tự động qua phễu VietQR và Zalo kết nối chuyên gia</span>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6 flex flex-col gap-4">
                <div
                  className="rounded-2xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer bg-slate-900"
                  onClick={() => setLightboxImage('/images/hue-nguyen/assistant-quoc-bao-report.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/assistant-quoc-bao-report.jpg"
                    alt="Báo cáo tự động đăng video của Trợ lý Quốc Bảo"
                    className="w-full h-auto max-h-[380px] object-contain mx-auto group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="p-3 bg-white text-center border-t border-slate-100">
                    <span className="text-xs font-black text-slate-800">Báo cáo đăng kênh tự động của Trợ lý Quốc Bảo</span>
                  </div>
                </div>
                <div
                  className="rounded-2xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer bg-slate-900"
                  onClick={() => setLightboxImage('/images/hue-nguyen/google-oauth-auto-upload.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/google-oauth-auto-upload.jpg"
                    alt="Kết nối Google OAuth tự động tải video Shorts"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="p-3 bg-white text-center border-t border-slate-100">
                    <span className="text-xs font-black text-emerald-600">Đăng video 100% tự động qua Google OAuth API</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Lý do 4: Kinh nghiệm đào tạo hàng trăm học viên tại giảng đường */}
            <div className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 order-2 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div
                  className="rounded-2xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer bg-slate-900"
                  onClick={() => setLightboxImage('/images/hue-nguyen/hue-nguyen-teaching-slide.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/hue-nguyen-teaching-slide.jpg"
                    alt="Huệ Nguyễn đứng giảng bài bục giảng slide Profile Cá Nhân"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="p-3 bg-white text-center">
                    <span className="text-xs font-black text-slate-800">Giảng đường chật kín học viên</span>
                  </div>
                </div>
                <div
                  className="rounded-2xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer bg-slate-900"
                  onClick={() => setLightboxImage('/images/hue-nguyen/hue-nguyen-student-qna.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/hue-nguyen-student-qna.jpg"
                    alt="Học viên tương tác đặt câu hỏi trực tiếp với Huệ Nguyễn"
                    className="w-full h-auto object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="p-3 bg-white text-center">
                    <span className="text-xs font-black text-slate-800">Tương tác trực tiếp 1-1</span>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black">
                  <span>LÝ DO #4 • KINH NGHIỆM GIẢNG DẠY SÂU RỘNG</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  Kinh Nghiệm Đứng Lớp Thực Tế Cho Hàng Trăm Học Viên &amp; Sinh Viên
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Huệ Nguyễn đã trực tiếp đứng trên các bục giảng lớn, đào tạo về Profile cá nhân, Xây kênh thu hút và Ứng dụng AI trong công việc cho hàng trăm học viên từ các bạn trẻ sinh viên cho đến các chủ doanh nghiệp lớn tuổi. Phương pháp sư phạm gần gũi, thực tiễn, không dùng thuật ngữ kỹ thuật khó hiểu — ai cũng có thể làm theo và có kết quả ngay tại buổi học.
                </p>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5 font-medium">
                  <div className="font-bold text-slate-900">✨ Triết lý 3 cơ của Huệ Nguyễn:</div>
                  <div>1. <strong>Biết đến:</strong> Video triệu view định hình sự hiện diện</div>
                  <div>2. <strong>Nhớ đến:</strong> Phong cách cá nhân độc bản không nhầm lẫn</div>
                  <div>3. <strong>Theo dõi:</strong> Giá trị thực chất và chuyển đổi thành đơn hàng</div>
                </div>
              </div>
            </div>

            {/* Lý do 5: Hệ sinh thái công cụ Hoclamonline.com độc quyền */}
            <div className="bg-white rounded-3xl border border-[#F2D9D3] p-6 sm:p-10 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-black">
                  <span>LÝ DO #5 • ĐẶC QUYỀN HỆ SINH THÁI</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 leading-tight">
                  Sở Hữu Bộ Công Cụ SKILL Thực Chiến
                </h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
                  Khi học cùng Huệ Nguyễn, bạn không chỉ nhận kiến thức mà còn được nhận các sản phẩm số là các công cụ, skill, ebook chuyên sâu, tài khoản sử dụng các công cụ AI trên <code>hoclamonline.com</code> và được thêm vào nhóm VIP Zalo hỗ trợ giải đáp 24/7.
                </p>
              </div>
              <div className="lg:col-span-6">
                <div
                  className="rounded-3xl overflow-hidden border border-[#F2D9D3] shadow-md group cursor-pointer aspect-video bg-slate-900"
                  onClick={() => setLightboxImage('/images/hue-nguyen/ai-video-selling-workflow.jpg')}
                >
                  <img
                    src="/images/hue-nguyen/ai-video-selling-workflow.jpg"
                    alt="Quy trình làm video AI bán hàng thực tế"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 4. 6 TRỤ CỘT AI MÀ HUỆ NGUYỄN ĐÀO TẠO                                      */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#F2D9D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0ED] border border-[#D97777]/50 text-[#C45050] text-xs font-black tracking-wide">
              <Cpu className="w-3.5 h-3.5 text-[#FF914D]" />
              <span>CHƯƠNG TRÌNH ĐÀO TẠO TOÀN DIỆN</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111827] tracking-tight leading-snug">
              6 Trụ Cột Ứng Dụng AI Đột Phá{' '}
              <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                Vận Hành Doanh Nghiệp Tự Động
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Huệ Nguyễn chuyển giao toàn bộ bí quyết công nghệ giúp bạn làm chủ từng mắt xích trong chuỗi cung ứng nội dung và bán hàng số.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            
            {/* Trụ cột 1 */}
            <div className="p-7 rounded-3xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#D97777] hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#FF914D] to-[#C45050] text-white flex items-center justify-center shadow-lg mx-auto">
                  <Video className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  1. Sản Xuất Video Nuôi Kênh Đa Nền Tảng
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  Kỹ thuật tạo kịch bản Hook 3 giây giữ chân người xem, tạo giọng đọc AI tiếng Việt truyền cảm, phủ sóng cùng lúc lên TikTok, YouTube Shorts và Facebook Reels.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> 10 công thức mở đầu hook giật gân
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Biến 1 ý tưởng thành 30 video
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Giữ chân khán giả đến giây cuối
                  </li>
                </ul>
              </div>
            </div>

            {/* Trụ cột 2 */}
            <div className="p-7 rounded-3xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#D97777] hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex items-center justify-center shadow-lg mx-auto">
                  <Wand2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  2. Edit Video Tự Động 1-Click
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  Sử dụng trợ lý AI tự động ráp timeline CapCut, chèn thẻ B-roll cận cảnh sản phẩm bo góc tinh tế, zoom giật nhịp 2.5s và phụ đề kinetic glowing phát sáng.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Phụ đề karaoke chạy theo giọng đọc
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Hiệu ứng âm thanh ASMR chốt đơn
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Cắt ghép video trong 3 phút
                  </li>
                </ul>
              </div>
            </div>

            {/* Trụ cột 3 */}
            <div className="p-7 rounded-3xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#D97777] hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white flex items-center justify-center shadow-lg mx-auto">
                  <ImageIcon className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  3. Tạo Hình Ảnh Chân Thực &amp; Chuyên Nghiệp
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  Chấm dứt hoàn toàn những bức ảnh AI giả tạo, mắt vô hồn hay tay dị tật. Làm chủ prompt chụp ảnh studio ánh sáng tự nhiên, poster thương hiệu đồng bộ và thumbnail CTR cao.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Giữ nguyên khuôn mặt thương hiệu
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Ghép bối cảnh doanh nhân, studio
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Thumbnail kéo tỷ lệ click tăng x3
                  </li>
                </ul>
              </div>
            </div>

            {/* Trụ cột 4 */}
            <div className="p-7 rounded-3xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#D97777] hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-lg mx-auto">
                  <BookOpen className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  4. Sản Xuất Bài Đăng &amp; Content Đa Kênh
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  Tạo kho content marketing không bao giờ cạn: bài viết chia sẻ giá trị, câu chuyện thương hiệu thôi miên, bài bán hàng AIDA, PAS và caption tối ưu thuật toán từng nền tảng.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Văn phong tự nhiên như người thật
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Kịch bản A/B Testing tiêu đề
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Tự động lên lịch 30 ngày bài đăng
                  </li>
                </ul>
              </div>
            </div>

            {/* Trụ cột 5 */}
            <div className="p-7 rounded-3xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#D97777] hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center shadow-lg mx-auto">
                  <Share2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  5. Đăng Kênh Tự Động Qua API OAuth
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  Đỉnh cao tự động hoá: Video làm xong được bot tự động đẩy thẳng lên YouTube Shorts, TikTok, Fanpage theo khung giờ vàng mà bạn không cần phải mở app bấm tải lên thủ công.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Tích hợp API chuẩn Google &amp; Meta
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Tiết kiệm 2 tiếng đăng bài mỗi ngày
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Gắn thẻ tag, tiêu đề chuẩn SEO
                  </li>
                </ul>
              </div>
            </div>

            {/* Trụ cột 6 */}
            <div className="p-7 rounded-3xl bg-[#FFF8F6] border border-[#F2D9D3] hover:border-[#D97777] hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shadow-lg mx-auto">
                  <Zap className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900 leading-snug">
                  6. Phễu Thu Hút Lead &amp; Chốt Đơn VietQR 24/7
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                  Chuyển hoá người xem thành tiền thật: từ quà tặng ebook/file mẫu miễn phí dẫn dắt khách hàng vào Zalo tư vấn, quét mã thanh toán VietQR và tự động giao tài nguyên ngay lập tức.
                </p>
                <ul className="space-y-2 text-xs text-slate-700 font-semibold pt-1">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Tỷ lệ chuyển đổi lead tăng gấp 4 lần
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Chốt đơn ngay cả khi bạn đang ngủ
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-600" /> Quản lý danh sách khách hàng tự động
                  </li>
                </ul>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 5. DÂY CHUYỀN Ê-KÍP 7 KHÂU TRỢ LÝ AI ĐỘC QUYỀN                              */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-24 bg-[#111827] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-amber-300 text-xs font-black tracking-wide">
              <Bot className="w-3.5 h-3.5 text-[#FF914D]" />
              <span>HỆ THỐNG VẬN HÀNH 24/7</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight leading-snug">
              Dây Chuyền Trợ Lý AI 7 Khâu Khép Kín{' '}
              <span className="bg-gradient-to-r from-[#FF914D] to-amber-300 bg-clip-text text-transparent">
                Vận Hành 24/7
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-normal">
              Bạn không cần thuê đội ngũ cồng kềnh. Đây là quy trình thực tế mà Huệ Nguyễn đang sử dụng để sản xuất hàng chục video và chốt đơn mỗi tuần.
            </p>
          </div>

          {/* Sơ đồ 7 khâu */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {[
              {
                step: 'Khâu 1',
                name: 'Nghiên Cứu & Trend AI',
                role: 'Quét từ khoá ngách, bóc tách video triệu view của đối thủ và lên danh sách ý tưởng viral.',
                badge: 'Ý TƯỞNG',
                color: 'from-blue-500 to-indigo-600',
              },
              {
                step: 'Khâu 2',
                name: 'Soạn Kịch Bản Hook 3s',
                role: 'Tự động viết 10 cấu trúc mở đầu cuốn hút, giữ nhịp cảm xúc và lồng ghép CTA tinh tế.',
                badge: 'KỊCH BẢN',
                color: 'from-purple-500 to-pink-600',
              },
              {
                step: 'Khâu 3',
                name: 'Giọng Đọc & Sound Design',
                role: 'Tạo giọng đọc AI chuẩn tiếng Việt (Bắc Hoài My, Nam...), mix nhạc nền điện tử vlog -20dB.',
                badge: 'VOICE & NHẠC',
                color: 'from-amber-500 to-orange-600',
              },
              {
                step: 'Khâu 4',
                name: 'Trợ Lý Hà Linh (Edit Video)',
                role: 'Dựng timeline MP4, phụ đề kinetic, zoom giật nhịp 2.5s và âm thanh ASMR.',
                badge: 'DỰNG VIDEO',
                color: 'from-red-500 to-rose-600',
              },
              {
                step: 'Khâu 5',
                name: 'Trợ Lý Quốc Bảo (Đăng Kênh)',
                role: 'Tự động tải video lên YouTube Shorts qua API OAuth trong 5 giây, kèm thumbnail bắt mắt.',
                badge: 'ĐĂNG TỰ ĐỘNG',
                color: 'from-emerald-500 to-teal-600',
              },
              {
                step: 'Khâu 6',
                name: 'Trợ Lý Uyên My (Trực Bình Luận)',
                role: 'Phản hồi bình luận 24/7 bằng văn phong người thật ấm áp, gửi lời mời kiểm tra tin nhắn.',
                badge: 'TRỰC CHIẾN 24/7',
                color: 'from-cyan-500 to-blue-600',
              },
              {
                step: 'Khâu 7',
                name: 'Huệ Nguyễn (Chăm Sóc & Tư Vấn)',
                role: 'Khảo sát nhu cầu, lên giải pháp, tư vấn chuyên sâu.',
                badge: 'CHUYÊN GIA',
                color: 'from-amber-400 to-[#FF914D]',
              },
            ].map((k, idx) => (
              <div
                key={idx}
                className="bg-slate-800/80 rounded-2xl p-5 border border-slate-700 hover:border-[#FF914D] transition-all flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-amber-400 uppercase tracking-widest">{k.step}</span>
                    <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-black text-slate-300">
                      {k.badge}
                    </span>
                  </div>
                  <h4 className="text-base font-black text-white group-hover:text-amber-300 transition-colors">
                    {k.name}
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed font-normal">
                    {k.role}
                  </p>
                </div>
              </div>
            ))}

            {/* Ô Call To Action trong sơ đồ */}
            <div className="bg-gradient-to-br from-[#FF914D] to-[#C45050] rounded-2xl p-5 text-white flex flex-col justify-between shadow-xl">
              <div className="space-y-2">
                <span className="text-xs font-black uppercase tracking-wider text-amber-200">BÀN GIAO TOÀN DIỆN</span>
                <h4 className="text-base sm:text-lg font-black leading-snug">
                  Bạn Muốn Sở Hữu Dây Chuyền Này Cho Doanh Nghiệp?
                </h4>
                <p className="text-xs text-white/90 leading-relaxed">
                  Huệ Nguyễn trực tiếp setup và chuyển giao trọn gói trong khóa đào tạo 1-1.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCallHotline}
                className="mt-4 w-full py-2.5 rounded-xl bg-white text-slate-900 font-black text-xs hover:bg-slate-100 transition-all cursor-pointer shadow-md text-center"
              >
                Kết Nối Zalo 0975949538
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 6. ALBUM HÌNH ẢNH HOẠT ĐỘNG THỰC TẾ CỦA HUỆ NGUYỄN                        */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-24 bg-[#FFF8F6] border-b border-[#F2D9D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0ED] border border-[#D97777]/50 text-[#C45050] text-xs font-black tracking-wide">
              <Users className="w-3.5 h-3.5 text-[#FF914D]" />
              <span>HÌNH ẢNH THỰC TẾ</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111827] tracking-tight leading-snug">
              Khoảnh Khắc Đồng Hành Cùng Học Viên{' '}
              <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                Tại Giảng Đường
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Niềm vui lớn nhất của Huệ Nguyễn là nhìn thấy học viên tự tay tạo ra video đầu tiên, kênh đạt triệu view và tự chủ kinh doanh trực tuyến.
            </p>
          </div>

          {/* Lưới hình ảnh thực tế */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                src: '/images/hue-nguyen/hue-nguyen-class-heart.jpg',
                title: 'Lớp Học Đông Đảo Cùng Tạo Dáng Trái Tim',
                desc: 'Học viên tràn đầy năng lượng sau buổi thực hành xây kênh và ứng dụng AI.',
              },
              {
                src: '/images/hue-nguyen/hue-nguyen-teaching-slide.jpg',
                title: 'Đứng Bục Giảng Bài Học Định Vị Profile',
                desc: 'Giải mã sự khác biệt giữa Profile cá nhân và CV, công thức 3 cơ thu hút người theo dõi.',
              },
              {
                src: '/images/hue-nguyen/hue-nguyen-student-qna.jpg',
                title: 'Tương Tác Trả Lời Trực Tiếp Học Viên',
                desc: 'Tháo gỡ từng băn khoăn về kịch bản, thuật toán video ngắn và chuyển đổi đơn hàng.',
              },
              {
                src: '/images/hue-nguyen/youtube-channel-xaykenhcunghue.jpg',
                title: 'Kênh YouTube Xây Kênh Cùng Huệ (64.2K Sub)',
                desc: 'Các video mô hình tuổi thơ, làng quê đạt 685.000 đến 1.000.000 lượt xem.',
              },
              {
                src: '/images/hue-nguyen/youtube-analytics-28m-views.jpg',
                title: 'YouTube Analytics: 28.1 Triệu Lượt Xem',
                desc: 'Minh chứng cho sức mạnh bền bỉ của video ngắn được tối ưu hoá chuẩn SEO AI.',
              },
              {
                src: '/images/hue-nguyen/assistant-quoc-bao-report.jpg',
                title: 'Trợ Lý AI Tự Động Đăng Kênh 100%',
                desc: 'Báo cáo đăng tải tự động lên YouTube Shorts qua Google OAuth API an toàn tuyệt đối.',
              },
            ].map((imgItem, idx) => (
              <div
                key={idx}
                className="bg-white rounded-3xl border border-[#F2D9D3] overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
                onClick={() => setLightboxImage(imgItem.src)}
              >
                <div className="relative aspect-[4/3] bg-slate-900 overflow-hidden">
                  <img
                    src={imgItem.src}
                    alt={imgItem.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors" />
                </div>
                <div className="p-5 space-y-1.5">
                  <h4 className="text-base font-black text-slate-900 leading-snug group-hover:text-[#FF914D] transition-colors">
                    {imgItem.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-normal">
                    {imgItem.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 7. LỘ TRÌNH ĐÀO TẠO THỰC CHIẾN (CHƯƠNG TRÌNH KHÓA HỌC)                     */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#F2D9D3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0ED] border border-[#D97777]/50 text-[#C45050] text-xs font-black tracking-wide">
              <Layers className="w-3.5 h-3.5 text-[#FF914D]" />
              <span>LỘ TRÌNH BÀI BẢN TỪNG BƯỚC</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111827] tracking-tight leading-snug">
              Hành Trình Chuyển Hóa Cùng Huệ Nguyễn:{' '}
              <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
                Từ Con Số 0 Đến Tự Động Hóa
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed font-normal">
              Được thiết kế tối ưu cho người bận rộn, không rành kỹ thuật nhưng muốn có ngay hệ thống vận hành hoàn chỉnh.
            </p>
          </div>

          <div className="max-w-4xl mx-auto space-y-4">
            {[
              {
                stage: 'Giai Đoạn 1',
                title: 'Định Vị Nhân Hiệu & Giải Mã Mô Hình 1 Người Vận Hành',
                content: 'Xác lập vị thế chuyên gia trong ngách của bạn. Khám phá tư duy 3 cơ (Biết - Nhớ - Theo dõi), cài đặt bộ công cụ AI cốt lõi và tư duy điều phối trợ lý AI.',
              },
              {
                stage: 'Giai Đoạn 2',
                title: 'Bí Kíp Sản Xuất Kịch Bản Hook 3s & Ý Tưởng Triệu View',
                content: 'Làm chủ 10 công thức mở đầu giữ chân người xem. Tạo hàng trăm kịch bản video ngắn bằng prompt chuyên sâu, bóc tách tâm lý khách hàng ra quyết định mua.',
              },
              {
                stage: 'Giai Đoạn 3',
                title: 'Xưởng Ảnh Thương Hiệu & Thiết Kế Thumbnail Chuyên Nghiệp',
                content: 'Tạo ảnh chân dung thần thái doanh nhân, ảnh sản phẩm studio không tốn tiền thuê máy ảnh, thiết kế thumbnail chuẩn CTR cao kéo lượt click vượt trội.',
              },
              {
                stage: 'Giai Đoạn 4',
                title: 'Edit Video Tự Động 1-Click: CapCut, B-Roll & Phụ Đề Kinetic',
                content: 'Cầm tay chỉ việc ráp timeline tự động, chèn B-roll bo góc, phụ đề karaoke kinetic glowing đổi màu phát sáng và phối âm thanh cơ học ASMR giữ chân khán giả.',
              },
              {
                stage: 'Giai Đoạn 5',
                title: 'Thiết Lập Phễu Thu Hút Lead Tự Động & Chốt Đơn VietQR 24/7',
                content: 'Đóng gói quà tặng lead magnet (ebook, tài liệu), tạo kịch bản dẫn dắt khách hàng vào Zalo tư vấn, tích hợp thanh toán VietQR tự động hóa kích hoạt đơn hàng.',
              },
              {
                stage: 'Giai Đoạn 6',
                title: 'Đóng Gói Dàn Trợ Lý AI Agent Tự Chạy Việc Cho Doanh Nghiệp',
                content: 'Tự động hóa đăng tải video đa nền tảng (YouTube Shorts, TikTok, Reels), kết nối bot trực chiến bình luận 24/7 và giải phóng hoàn toàn thời gian cho bạn.',
              },
            ].map((st, idx) => (
              <div
                key={idx}
                className="bg-[#FFF8F6] rounded-2xl p-6 border border-[#F2D9D3] hover:border-[#FF914D] transition-all flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6"
              >
                <div className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-black text-xs shrink-0 shadow-xs">
                  {st.stage}
                </div>
                <div className="space-y-1 min-w-0 flex-1">
                  <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                    {st.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
                    {st.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 8. FAQ: CÂU HỎI THƯỜNG GẶP                                                 */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-24 bg-white border-b border-[#F2D9D3]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF0ED] border border-[#D97777]/50 text-[#C45050] text-xs font-black tracking-wide">
              <HelpCircle className="w-3.5 h-3.5 text-[#FF914D]" />
              <span>GIẢI ĐÁP BĂN KHOĂN</span>
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111827] tracking-tight">
              Những Câu Hỏi Thường Gặp
            </h2>
          </div>

          <div className="space-y-3.5">
            {[
              {
                q: 'Tôi không rành công nghệ, không biết lập trình có học được không?',
                a: 'Hoàn toàn học được! Toàn bộ quy trình của Huệ Nguyễn được thiết kế bằng ngôn ngữ tiếng Việt đời thường, thao tác bấm chuột trực quan trên giao diện đồ họa. Bạn chỉ cần biết dùng máy tính cơ bản là có thể làm theo từng bước.',
              },
              {
                q: 'Tôi cần máy tính cấu hình khủng mới chạy được AI phải không?',
                a: 'Không cần! Tất cả các công cụ AI trong chương trình đều chạy trên đám mây (Cloud) thông qua trình duyệt web. Một chiếc laptop văn phòng bình thường là đã đủ để sản xuất video và vận hành hệ thống.',
              },
              {
                q: 'Sau bao lâu thì tôi có thể tự làm được video và có kênh?',
                a: 'Ngay trong buổi học đầu tiên, bạn sẽ tự tay tạo ra được video ngắn hoàn chỉnh bằng AI. Nhiều học viên chỉ sau 3-5 ngày áp dụng đã có video đầu tiên lên xu hướng hàng chục nghìn view.',
              },
              {
                q: 'Tôi có được Huệ Nguyễn hỗ trợ trực tiếp khi gặp khó khăn không?',
                a: 'Có! Huệ Nguyễn và đội ngũ trợ lý trực tiếp hỗ trợ 1-1 trong nhóm Zalo VIP. Khi bạn vướng ở bước nào, Huệ sẽ kiểm tra và hướng dẫn khắc phục tận tình qua Hotline/Zalo 0975949538.',
              },
              {
                q: 'Khóa học có dạy cách bán hàng và kiếm tiền từ video không?',
                a: 'Đây chính là trọng tâm của khóa học! Huệ Nguyễn không dạy làm video giải trí vô bổ. Từng video đều được gắn phễu bán hàng, kéo khách về Zalo và chuyển đổi thành đơn hàng thật.',
              },
            ].map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#F2D9D3] overflow-hidden bg-[#FFF8F6] transition-all"
              >
                <button
                  type="button"
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left font-black text-sm sm:text-base text-slate-900 flex items-center justify-between gap-4 cursor-pointer hover:text-[#C45050]"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      openFaqIndex === idx ? 'rotate-180 text-[#FF914D]' : ''
                    }`}
                  />
                </button>
                {openFaqIndex === idx && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed font-normal border-t border-[#F2D9D3]/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 10. CALL TO ACTION CUỐI TRANG: KẾT NỐI TRỰC TIẾP HUỆ NGUYỄN                */}
      {/* ========================================================================= */}
      <section className="py-16 sm:py-20 bg-[#0A0317] text-white text-center relative overflow-hidden">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[620px] h-[280px] bg-gradient-to-r from-[#FF914D]/20 via-[#C45050]/15 to-violet-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.08] border border-white/15 text-[#FF914D] text-xs font-black tracking-wide uppercase">
            <span>BẮT ĐẦU NGAY HÔM NAY</span>
          </div>

          <h2 className="text-[28px] sm:text-[38px] lg:text-[44px] font-black tracking-tight leading-[1.2] text-white">
            Đừng Để Đối Thủ Bứt Phá{' '}
            <span className="bg-gradient-to-r from-[#FF914D] to-[#C45050] bg-clip-text text-transparent">
              Trước Khi Bạn Bắt Đầu
            </span>
          </h2>

          <p className="text-[16px] sm:text-[18px] text-slate-300 leading-relaxed max-w-2xl mx-auto font-normal">
            Cơ hội để một cá nhân sở hữu sức mạnh của cả doanh nghiệp chưa bao giờ rõ ràng như lúc này. Hãy để Huệ Nguyễn đồng hành cùng bạn trên con đường tự chủ kinh doanh bằng Trí Tuệ Nhân Tạo.
          </p>

          {/* Form Đăng Ký Khóa Học / Workshop Đồng Bộ UI Website */}
          <div className="pt-2 max-w-xl mx-auto w-full text-left scroll-mt-24" id="form-dang-ky">
            <div className="rounded-3xl p-6 sm:p-8 bg-white text-[#111827] shadow-[0_28px_70px_-20px_rgba(255,145,77,0.28)] border-2 border-[#D97777]/45 transition-all">
              {formSuccess ? (
                <div className="bg-white rounded-2xl p-6 sm:p-8 text-center space-y-4 sm:space-y-5 shadow-2xl border border-slate-100">
                  <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
                    <CheckCircle2 className="w-9 h-9" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900">
                    {leadSettings.successState?.title || 'Đăng Ký Thành Công!'}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-semibold max-w-lg mx-auto">
                    {leadSettings.successState?.message ||
                      'Cảm ơn bạn đã đăng ký thông tin, vui lòng tham gia nhóm Zalo để nhận thông báo về lớp học.'}
                  </p>

                  {/* Nút tham gia nhóm Zalo trực tiếp (đã bỏ icon thông tin theo yêu cầu) */}
                  {leadSettings.successState?.showZaloButton !== false && (
                    <div className="pt-2">
                      <a
                        href={leadSettings.funnel?.zaloGroupUrl || 'https://zalo.me/g/vjfqol552'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-[#0068FF] hover:bg-[#0054cc] text-white font-black text-sm sm:text-base shadow-xl hover:shadow-blue-500/30 transition-all cursor-pointer group"
                      >
                        <span>
                          {leadSettings.successState?.zaloButtonText ||
                            'Tham gia nhóm Zalo lớp học nhận thông báo'}
                        </span>
                        <ExternalLink className="w-4 h-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
                      </a>
                      <p className="text-xs text-slate-500 mt-2 font-medium">
                        Bấm vào nút trên để vào nhóm Zalo nhận tài liệu và lịch thông báo lớp học
                      </p>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFormSuccess(false);
                        setFormData({
                          fullName: '',
                          phone: '',
                          email: '',
                          address: '',
                          courseName: '',
                          referrerName: '',
                          referrerPhone: '',
                          reason: '',
                        });
                        if (typeof window !== 'undefined') {
                          window.location.href = '/';
                        }
                      }}
                      className="px-6 py-2.5 rounded-lg bg-slate-900 text-white font-bold text-xs sm:text-sm hover:bg-slate-800 transition-all cursor-pointer"
                    >
                      {leadSettings.successState?.secondaryButtonText || 'Về Trang Chủ'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} noValidate className="space-y-4">
                  {formError && (
                    <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-bold text-center">
                      {formError}
                    </div>
                  )}

                  {/* 1. Họ và Tên */}
                  {leadSettings.fields?.fullName?.enabled !== false && (
                    <div>
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        Họ và tên của bạn{' '}
                        {leadSettings.fields?.fullName?.required !== false && (
                          <span className="text-[#C45050]">*</span>
                        )}
                      </label>
                      <input
                        type="text"
                        required={leadSettings.fields?.fullName?.required !== false}
                        placeholder={
                          leadSettings.fields?.fullName?.placeholder || 'Nhập họ và tên của bạn'
                        }
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] placeholder-slate-400 rounded-xl border border-[#F2D9D3] focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium transition-all"
                      />
                    </div>
                  )}

                  {/* 2. Số điện thoại */}
                  {leadSettings.fields?.phone?.enabled !== false && (
                    <div>
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        Số điện thoại (Zalo){' '}
                        {leadSettings.fields?.phone?.required !== false && (
                          <span className="text-[#C45050]">*</span>
                        )}
                      </label>
                      <input
                        type="tel"
                        required={leadSettings.fields?.phone?.required !== false}
                        placeholder={
                          leadSettings.fields?.phone?.placeholder || 'Nhập số điện thoại Zalo của bạn'
                        }
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] placeholder-slate-400 rounded-xl border border-[#F2D9D3] focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium transition-all"
                      />
                    </div>
                  )}

                  {/* 3. Email */}
                  {leadSettings.fields?.email?.enabled !== false && (
                    <div>
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        Địa chỉ Email{' '}
                        {leadSettings.fields?.email?.required !== false && (
                          <span className="text-[#C45050]">*</span>
                        )}
                      </label>
                      <input
                        type="email"
                        required={leadSettings.fields?.email?.required !== false}
                        placeholder={
                          leadSettings.fields?.email?.placeholder || 'Nhập địa chỉ email của bạn'
                        }
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] placeholder-slate-400 rounded-xl border border-[#F2D9D3] focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium transition-all"
                      />
                    </div>
                  )}

                  {/* 4. Địa chỉ */}
                  {leadSettings.fields?.address?.enabled !== false && (
                    <div>
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        Địa chỉ của bạn{' '}
                        {leadSettings.fields?.address?.required === true && (
                          <span className="text-[#C45050]">*</span>
                        )}
                      </label>
                      <input
                        type="text"
                        required={leadSettings.fields?.address?.required === true}
                        placeholder={
                          leadSettings.fields?.address?.placeholder || 'Tỉnh / Thành phố hoặc địa chỉ cụ thể'
                        }
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] placeholder-slate-400 rounded-xl border border-[#F2D9D3] focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium transition-all"
                      />
                    </div>
                  )}

                  {/* 5. Chọn khoá học & Nút xem thông tin khóa học */}
                  {leadSettings.fields?.courseSelect?.enabled !== false && (
                    <div className="space-y-2">
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        Khóa học bạn muốn tham gia{' '}
                        {leadSettings.fields?.courseSelect?.required !== false && (
                          <span className="text-[#C45050]">*</span>
                        )}
                      </label>
                      <select
                        required={leadSettings.fields?.courseSelect?.required !== false}
                        value={formData.courseName}
                        onChange={(e) => {
                          const val = e.target.value;
                          setFormData({ ...formData, courseName: val });
                          if (val && availableFormCourses.length > 0) {
                            const found = availableFormCourses.find((c: any) => c.title === val);
                            if (found) setSelectedCourseForModal(found);
                          }
                        }}
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] border border-[#F2D9D3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium cursor-pointer transition-all"
                      >
                        <option value="">
                          {leadSettings.fields?.courseSelect?.placeholder ||
                            '-- Chọn khoá học bạn muốn tham gia --'}
                        </option>
                        {leadSettings.fields?.courseSelect?.customOptionsText ? (
                          leadSettings.fields.courseSelect.customOptionsText
                            .split('\n')
                            .map((line) => line.trim())
                            .filter(Boolean)
                            .map((opt, idx) => (
                              <option key={idx} value={opt}>
                                {opt}
                              </option>
                            ))
                        ) : availableFormCourses.length > 0 ? (
                          availableFormCourses.map((c: any) => (
                            <option key={c.id || c.slug || c.title} value={c.title}>
                              {c.title}
                            </option>
                          ))
                        ) : (
                          <>
                            <option value="Dựng Video Ngắn AI & Edit CapCut Chuyên nghiệp">
                              Dựng Video Ngắn AI &amp; Edit CapCut Chuyên nghiệp
                            </option>
                            <option value="Thiết Lập Phễu Bán Hàng Tự Động 24/7 Với Đội Trợ Lý AI Agent">
                              Thiết Lập Phễu Bán Hàng Tự Động 24/7 Với Đội Trợ Lý AI Agent
                            </option>
                            <option value="Quy Trình Xây Kênh Chuẩn SEO & Viral">
                              Quy Trình Xây Kênh Chuẩn SEO &amp; Viral
                            </option>
                            <option value="Tiếp Thị Liên Kết (Affiliate Marketing) Từ A - Z">
                              Tiếp Thị Liên Kết (Affiliate Marketing) Từ A - Z
                            </option>
                            <option value="Set & Forget - Kinh Doanh Sản Phẩm Số">
                              Set &amp; Forget - Kinh Doanh Sản Phẩm Số
                            </option>
                            <option value="Xây Dựng Đội Ngũ Trợ Lý AI Agent">
                              Xây Dựng Đội Ngũ Trợ Lý AI Agent
                            </option>
                            <option value="Combo 12 SKILL AI Thực Chiến & Hệ Thống Tự Động">
                              Combo 12 SKILL AI Thực Chiến &amp; Hệ Thống Tự Động
                            </option>
                            <option value="Coaching 1-1 Cùng Huệ Nguyễn: Hệ Thống 1 Người Vận Hành Pro">
                              Coaching 1-1 Cùng Huệ Nguyễn: Hệ Thống 1 Người Vận Hành Pro
                            </option>
                          </>
                        )}
                      </select>

                      {leadSettings.fields?.courseSelect?.showCourseInfoButton !== false && (
                        <button
                          type="button"
                          onClick={() => {
                            const cur =
                              availableFormCourses.find((c: any) => c.title === formData.courseName) ||
                              availableFormCourses[0] ||
                              null;
                            setSelectedCourseForModal(cur);
                            setShowCourseInfoModal(true);
                          }}
                          className="w-full py-2.5 px-4 rounded-xl bg-[#FFF0ED] hover:bg-[#FFE4DE] text-[#C45050] border border-[#F2D9D3] hover:border-[#D97777] text-[13px] sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer group"
                        >
                          <Eye className="w-4 h-4 text-[#C45050] group-hover:scale-110 transition-transform" />
                          <span>
                            {formData.courseName
                              ? 'Xem chi tiết thông tin khóa học đã chọn (Lịch & Địa điểm)'
                              : 'Xem chi tiết thông tin các khóa học (Lịch & Địa điểm)'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* 6. Họ Tên Người Giới Thiệu */}
                  {leadSettings.fields?.referrerName?.enabled !== false && (
                    <div>
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        Họ tên người giới thiệu (Nếu có)
                      </label>
                      <input
                        type="text"
                        placeholder={
                          leadSettings.fields?.referrerName?.placeholder ||
                          'Họ Tên Người Giới Thiệu Bạn (Nếu Không Có Thì Bỏ Trống)'
                        }
                        value={formData.referrerName}
                        onChange={(e) =>
                          setFormData({ ...formData, referrerName: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] placeholder-slate-400 rounded-xl border border-[#F2D9D3] focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium transition-all"
                      />
                    </div>
                  )}

                  {/* 7. SĐT Người Giới Thiệu */}
                  {leadSettings.fields?.referrerPhone?.enabled !== false && (
                    <div>
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        SĐT người giới thiệu (Nếu có)
                      </label>
                      <input
                        type="tel"
                        placeholder={
                          leadSettings.fields?.referrerPhone?.placeholder ||
                          'SĐT Người Giới Thiệu Bạn (Nếu Không có thì bỏ trống)'
                        }
                        value={formData.referrerPhone}
                        onChange={(e) =>
                          setFormData({ ...formData, referrerPhone: e.target.value })
                        }
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] placeholder-slate-400 rounded-xl border border-[#F2D9D3] focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium transition-all"
                      />
                    </div>
                  )}

                  {/* 8. Lý do lớn nhất */}
                  {leadSettings.fields?.reason?.enabled !== false && (
                    <div>
                      <label className="block text-[14px] sm:text-[15px] font-bold text-[#111827] mb-1.5">
                        Lý do lớn nhất bạn muốn tham gia khóa học
                      </label>
                      <textarea
                        rows={3}
                        placeholder={
                          leadSettings.fields?.reason?.placeholder ||
                          'Lý do lớn nhất bạn muốn tham gia khoá học là gì?'
                        }
                        value={formData.reason}
                        onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                        className="w-full px-4 py-3 bg-[#FFF8F6] text-[#111827] placeholder-slate-400 rounded-xl border border-[#F2D9D3] focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#D97777] text-[15px] font-medium transition-all resize-none"
                      />
                    </div>
                  )}

                  {/* 9. Nút Đăng Ký */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={formSubmitting}
                      className="w-full py-4 rounded-full bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:opacity-95 text-white font-extrabold text-[15px] sm:text-base tracking-wide cursor-pointer transition-all shadow-[0_12px_30px_-8px_rgba(196,80,80,0.5)] flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-70"
                    >
                      {formSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg
                            className="animate-spin h-5 w-5 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                          >
                            <circle
                              className="opacity-25"
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="4"
                            />
                            <path
                              className="opacity-75"
                              fill="currentColor"
                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                          </svg>
                          <span>Đang Gửi Đăng Ký &amp; Ghi Nhận...</span>
                        </span>
                      ) : (
                        <span>
                          {leadSettings.submitButtonText || 'Đăng Ký Tham Gia Khoá Học'}
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <p className="text-xs text-slate-400 font-medium">
            Học Làm Online • Website: hoclamonline.com • Hỗ trợ học viên 24/7
          </p>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* MODAL XEM CHI TIẾT THÔNG TIN KHÓA HỌC (LỊCH HỌC & ĐỊA ĐIỂM)               */}
      {/* ========================================================================= */}
      {showCourseInfoModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto"
          onClick={() => setShowCourseInfoModal(false)}
        >
          <div
            className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col text-slate-900 animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className="px-5 py-4 sm:px-6 sm:py-4.5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between shrink-0 border-b border-slate-700/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FF914D] to-[#C45050] flex items-center justify-center text-white shadow-md">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                    CHƯƠNG TRÌNH ĐÀO TẠO THỰC CHIẾN
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                    Thông Tin Chi Tiết Khóa Học
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowCourseInfoModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                title="Đóng modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Selector nhanh giữa các khóa học nếu có nhiều khóa (chỉ hiển thị các khóa được tick chọn) */}
            {availableFormCourses.length > 1 && (
              <div className="px-5 sm:px-6 py-2.5 bg-slate-50 border-b border-slate-200 shrink-0 overflow-x-auto flex items-center gap-1.5 scrollbar-thin">
                <span className="text-[11px] font-bold text-slate-500 shrink-0 mr-1">Khóa học:</span>
                {availableFormCourses.map((c: any) => {
                  const isCur = (selectedCourseForModal?.title === c.title) || (selectedCourseForModal?.id === c.id);
                  return (
                    <button
                      key={c.id || c.slug || c.title}
                      type="button"
                      onClick={() => setSelectedCourseForModal(c)}
                      className={`px-3 py-1 rounded-full text-xs font-bold shrink-0 transition-all cursor-pointer ${
                        isCur
                          ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-xs'
                          : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {c.title}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Nội dung chi tiết của khóa học */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
              {/* Ảnh Banner Khóa Học (nếu có) */}
              {selectedCourseForModal?.bannerImage && (
                <div className="relative w-full h-40 sm:h-52 rounded-2xl overflow-hidden border border-slate-200 shadow-xs bg-slate-900 group">
                  <img
                    src={selectedCourseForModal.bannerImage}
                    alt={selectedCourseForModal.title || 'Banner Khóa Học'}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-2.5 left-3 px-2.5 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-xs text-white text-[11px] font-bold border border-white/20">
                    {selectedCourseForModal.format === 'offline'
                      ? 'Học Offline Trực Tiếp'
                      : selectedCourseForModal.format === 'hybrid'
                      ? 'Học Kết Hợp Online & Offline'
                      : 'Học Online Trực Tuyến'}
                  </span>
                </div>
              )}

              {/* Tiêu đề khóa học & Chi phí tham gia */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[11px] font-bold">
                    Khóa Đào Tạo AI Thực Chiến
                  </span>

                  {/* Chi phí tham gia: Nếu tích chọn (hasPrice === true) thì hiển thị giá; nếu không tích thì không hiển thị thông tin này */}
                  {selectedCourseForModal?.hasPrice && selectedCourseForModal?.price ? (
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-[11px] font-black flex items-center gap-1 shadow-xs">
                      <DollarSign className="w-3.5 h-3.5 text-amber-600" />
                      <span>Chi Phí: {selectedCourseForModal.price}</span>
                    </span>
                  ) : null}
                </div>

                <h4 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug">
                  {selectedCourseForModal?.title || 'Chương Trình Đào Tạo AI Vận Hành'}
                </h4>
                {selectedCourseForModal?.shortDesc && selectedCourseForModal.shortDesc !== selectedCourseForModal.title && (
                  <p className="text-xs sm:text-sm text-slate-600 font-medium">
                    {selectedCourseForModal.shortDesc}
                  </p>
                )}
              </div>

              {/* Grid 4 Thẻ Thông Tin Cốt Lõi: Thời gian, Địa điểm, Giảng viên, Hình thức */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* 1. Thời gian học */}
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
                  <div className="flex items-center gap-2 text-amber-800 text-xs font-black uppercase tracking-wide">
                    <Calendar className="w-4 h-4 text-amber-600" />
                    <span>Thời Gian Học</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 font-bold leading-snug">
                    {selectedCourseForModal?.schedule || 'Linh hoạt theo lộ trình • Có video xem lại 24/7'}
                  </p>
                  <span className="text-[11px] text-amber-700 font-medium block">
                    Có video quay lại xem trọn đời 24/7
                  </span>
                </div>

                {/* 2. Địa điểm học */}
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-1">
                  <div className="flex items-center gap-2 text-emerald-800 text-xs font-black uppercase tracking-wide">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    <span>Địa Điểm Học</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 font-bold leading-snug">
                    {selectedCourseForModal?.location || 'Phòng Zoom Online Trực Tuyến & Nền tảng LMS'}
                  </p>
                  <span className="text-[11px] text-emerald-700 font-medium block">
                    Học trực tiếp tương tác 2 chiều với giảng viên
                  </span>
                </div>

                {/* 3. Giảng viên trực tiếp */}
                <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-200/80 space-y-1">
                  <div className="flex items-center gap-2 text-sky-800 text-xs font-black uppercase tracking-wide">
                    <User className="w-4 h-4 text-sky-600" />
                    <span>Giảng Viên Đào Tạo</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 font-bold leading-snug">
                    {selectedCourseForModal?.instructor || 'Huệ Nguyễn'}
                  </p>
                </div>

                {/* 4. Hình thức học online/offline */}
                <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200/80 space-y-1">
                  <div className="flex items-center gap-2 text-purple-800 text-xs font-black uppercase tracking-wide">
                    <Award className="w-4 h-4 text-purple-600" />
                    <span>Hình Thức Học</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-800 font-bold leading-snug">
                    {selectedCourseForModal?.format === 'offline'
                      ? 'Trực Tiếp (Offline tại lớp)'
                      : selectedCourseForModal?.format === 'hybrid'
                      ? 'Kết Hợp (Online & Offline)'
                      : 'Trực Tuyến (Online qua Zoom & LMS)'}
                  </p>
                </div>
              </div>

              {/* Chi tiết nội dung chương trình đào tạo */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-slate-900 font-black text-sm">
                  <BookOpen className="w-4 h-4 text-sky-600" />
                  <span>Nội Dung Đào Tạo</span>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 leading-relaxed font-medium space-y-2 whitespace-pre-line">
                  {selectedCourseForModal?.curriculum ||
                    selectedCourseForModal?.content ||
                    `1. Tư duy cốt lõi về ứng dụng AI trong tối ưu vận hành doanh nghiệp và bán hàng.\n2. Kỹ thuật viết Prompt Hook 3 giây giữ chân người xem đa nền tảng.\n3. Quy trình tự động sản xuất hàng loạt video ngắn bằng CapCut và AI Voice tiếng Việt chuẩn.\n4. Xây dựng trợ lý ảo AI tự động đăng bài, đăng video qua API OAuth và chăm sóc tương tác 24/7.\n5. Tối ưu phễu thu hút khách hàng tiềm năng và kết nối Zalo tự động hóa.`}
                </div>
              </div>

              {/* Kết quả đạt được */}
              {selectedCourseForModal?.outcomes && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-black text-sm">
                    <Trophy className="w-4 h-4 text-emerald-600" />
                    <span>Kết Quả Đạt Được Sau Khóa Học</span>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs sm:text-sm text-emerald-950 leading-relaxed font-medium space-y-2 whitespace-pre-line">
                    {selectedCourseForModal.outcomes}
                  </div>
                </div>
              )}
            </div>

            {/* Footer Modal Action */}
            <div className="px-5 py-3.5 sm:px-6 sm:py-4 bg-slate-50 border-t border-slate-200 shrink-0 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowCourseInfoModal(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition-all cursor-pointer"
              >
                Đóng
              </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedCourseForModal?.title) {
                      setFormData((prev) => ({
                        ...prev,
                        courseName: selectedCourseForModal.title,
                      }));
                    }
                    setShowCourseInfoModal(false);
                    // Cuộn nhẹ tới form
                    if (typeof document !== 'undefined') {
                      const formEl = document.getElementById('form-dang-ky');
                      if (formEl) {
                        formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }
                    }
                  }}
                  className="w-1/2 sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:from-orange-600 hover:to-rose-600 text-white text-xs font-black shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Chọn Khóa Này &amp; Điền Form</span>
                </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LIGHTBOX PHÓNG TO HÌNH ẢNH                                                */}
      {/* ========================================================================= */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md cursor-pointer"
          onClick={() => setLightboxImage(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
            <img
              src={lightboxImage}
              alt="Hình ảnh phóng to"
              className="w-full h-auto max-h-[85vh] object-contain"
            />
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/60 text-white text-xs font-bold hover:bg-black"
            >
              Đóng (ESC)
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL POPUP THÔNG BÁO ĐĂNG KÝ THÀNH CÔNG (TỐI ƯU 100% CHO MOBILE & DESKTOP) */}
      {/* ========================================================================= */}
      {showSuccessModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setShowSuccessModal(false)}
        >
          <div
            className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-2xl border border-slate-100 animate-in zoom-in-95 duration-200 text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              title="Đóng thông báo"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h3 className="text-2xl font-black text-slate-900">
              {leadSettings.successState?.title || 'Đăng Ký Thành Công!'}
            </h3>

            <p className="text-sm sm:text-base text-slate-700 leading-relaxed font-semibold max-w-sm mx-auto">
              {leadSettings.successState?.message ||
                'Cảm ơn bạn đã đăng ký thông tin, vui lòng tham gia nhóm Zalo để nhận thông báo về lớp học.'}
            </p>

            {leadSettings.successState?.showZaloButton !== false && (
              <div className="pt-2">
                <a
                  href={leadSettings.funnel?.zaloGroupUrl || 'https://zalo.me/g/wersug423'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0068FF] hover:bg-[#0054cc] text-white font-black text-sm sm:text-base shadow-xl hover:shadow-blue-500/30 transition-all cursor-pointer group"
                >
                  <span>
                    {leadSettings.successState?.zaloButtonText ||
                      'Tham gia nhóm Zalo lớp học nhận thông báo'}
                  </span>
                  <ExternalLink className="w-4 h-4 opacity-80 group-hover:translate-x-0.5 transition-transform" />
                </a>
                <p className="text-xs text-slate-500 mt-2 font-medium">
                  Bấm vào nút trên để vào nhóm Zalo nhận tài liệu và lịch thông báo lớp học
                </p>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowSuccessModal(false);
                  if (typeof window !== 'undefined') {
                    window.location.href = '/';
                  }
                }}
                className="px-6 py-2.5 rounded-lg bg-slate-900 text-white font-bold text-xs sm:text-sm hover:bg-slate-800 transition-all cursor-pointer"
              >
                {leadSettings.successState?.secondaryButtonText || 'Về Trang Chủ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
