import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { CourseEditorForm } from '@/components/admin/CourseEditorForm';
import { ComboManager } from '@/components/admin/ComboManager';
import { SiteSettingsManager } from '@/components/admin/SiteSettingsManager';
import { StudentsManager } from '@/components/admin/StudentsManager';
import { LeadFormManager } from '@/components/admin/LeadFormManager';
import { WebTemplatesManager } from '@/components/admin/WebTemplatesManager';
import { SiteSettings, DEFAULT_SITE_SETTINGS } from '@/types/site-settings';
import { DEFAULT_SKILLS_DATA, DEFAULT_TOOLS_CATALOG } from '@/data/defaultCatalog';
import {
  LayoutDashboard,
  Video,
  BookOpen,
  Zap,
  Wrench,
  Newspaper,
  ShoppingBag,
  Settings,
  Plus,
  Edit,
  Trash2,
  Save,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  ArrowLeft,
  ExternalLink,
  Copy,
  Search,
  Filter,
  Eye,
  RefreshCw,
  AlertCircle,
  X,
  ChevronDown,
  ChevronRight,
  GraduationCap,
  DollarSign,
  Users,
  Layers,
  Tag,
  ShieldCheck,
  Check,
  Award,
  Sparkles,
  TrendingUp,
  Headphones,
  QrCode,
  FileText,
  Lock,
  Sliders,
  Percent,
  Gift,
  Link2,
  BarChart3,
  HelpCircle,
  FileCheck,
  CheckSquare,
  Bookmark,
  Wand2,
  Globe,
} from 'lucide-react';

// Preset ready images in project
export const PRESET_IMAGES = [
  { name: 'Khóa SEO YouTube', url: '/images/course-seo-youtube.jpg', type: 'course' },
  { name: 'Khóa AI Agent Team', url: '/images/course-ai-agent-team.jpg', type: 'course' },
  { name: 'Khóa AI Video K02/2026', url: '/images/course-ai-video-k02.jpg', type: 'course' },
  { name: 'Khóa Học Nổi Bật', url: '/images/course-featured-vn.jpg', type: 'course' },
  { name: 'Slide AI Creator', url: '/images/slide-ai-video-creator.jpg', type: 'course' },
  { name: 'Nhân Sự AI Agent', url: '/images/skill-char-agent.jpg', type: 'skill' },
  { name: 'Nhân Sự AI Main', url: '/images/skill-char-main.jpg', type: 'skill' },
  { name: 'Nhân Sự AI Video', url: '/images/skill-char-video.jpg', type: 'skill' },
  { name: 'Agent 1 Researcher', url: '/images/agent-1-researcher.jpg', type: 'skill' },
  { name: 'Agent 2 Copywriter', url: '/images/agent-2-copywriter.jpg', type: 'skill' },
  { name: 'Agent 3 Producer', url: '/images/agent-3-producer.jpg', type: 'skill' },
  { name: 'Agent 4 Sales', url: '/images/agent-4-sales.jpg', type: 'skill' },
  { name: 'Sản Phẩm Trước Cắt', url: '/images/sample-product-before.png', type: 'tool' },
  { name: 'Sản Phẩm Sau Cắt', url: '/images/sample-product-after.png', type: 'tool' },
  { name: 'Giày Thể Thao Trước', url: '/images/tool-cutout-shoe.jpg', type: 'tool' },
  { name: 'Mỹ Phẩm Trước', url: '/images/tool-cutout-product.jpg', type: 'tool' },
  { name: 'Bảng Màu Trước', url: '/images/tool-personal-color.jpg', type: 'tool' },
  { name: 'Blog AI Video Tự Động', url: '/images/blog-video-automation.jpg', type: 'blog' },
  { name: 'Blog Đội Ngũ AI Agent', url: '/images/blog-ai-agent-system.jpg', type: 'blog' },
  { name: 'Blog Phễu Sales VietQR', url: '/images/blog-sales-funnel-vietqr.jpg', type: 'blog' },
  { name: 'Chân Dung Huệ Nguyễn', url: '/images/hue-nguyen-portrait.jpg', type: 'avatar' },
];

export interface MasterAdminCMSProps {
  onBackToSite?: () => void;
}

export function MasterAdminCMS({ onBackToSite }: MasterAdminCMSProps) {
  const router = useRouter();
  // Navigation tabs in CMS
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'courses' | 'skills' | 'tools' | 'web-templates' | 'combos' | 'ebooks' | 'blog' | 'orders' | 'students' | 'coupons' | 'settings' | 'media' | 'roles' | 'lead-form'
  >('dashboard');

  // Phân quyền vai trò hiện tại trong CMS (admin | writer | approver)
  const [currentCmsRole, setCurrentCmsRole] = useState<'admin' | 'writer' | 'approver'>('admin');

  // Dữ liệu Quản lý vai trò và người dùng từ Supabase
  const [rolesList, setRolesList] = useState<any[]>([]);
  const [rolesUsersList, setRolesUsersList] = useState<any[]>([]);
  const [rolesSearchQuery, setRolesSearchQuery] = useState('');
  const [rolesFilterRole, setRolesFilterRole] = useState<string>('all');
  const [rolesLoading, setRolesLoading] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserForm, setNewUserForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    role: 'member' as 'member' | 'admin' | 'writer' | 'approver',
  });

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Nạp vai trò người dùng hiện tại và danh sách vai trò từ Supabase khi mở CMS
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('hoclamonline_user');
      if (savedUser) {
        const u = JSON.parse(savedUser);
        const r = (u.role || '').toLowerCase();
        if (r === 'writer' || r === 'staff') {
          setCurrentCmsRole('writer');
          setActiveTab('blog');
        } else if (r === 'approver' || r === 'instructor') {
          setCurrentCmsRole('approver');
          setActiveTab('blog');
        } else {
          setCurrentCmsRole('admin');
        }
      }
    } catch {}
    fetchRolesData();
  }, []);

  const fetchRolesData = async () => {
    try {
      setRolesLoading(true);
      const res = await fetch('/api/admin/roles-manager');
      const data = await res.json();
      if (data.success) {
        setRolesList(data.roles || []);
        setRolesUsersList(data.users || []);
      }
    } catch (e) {
      console.warn('Lỗi tải danh sách vai trò:', e);
    } finally {
      setRolesLoading(false);
    }
  };

  const handleSwitchCmsRole = (role: 'admin' | 'writer' | 'approver') => {
    setCurrentCmsRole(role);
    if (role === 'writer' || role === 'approver') {
      setActiveTab('blog');
      showToast(
        `Đã chuyển chế độ xem: ${
          role === 'writer' ? 'Viết nội dung (Chỉ thấy chức năng đăng bài)' : 'Phê duyệt nội dung (Đăng bài & Xuất bản)'
        }`
      );
    } else {
      showToast('Đã chuyển chế độ xem: Quản trị hệ thống (Toàn quyền tất cả tính năng)');
    }
  };

  const handleUpdateUserRole = async (userId: string, newRole: string) => {
    try {
      const res = await fetch('/api/admin/roles-manager', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newRole }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || `Đã cập nhật vai trò sang: ${newRole}`);
        fetchRolesData();
      } else {
        alert(data.error || 'Không thể cập nhật vai trò.');
      }
    } catch (e: any) {
      alert(e?.message || 'Lỗi khi cập nhật vai trò.');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserForm.email.trim()) {
      alert('Vui lòng nhập Email người dùng.');
      return;
    }
    try {
      const res = await fetch('/api/admin/roles-manager', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUserForm),
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Đã tạo tài khoản và phân vai trò thành công!');
        setShowAddUserModal(false);
        setNewUserForm({ fullName: '', email: '', password: '', phone: '', role: 'member' });
        fetchRolesData();
      } else {
        alert(data.error || 'Lỗi khi tạo tài khoản.');
      }
    } catch (e: any) {
      alert(e?.message || 'Lỗi khi tạo tài khoản.');
    }
  };

  const handleDeleteUser = async (userId: string, email: string) => {
    if (!confirm(`Bạn có chắc muốn xóa người dùng "${email}" khỏi hệ thống?`)) return;
    try {
      const res = await fetch(`/api/admin/roles-manager?id=${userId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast(data.message || 'Đã xóa người dùng thành công.');
        fetchRolesData();
      } else {
        alert(data.error || 'Không thể xóa người dùng.');
      }
    } catch (e: any) {
      alert(e?.message || 'Lỗi xóa người dùng.');
    }
  };

  // 1. COURSES STATE
  const [courses, setCourses] = useState<any[]>([
    {
      id: 'quy-trinh-xay-kenh-seo',
      slug: 'quy-trinh-xay-kenh-seo',
      title: 'Quy trình xây kênh chuẩn SEO',
      category: 'Xây Kênh & Video AI',
      categoryLabel: 'Xây Kênh & Video AI',
      price: 890000,
      originalPrice: 1890000,
      badge: 'Nổi bật nhất',
      duration: '8 Buổi (16 Giờ học thực chiến)',
      thumbnail: '/images/course-seo-youtube.jpg',
      shortDesc: 'Từng bước làm chủ quy trình xây dựng kênh video ngắn chuẩn SEO từ nghiên cứu từ khóa, lên kịch bản AI, sản xuất hàng loạt video chất lượng cao và giữ chân người xem 3 giây đầu tiên để bứt phá view tự nhiên.',
      highlights: 'Nghiên cứu từ khóa ngách\nKịch bản AI giữ chân 3s\nTối ưu metadata chuẩn thuật toán\nChuyển đổi đơn hàng',
    },
    {
      id: 'affiliate-marketing-az',
      slug: 'affiliate-marketing-az',
      title: 'Tiếp Thị Liên Kết (Affiliate Marketing) Từ A -Z',
      category: 'Marketing & Bán Hàng',
      categoryLabel: 'Marketing & Bán Hàng',
      price: 690000,
      originalPrice: 1490000,
      badge: 'Hot Sale',
      duration: '6 Buổi đào tạo',
      thumbnail: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=80',
      shortDesc: 'Bí mật giúp tạo nguồn thu nhập bằng cách bán sản phẩm qua phương pháp tiếp thị liên kết (Affiliate Marketing).',
      highlights: 'Chọn sản phẩm hoa hồng cao\nDựng video review chuyển đổi cao\nChiến lược gắn link giỏ hàng',
    },
    {
      id: 'xay-dung-doi-ngu-tro-ly-ai-agent',
      slug: 'xay-dung-doi-ngu-tro-ly-ai-agent',
      title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent',
      category: 'AI Agent Automation',
      categoryLabel: 'AI Agent Automation',
      price: 0,
      originalPrice: 990000,
      badge: 'Xu hướng 2026',
      duration: 'Khóa học online thực hành',
      thumbnail: '/images/course-ai-agent-team.jpg',
      shortDesc: 'Hướng dẫn cầm tay chỉ việc thiết lập 4 trợ lý AI Agent tự động: từ quét từ khóa, viết kịch bản, dựng video CapCut đến vận hành phễu chốt đơn 24/7 với chi phí 0đ.',
      highlights: 'Quét từ khóa & bắt trend\nViết kịch bản tự động\nDựng video hàng loạt\nChăm sóc và chốt đơn 24/7',
    },
    {
      id: 'set-forget-digital-product',
      slug: 'set-forget-digital-product',
      title: 'Set & Forget - Kinh Doanh Sản Phẩm Số',
      category: 'Marketing & Bán Hàng',
      categoryLabel: 'Marketing & Bán Hàng',
      price: 490000,
      originalPrice: 990000,
      badge: 'Tải về dùng ngay',
      duration: 'Tải về dùng ngay',
      thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=800&q=80',
      shortDesc: 'Biến mọi kiến thức, kỹ năng, đam mê thành sản phẩm số & bán nó đến... N lần ngay cả trong lúc ngủ.',
      highlights: 'Đóng gói sản phẩm số đắt giá\nTự động hóa bán hàng & Thu tiền\nChăm sóc sau bán hàng tự động',
    },
    {
      id: 'dung-video-ai-capcut-tu-dong',
      slug: 'dung-video-ai-capcut-tu-dong',
      title: 'Dựng Video Ngắn AI & CapCut Tự Động Hàng Loạt',
      category: 'Xây Kênh & Video AI',
      categoryLabel: 'Xây Kênh & Video AI',
      price: 590000,
      originalPrice: 1290000,
      badge: 'Mới 2026',
      duration: '5 Buổi thực hành chuyên sâu',
      thumbnail: '/images/blog-video-automation.jpg',
      shortDesc: 'Làm chủ quy trình biến ảnh tĩnh thành video nói AI tiếng Việt cảm xúc, chèn phụ đề karaoke phát sáng và hiệu ứng âm thanh chuẩn thuật toán giữ chân người xem.',
      highlights: 'Chuẩn hóa hình ảnh & Voice AI\nTự động hóa timeline CapCut\nPhụ đề karaoke phát sáng',
    },
    {
      id: 'pheu-ban-hang-tu-dong-vietqr',
      slug: 'pheu-ban-hang-tu-dong-vietqr',
      title: 'Thiết Lập Phễu Bán Hàng Tự Động 24/7 & VietQR',
      category: 'AI Agent Automation',
      categoryLabel: 'AI Agent Automation',
      price: 0,
      originalPrice: 790000,
      badge: 'Miễn phí 0đ',
      duration: '4 Buổi hướng dẫn chi tiết',
      thumbnail: '/images/blog-sales-funnel-vietqr.jpg',
      shortDesc: 'Xây dựng hệ thống thu hút khách hàng bằng quà tặng Ebook mồi câu, tự động chăm sóc qua Zalo/Email và tạo mã QR thanh toán VietQR tức thì 24/7.',
      highlights: 'Xây dựng mồi câu Ebook\nLanding page chuyển đổi\nKết nối thanh toán VietQR 24/7',
    },
  ]);

  // Course Editor & Modal state
  const [courseViewMode, setCourseViewMode] = useState<'list' | 'editor'>('list');
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<any | null>(null);

  const handleCourseSaved = (savedCourse: any) => {
    const existingIndex = courses.findIndex(
      (c) => (c.id && c.id === savedCourse.id) || (c.slug && c.slug === savedCourse.slug) || (c.db_id && c.db_id === savedCourse.db_id)
    );
    let updated: any[];
    if (existingIndex >= 0) {
      updated = [...courses];
      updated[existingIndex] = { ...updated[existingIndex], ...savedCourse };
    } else {
      updated = [savedCourse, ...courses];
    }
    setCourses(updated);

    // Sync to localStorage & broadcast event
    try {
      const currentSaved = localStorage.getItem('hoclamonline_admin_data_v1');
      const parsed = currentSaved ? JSON.parse(currentSaved) : {};
      parsed.courses = updated;
      localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsed));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: parsed }));
      }
    } catch (e) {
      console.warn('Sync error on course saved:', e);
    }
    showToast('Đã lưu khóa học thành công!');
  };

  // 2. SKILLS STATE
  const [skills, setSkills] = useState<any[]>(DEFAULT_SKILLS_DATA);
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<any | null>(null);
  const skillAvatarInputRef = useRef<HTMLInputElement>(null);
  const [uploadingSkillAvatar, setUploadingSkillAvatar] = useState(false);

  const handleSkillAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingSkill) return;
    setUploadingSkillAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'skills');
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditingSkill({ ...editingSkill, thumbnail: data.url });
        showToast('Đã tải ảnh avatar lên thành công!');
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            setEditingSkill({ ...editingSkill, thumbnail: ev.target.result as string });
            showToast('Đã tải ảnh avatar vào form!');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setEditingSkill({ ...editingSkill, thumbnail: ev.target.result as string });
          showToast('Đã tải ảnh avatar vào form!');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingSkillAvatar(false);
      if (skillAvatarInputRef.current) skillAvatarInputRef.current.value = '';
    }
  };

  const handleSaveSkill = async () => {
    if (!editingSkill) return;
    try {
      const existingIndex = skills.findIndex((s) => s.id === editingSkill.id);
      let updated: any[];
      if (existingIndex >= 0) {
        updated = [...skills];
        updated[existingIndex] = editingSkill;
      } else {
        updated = [editingSkill, ...skills];
      }
      setSkills(updated);

      // Save to Supabase DB via /api/admin/skills
      await fetch('/api/admin/skills', {
        method: existingIndex >= 0 ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingSkill),
      });

      // Sync to localStorage & broadcast event
      const currentSaved = localStorage.getItem('hoclamonline_admin_data_v1');
      const parsed = currentSaved ? JSON.parse(currentSaved) : {};
      parsed.skills = updated;
      localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsed));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: parsed }));
      }
      setSkillModalOpen(false);
      showToast('Đã lưu bộ SKILL và đồng bộ cơ sở dữ liệu!');
    } catch (err) {
      console.error('Error saving skill:', err);
      showToast('Lỗi khi lưu bộ SKILL!');
    }
  };

  const handleDeleteSkill = async (s: any) => {
    if (!confirm(`Bạn có chắc muốn xóa SKILL "${s.title}"?`)) return;
    try {
      const targetId = s.db_id || s.id || s.code;
      // Delete from Supabase DB via /api/admin/skills
      const res = await fetch(`/api/admin/skills?id=${encodeURIComponent(targetId)}`, {
        method: 'DELETE',
      });
      const resData = await res.json();
      if (!res.ok || resData.error) {
        showToast('❌ ' + (resData?.error || 'Lỗi xóa SKILL trên CSDL!'));
        return;
      }

      const updated = skills.filter((item) => item.id !== s.id && item.db_id !== s.db_id);
      setSkills(updated);

      // Sync to localStorage & broadcast event
      const currentSaved = localStorage.getItem('hoclamonline_admin_data_v1');
      const parsed = currentSaved ? JSON.parse(currentSaved) : {};
      parsed.skills = updated;
      localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsed));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: parsed }));
      }
      showToast('Đã xóa bộ SKILL trên CSDL Supabase thành công!');
    } catch (err: any) {
      console.error('Error deleting skill:', err);
      showToast('❌ ' + (err?.message || 'Lỗi khi xóa bộ SKILL!'));
    }
  };

  // TAXONOMIES (DYNAMIC CATEGORIES & FUNCTION GROUPS)
  const [taxonomies, setTaxonomies] = useState<{
    toolGroups: string[];
    skillCategories: string[];
    ebookCategories: string[];
    courseCategories: string[];
    blogCategories: string[];
  }>({
    toolGroups: [
      'Công cụ miễn phí',
      'Công cụ tạo video bán hàng',
      'Công cụ tạo video giáo dục',
      'Công cụ tạo video nhân hiệu',
      'Công cụ tự động hóa kịch bản',
    ],
    skillCategories: [
      'Thiết kế & Ảnh',
      'Video & Kịch bản',
      'Âm thanh & Lồng tiếng',
      'Bán hàng 24/7',
      'SEO & Nghiên cứu',
    ],
    ebookCategories: [
      'Ebook Kịch Bản AI',
      'Cẩm Nang Prompt Thực Chiến',
      'Quy Trình Xây Kênh Triệu View',
      'Sách Chiến Lược Affiliate',
    ],
    courseCategories: [
      'Xây Kênh & Video AI',
      'Marketing & Bán Hàng',
      'AI Agent Automation',
    ],
    blogCategories: [
      'Bản tin AI',
      'Kiến Thức Chia Sẻ',
      'Hướng Dẫn Cách Làm',
    ],
  });
  const [newTaxonomyInput, setNewTaxonomyInput] = useState<Record<string, string>>({
    toolGroups: '',
    skillCategories: '',
    ebookCategories: '',
    courseCategories: '',
    blogCategories: '',
  });

  const handleAddTaxonomyItem = (groupKey: keyof typeof taxonomies) => {
    const val = (newTaxonomyInput[groupKey] || '').trim();
    if (!val) return;
    if (taxonomies[groupKey].includes(val)) {
      showToast('Mục này đã tồn tại trong danh sách!');
      return;
    }
    const updated = {
      ...taxonomies,
      [groupKey]: [...taxonomies[groupKey], val],
    };
    setTaxonomies(updated);
    setNewTaxonomyInput({ ...newTaxonomyInput, [groupKey]: '' });
    showToast(`Đã thêm mục "${val}" vào danh sách!`);
  };

  const handleRemoveTaxonomyItem = (groupKey: keyof typeof taxonomies, itemToRemove: string) => {
    if (taxonomies[groupKey].length <= 1) {
      showToast('Danh sách phải có tối thiểu 1 mục phân loại!');
      return;
    }
    const updated = {
      ...taxonomies,
      [groupKey]: taxonomies[groupKey].filter((i) => i !== itemToRemove),
    };
    setTaxonomies(updated);
    showToast(`Đã xóa mục "${itemToRemove}" khỏi danh sách!`);
  };

  // 3. TOOLS STATE
  const [tools, setTools] = useState<any[]>(DEFAULT_TOOLS_CATALOG);
  const [toolModalOpen, setToolModalOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<any | null>(null);
  const toolAvatarInputRef = useRef<HTMLInputElement>(null);
  const [uploadingToolAvatar, setUploadingToolAvatar] = useState(false);

  const handleToolAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingTool) return;
    setUploadingToolAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'tools');
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditingTool({ ...editingTool, thumbnail: data.url });
        showToast('Đã tải ảnh thumbnail công cụ lên thành công!');
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            setEditingTool({ ...editingTool, thumbnail: ev.target.result as string });
            showToast('Đã tải ảnh thumbnail vào form!');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setEditingTool({ ...editingTool, thumbnail: ev.target.result as string });
          showToast('Đã tải ảnh thumbnail vào form!');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingToolAvatar(false);
      if (toolAvatarInputRef.current) toolAvatarInputRef.current.value = '';
    }
  };

  const handleSaveTool = async () => {
    if (!editingTool) return;
    try {
      const existingIndex = tools.findIndex((t) => t.id === editingTool.id);
      let updated: any[];
      if (existingIndex >= 0) {
        updated = [...tools];
        updated[existingIndex] = editingTool;
      } else {
        updated = [editingTool, ...tools];
      }
      setTools(updated);

      // Save to Supabase DB via /api/admin/ai-tools
      await fetch('/api/admin/ai-tools', {
        method: existingIndex >= 0 ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingTool),
      });

      // Sync to localStorage & broadcast event
      const currentSaved = localStorage.getItem('hoclamonline_admin_data_v1');
      const parsed = currentSaved ? JSON.parse(currentSaved) : {};
      parsed.tools = updated;
      localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsed));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: parsed }));
      }
      setToolModalOpen(false);
      showToast('Đã lưu công cụ AI và đồng bộ cơ sở dữ liệu!');
    } catch (err) {
      console.error('Error saving tool:', err);
      showToast('Lỗi khi lưu công cụ AI!');
    }
  };

  const handleDeleteTool = async (t: any) => {
    if (!confirm(`Bạn có chắc muốn xóa công cụ "${t.title}"?`)) return;
    try {
      const targetId = t.db_id || t.id || t.slug;
      // Delete from Supabase DB via /api/admin/ai-tools
      const res = await fetch(`/api/admin/ai-tools?id=${encodeURIComponent(targetId)}`, {
        method: 'DELETE',
      });
      const resData = await res.json();
      if (!res.ok || resData.error) {
        showToast('❌ ' + (resData?.error || 'Lỗi xóa công cụ trên CSDL!'));
        return;
      }

      const updated = tools.filter((item) => item.id !== t.id && item.db_id !== t.db_id);
      setTools(updated);

      // Sync to localStorage & broadcast event
      const currentSaved = localStorage.getItem('hoclamonline_admin_data_v1');
      const parsed = currentSaved ? JSON.parse(currentSaved) : {};
      parsed.tools = updated;
      localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsed));
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: parsed }));
      }
      showToast('Đã xóa công cụ trên CSDL Supabase thành công!');
    } catch (err: any) {
      console.error('Error deleting tool:', err);
      showToast('❌ ' + (err?.message || 'Lỗi khi xóa công cụ!'));
    }
  };

  // 4. EBOOKS STATE (KHO SÁCH SỐ & TÀI LIỆU AI)
  const [ebooks, setEbooks] = useState<any[]>([
    {
      id: 'ebook-01',
      num: '01',
      title: 'Bí Kíp 100+ Prompt AI Viết Kịch Bản Triệu View',
      category: 'Ebook Kịch Bản AI',
      price: 149000,
      originalPrice: 299000,
      author: 'Huệ Nguyễn',
      pages: 120,
      thumbnail: '/images/course-seo-youtube.jpg',
      pdfUrl: 'https://drive.google.com/drive/folders/hoclamonline-ebook1',
      description: 'Tổng hợp hơn 100 prompt thực chiến giữ chân người xem 3 giây đầu, bẻ khóa tâm lý khách hàng và gia tăng tỷ lệ chuyển đổi đơn hàng.',
    },
    {
      id: 'ebook-02',
      num: '02',
      title: 'Cẩm Nang Xây Dựng Đội Ngũ Trợ Lý AI Agent Tự Động Hóa',
      category: 'Cẩm Nang Prompt Thực Chiến',
      price: 199000,
      originalPrice: 399000,
      author: 'Đội Ngũ HoclamOnline',
      pages: 180,
      thumbnail: '/images/course-ai-agent-team.jpg',
      pdfUrl: 'https://drive.google.com/drive/folders/hoclamonline-ebook2',
      description: 'Hướng dẫn quy trình từng bước kết hợp Claude, GPT và CapCut tự động sản xuất nội dung đa nền tảng không giới hạn.',
    },
  ]);
  const [ebookModalOpen, setEbookModalOpen] = useState(false);
  const [editingEbook, setEditingEbook] = useState<any | null>(null);
  const ebookAvatarInputRef = useRef<HTMLInputElement>(null);
  const [uploadingEbookAvatar, setUploadingEbookAvatar] = useState(false);

  const handleEbookAvatarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingEbook) return;
    setUploadingEbookAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'ebooks');
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditingEbook({ ...editingEbook, thumbnail: data.url });
        showToast('Đã tải ảnh bìa Ebook lên thành công!');
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            setEditingEbook({ ...editingEbook, thumbnail: ev.target.result as string });
            showToast('Đã tải ảnh bìa Ebook vào form!');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setEditingEbook({ ...editingEbook, thumbnail: ev.target.result as string });
          showToast('Đã tải ảnh bìa Ebook vào form!');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingEbookAvatar(false);
      if (ebookAvatarInputRef.current) ebookAvatarInputRef.current.value = '';
    }
  };

  // 5. BLOG POSTS STATE (CHUẨN SEO)
  const [blogPosts, setBlogPosts] = useState<any[]>([
    {
      id: 'bi-quyet-giu-chan-nguoi-xem-3-giay',
      title: 'Bí Quyết Giữ Chân Người Xem 3 Giây Đầu Khiến Video TikTok Đạt Triệu View Tự Nhiên',
      category: 'Bản tin AI',
      thumbnail: '/images/blog-video-automation.jpg',
      excerpt: 'Phân tích 5 công thức mở đầu gây tò mò đã được kiểm chứng trên hàng trăm kênh bán hàng thực chiến.',
      tags: '#AffiliateMarketing, #lamvideoai, #editvideotudong',
      author: 'Huệ Nguyễn',
      date: '14/11/2026',
      seoKeyword: 'video TikTok triệu view',
      content: '# Bí Quyết Giữ Chân Người Xem 3 Giây Đầu Khiến Video TikTok Đạt Triệu View Tự Nhiên\n\n## 1. Tầm quan trọng của Hook 3 giây đầu\nTrong thuật toán phân phối của TikTok, chỉ số giữ chân 3 giây đầu (3s Retention Rate) quyết định đến 70% khả năng video được đẩy lên xu hướng (FYP). Nếu người xem lướt qua trong 3 giây đầu tiên, video sẽ bị đánh giá là nội dung kém hấp dẫn.\n\n## 2. 5 Công thức Hook bẻ khóa tâm lý người xem\n- **Hook Nghịch Lý:** Nêu ra điều ngược đời nhưng đúng sự thật.\n- **Hook Nỗi Đau:** Đánh thẳng vào vấn đề nhức nhối người xem đang gặp phải.\n- **Hook Bật Mí Bí Mật:** Tiết lộ giải pháp chỉ 1% chuyên gia biết.\n- **Hook Số Liệu Sốc:** Đưa ra con số đo lường thực tế ấn tượng.\n- **Hook Before/After:** Cho thấy kết quả ngoạn mục trước và sau khi áp dụng.\n\n### 2.1. Hướng dẫn ứng dụng AI viết kịch bản tự động\nBạn có thể sử dụng các trợ lý AI để tạo hàng loạt biến thể kịch bản chỉ trong vài giây.\n\n## 3. Kết luận và Kêu gọi hành động (CTA)\nĐừng quên đặt câu hỏi tương tác ở cuối video để kích thích bình luận.',
    },
    {
      id: 'xay-dung-doi-ngu-tro-ly-ai-agent',
      title: 'Xây Dựng Đội Ngũ Trợ Lý AI Agent Tự Động Hóa Kinh Doanh Online Từ A-Z',
      category: 'Kiến Thức Chia Sẻ',
      thumbnail: '/images/blog-ai-agent-system.jpg',
      excerpt: 'Chi tiết cách thiết lập 4 trợ lý AI Agent phối hợp nhịp nhàng: quét từ khóa, viết kịch bản và chốt đơn 24/7.',
      tags: '#AiAgent, #TuDongHoa, #HocLamOnline',
      author: 'Chuyên gia AI',
      date: '13/11/2026',
      seoKeyword: 'AI Agent Tự Động Hóa',
      content: '# Xây Dựng Đội Ngũ Trợ Lý AI Agent Tự Động Hóa Kinh Doanh Online Từ A-Z\n\n## 1. AI Agent là gì và vì sao nên ứng dụng ngay hôm nay?\nAI Agent không chỉ là chatbot trả lời câu hỏi, mà là nhân sự số có khả năng tự suy luận, gọi công cụ và tự động hoàn thành chuỗi công việc phức tạp.\n\n## 2. Mô hình 4 trợ lý AI cốt lõi cho doanh nghiệp nhỏ\n- **Agent 1 - Nghiên cứu thị trường:** Quét từ khóa ngách và xu hướng mới nhất.\n- **Agent 2 - Sáng tạo nội dung:** Viết kịch bản và prompt hình ảnh.\n- **Agent 3 - Dựng video hàng loạt:** Tự động ráp video với CapCut.\n- **Agent 4 - Phễu bán hàng VietQR:** Xác nhận chuyển khoản và cấp tài nguyên 24/7.\n\n## 3. Lộ trình triển khai thực tế',
    },
    {
      id: 'tich-hop-sales-funnel-vietqr',
      title: 'Tích Hợp Sales Funnel Agent: Cỗ Máy Chăm Sóc & Chốt Đơn 24/7 Qua VietQR',
      category: 'Hướng Dẫn Cách Làm',
      thumbnail: '/images/blog-sales-funnel-vietqr.jpg',
      excerpt: 'Quy trình kết nối thanh toán tự động, gửi link Google Drive ngay sau khi có biến động số dư.',
      tags: '#VietQR, #SalesFunnel, #ChotDon247',
      author: 'Kỹ Thuật Viên',
      date: '12/11/2026',
      seoKeyword: 'Sales Funnel VietQR',
      content: '# Tích Hợp Sales Funnel Agent: Cỗ Máy Chăm Sóc & Chốt Đơn 24/7 Qua VietQR\n\n## 1. Giải pháp tự động hóa thanh toán không mất phí cổng\nThay vì phải trả 2-3% phí cổng thanh toán, sử dụng VietQR kết hợp hệ thống webhook ngân hàng giúp bạn đối soát tiền 0đ phí.\n\n## 2. Quy trình xử lý đơn hàng khép kín\nKhách quét mã QR -> Webhook nhận thông báo biến động số dư -> Hệ thống kích hoạt quyền học và gửi email tức thì.',
    },
  ]);
  const [blogModalOpen, setBlogModalOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<any | null>(null);
  const blogCoverInputRef = useRef<HTMLInputElement>(null);
  const [uploadingBlogCover, setUploadingBlogCover] = useState(false);
  const [keywordSuggestions, setKeywordSuggestions] = useState<string[]>([]);
  const [isGeneratingKeywords, setIsGeneratingKeywords] = useState(false);
  const [keywordVariant, setKeywordVariant] = useState(0);
  const [isGeneratingBlogAi, setIsGeneratingBlogAi] = useState(false);

  const handleBlogCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingBlog) return;
    setUploadingBlogCover(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'blog');
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setEditingBlog({ ...editingBlog, thumbnail: data.url });
        showToast('Đã tải ảnh bìa bài viết lên thành công!');
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            setEditingBlog({ ...editingBlog, thumbnail: ev.target.result as string });
            showToast('Đã tải ảnh bìa bài viết vào form!');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setEditingBlog({ ...editingBlog, thumbnail: ev.target.result as string });
          showToast('Đã tải ảnh bìa bài viết vào form!');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingBlogCover(false);
      if (blogCoverInputRef.current) blogCoverInputRef.current.value = '';
    }
  };

  // HELPER: Gợi ý từ khóa SEO bằng AI theo Tiêu Đề Bài Viết
  const handleGenerateKeywordSuggestions = (isRegenerate: boolean = false) => {
    if (!editingBlog?.title?.trim()) {
      showToast('⚠️ Vui lòng nhập Tiêu Đề Bài Viết trước để AI phân tích từ khóa!');
      return;
    }
    setIsGeneratingKeywords(true);
    const title = editingBlog.title.trim();
    const nextVariant = isRegenerate ? keywordVariant + 1 : 0;
    setKeywordVariant(nextVariant);

    // Keyword generator pools based on title semantics
    const cleanWords = title
      .toLowerCase()
      .replace(/[^a-z0-9àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ\s]/g, '')
      .split(/\s+/)
      .filter((w: string) => w.length > 2);

    const mainTopic = cleanWords.slice(0, 4).join(' ');

    const keywordPools = [
      // Pool 1: High Search Intent & Conversion
      [
        mainTopic,
        `${cleanWords.slice(0, 3).join(' ')} 2026`,
        `Cách ${cleanWords.slice(0, 3).join(' ')} hiệu quả`,
        `Bí quyết ${cleanWords.slice(0, 2).join(' ')} triệu view`,
        `Quy trình ${cleanWords.slice(0, 3).join(' ')} tự động`,
        `Kinh nghiệm ${cleanWords.slice(0, 2).join(' ')} cho người mới`,
      ],
      // Pool 2: Long-tail SEO & Google Ranking Queries
      [
        `Hướng dẫn ${cleanWords.slice(0, 3).join(' ')} từ A đến Z`,
        `Top công cụ ${cleanWords.slice(0, 2).join(' ')} mới nhất`,
        `Chiến lược ${cleanWords.slice(0, 3).join(' ')} chuyển đổi cao`,
        `Tối ưu ${cleanWords.slice(0, 2).join(' ')} chuẩn SEO`,
        `Sai lầm khi ${cleanWords.slice(0, 3).join(' ')} cần tránh`,
        `Tự động hóa ${cleanWords.slice(0, 3).join(' ')} với AI`,
      ],
      // Pool 3: Viral Trends & Video Mastery
      [
        `${cleanWords.slice(0, 3).join(' ')} không cần lộ mặt`,
        `Kiếm tiền từ ${cleanWords.slice(0, 2).join(' ')} 2026`,
        `Bộ prompt ${cleanWords.slice(0, 2).join(' ')} đỉnh cao`,
        `Thủ thuật ${cleanWords.slice(0, 3).join(' ')} ít người biết`,
        `Công thức ${cleanWords.slice(0, 2).join(' ')} bùng nổ tương tác`,
        `Tối ưu hóa phễu ${cleanWords.slice(0, 3).join(' ')}`,
      ],
    ];

    const chosenList = keywordPools[nextVariant % keywordPools.length].map((kw: string) =>
      kw.trim().charAt(0).toUpperCase() + kw.trim().slice(1)
    );

    setTimeout(() => {
      setKeywordSuggestions(chosenList);
      setIsGeneratingKeywords(false);
      if (!editingBlog.seoKeyword) {
        setEditingBlog((prev: any) => ({ ...prev, seoKeyword: chosenList[0] }));
      }
      showToast(isRegenerate ? '🔄 Đã đổi bộ từ khóa gợi ý mới!' : '✨ Đã phân tích và tạo danh sách từ khóa SEO!');
    }, 300);
  };

  // HELPER: Tính điểm SEO theo tiêu chuẩn VidIQ (0 - 100 điểm)
  const calculateSeoScore = (blog: any) => {
    let score = 0;
    const checks: { label: string; pass: boolean; points: number }[] = [];
    if (!blog) return { score: 0, checks: [], wordCount: 0 };

    const kw = (blog.seoKeyword || '').trim().toLowerCase();
    const title = (blog.title || '').trim();
    const content = (blog.content || '').trim();
    const wordCount = content ? content.split(/\s+/).filter(Boolean).length : 0;

    // 1. Từ khóa chính trong tiêu đề (20đ)
    if (kw && title.toLowerCase().includes(kw)) {
      score += 20;
      checks.push({ label: 'Từ khóa chính có trong tiêu đề bài viết', pass: true, points: 20 });
    } else {
      checks.push({ label: 'Chưa có từ khóa chính trong tiêu đề', pass: false, points: 0 });
    }

    // 2. Độ dài tiêu đề chuẩn SEO (40 - 85 ký tự) (15đ)
    if (title.length >= 40 && title.length <= 85) {
      score += 15;
      checks.push({ label: `Độ dài tiêu đề tối ưu (${title.length} ký tự, chuẩn 40-85 ký tự)`, pass: true, points: 15 });
    } else {
      checks.push({ label: `Độ dài tiêu đề hiện tại: ${title.length} ký tự (nên từ 40 đến 85 ký tự)`, pass: false, points: 0 });
    }

    // 3. Từ khóa chính xuất hiện trong đoạn mở đầu 100 từ (15đ)
    const first100Words = content.split(/\s+/).slice(0, 100).join(' ').toLowerCase();
    if (kw && first100Words.includes(kw)) {
      score += 15;
      checks.push({ label: 'Từ khóa chính xuất hiện trong đoạn mở đầu (100 từ đầu tiên)', pass: true, points: 15 });
    } else {
      checks.push({ label: 'Đoạn mở đầu chưa nhắc đến từ khóa chính', pass: false, points: 0 });
    }

    // 4. Có đề mục phân cấp H2 hoặc H3 và có từ khóa trong đề mục (20đ)
    const hasHeadings = /#{2,3}\s+|<h2>|<h3>/i.test(content);
    if (hasHeadings) {
      score += 20;
      checks.push({ label: 'Bài viết có chứa các đề mục phân tầng (H2, H3)', pass: true, points: 20 });
    } else {
      checks.push({ label: 'Chưa có thẻ đề mục H2/H3 phân chia các phần', pass: false, points: 0 });
    }

    // 5. Độ sâu nội dung (10đ cho >=300 từ, 15đ cho >=800 từ)
    if (wordCount >= 800) {
      score += 15;
      checks.push({ label: `Nội dung chuyên sâu xuất sắc (${wordCount} từ, trên 800 từ)`, pass: true, points: 15 });
    } else if (wordCount >= 300) {
      score += 10;
      checks.push({ label: `Độ dài nội dung cơ bản (${wordCount} từ, nên > 800 từ)`, pass: true, points: 10 });
    } else {
      checks.push({ label: `Nội dung quá ngắn (${wordCount} từ, tối thiểu 300 từ)`, pass: false, points: 0 });
    }

    // 6. Có ảnh bìa đại diện, Excerpt và Hashtags (15đ)
    const hasThumb = blog.thumbnail && blog.thumbnail.trim().length > 0;
    const hasExcerpt = (blog.excerpt || '').trim().length >= 20;
    const hasTags = (blog.tags || '').includes('#');
    if (hasThumb && hasExcerpt && hasTags) {
      score += 15;
      checks.push({ label: 'Đã có ảnh bìa Thumbnail, Tóm tắt Excerpt và Hashtags (#)', pass: true, points: 15 });
    } else {
      checks.push({ label: 'Cần hoàn thiện ảnh bìa, tóm tắt Excerpt và Hashtags (#)', pass: false, points: 0 });
    }

    return { score, checks, wordCount };
  };

  // HELPER: Viết nội dung bằng AI chuẩn SEO VidIQ, sâu sắc và cập nhật 2026
  const handleGenerateBlogWithAi = () => {
    if (!editingBlog) return;
    setIsGeneratingBlogAi(true);

    const title = editingBlog.title?.trim() || 'Bí Quyết Làm Video AI Thu Hút Khách Hàng Chuẩn SEO 2026';
    let kw = editingBlog.seoKeyword?.trim();
    if (!kw) {
      const words = title.split(/\s+/).slice(0, 4).join(' ');
      kw = words || 'Video AI';
      setEditingBlog((prev: any) => ({ ...prev, seoKeyword: kw }));
    }

    const category = editingBlog.category || 'Bản tin AI';

    const generated = `# ${title}

## 1. Xu hướng và bối cảnh mới nhất năm 2026 về ${kw}
Trong kỷ nguyên số bùng nổ, **${kw}** không chỉ còn là một lựa chọn bổ sung mà đã trở thành năng lực cốt lõi quyết định lợi thế cạnh tranh của các nhà sáng tạo nội dung, doanh nghiệp và cá nhân kinh doanh online. Việc ứng dụng **${kw}** đúng chuẩn giúp giảm thiểu đến 80% chi phí sản xuất, đồng thời tăng vọt tỷ lệ giữ chân người xem (Watch Time) và tỷ lệ chuyển đổi đơn hàng.

Theo các số liệu thống kê mới nhất từ thị trường nội dung số năm 2026, các bài viết và video tối ưu chuẩn theo **${kw}** có khả năng phân phối tự nhiên cao gấp 3.8 lần so với nội dung thông thường nhờ thuật toán đề xuất thông minh.

## 2. Vì sao ${kw} là chìa khóa bứt phá traffic và chuyển đổi?
- **Tiết kiệm 80% thời gian & chi phí:** Không cần đầu tư thiết bị phòng thu đắt đỏ hay đội ngũ nhân sự cồng kềnh, bạn hoàn toàn có thể tự động hóa khâu nghiên cứu dữ liệu, lên ý tưởng và hoàn thiện bài bản.
- **Tối ưu hóa điểm xếp hạng (SEO Score):** Nhắm trúng nhu cầu tìm kiếm thực tế của người dùng với từ khóa **${kw}**, xây dựng niềm tin vững chắc và gia tăng uy tín thương hiệu.
- **Nhân bản quy mô không giới hạn:** Dễ dàng triển khai nội dung đa kênh từ Blog website, YouTube, TikTok đến Fanpage mà không lo cạn kiệt ý tưởng.

## 3. Quy trình 4 bước thực chiến làm chủ ${kw} chuẩn chuyên sâu

### 3.1. Bước 1: Khảo sát Search Intent & Lập dàn ý phân tầng
Trước khi viết, hãy xác định rõ câu hỏi độc giả đang tìm kiếm xoay quanh **${kw}**. Sử dụng cấu trúc phân tầng các thẻ H1, H2, H3 để người đọc dễ dàng nắm bắt thông điệp chỉ trong 30 giây đầu tiên.

### 3.2. Bước 2: Tối ưu câu Hook mở đầu & Bổ sung dữ kiện có nguồn
Đoạn mở đầu phải trực tiếp đề cập đến **${kw}** và chỉ ra giải pháp cho nỗi đau (pain point) lớn nhất của người đọc. Đưa vào các ví dụ minh họa trực quan, con số kiểm chứng để tăng tính thuyết phục.

### 3.3. Bước 3: Đóng gói giải pháp thực tế có thể ứng dụng ngay
Tránh viết lý thuyết chung chung. Hãy chia sẻ từng bước bấm nút, prompt mẫu hoặc kinh nghiệm xử lý tình huống thực tế để người xem có thể áp dụng ra kết quả tức thì.

### 3.4. Bước 4: Kiểm tra thang điểm SEO VidIQ & Tối ưu thẻ meta
Trước khi xuất bản, rà soát lại mật độ từ khóa **${kw}**, bổ sung ảnh bìa Thumbnail sắc nét, tóm tắt Excerpt hấp dẫn và gắn thẻ Hashtags phù hợp.

## 4. Những sai lầm phổ biến khi triển khai ${kw} cần tránh tuyệt đối
1. **Nhồi nhét từ khóa thiếu tự nhiên:** Việc lặp lại từ khóa dày đặc gây khó chịu cho người đọc và bị công cụ tìm kiếm phạt giảm xếp hạng.
2. **Nội dung sơ sài, thiếu chiều sâu:** Bài viết dưới 500 từ không đủ cung cấp giá trị toàn diện và giải quyết triệt để vấn đề của người xem.
3. **Quên lời kêu gọi hành động (Call To Action - CTA):** Không hướng dẫn người đọc bước tiếp theo (đăng ký khóa học, tải tài liệu, tham gia cộng đồng).

## 5. Lời kết và hành động ngay hôm nay
Làm chủ **${kw}** là hành trình liên tục cập nhật và thực hành. Hãy bắt đầu áp dụng ngay hôm nay để đón đầu làn sóng phát triển mạnh mẽ của công nghệ và tự động hóa!`;

    const excerpt = `Hướng dẫn chi tiết toàn diện về ${kw} cập nhật mới nhất 2026. Khám phá quy trình 4 bước thực chiến giúp x3 hiệu quả và bứt phá thứ hạng tìm kiếm.`;
    const tagKeyword = kw.replace(/[^a-zA-Z0-9àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/g, '');
    const tags = `#${tagKeyword}, #${category.replace(/\s+/g, '')}, #AIAutomation, #HocLamOnline2026`;

    setTimeout(() => {
      setEditingBlog((prev: any) => ({
        ...prev,
        content: generated,
        excerpt: prev.excerpt || excerpt,
        tags: prev.tags || tags,
        seoKeyword: kw,
      }));
      setIsGeneratingBlogAi(false);
      showToast('⚡ AI đã viết bài chuẩn SEO VidIQ xuất sắc!');
    }, 300);
  };

  // HELPER: Chèn Heading vào bài viết
  const handleInsertHeading = (prefix: string, defaultText: string) => {
    if (!editingBlog) return;
    const current = editingBlog.content || '';
    setEditingBlog({
      ...editingBlog,
      content: current ? `${current}\n\n${prefix} ${defaultText}\n` : `${prefix} ${defaultText}\n`,
    });
    showToast(`Đã chèn ${prefix.trim()} vào bài viết!`);
  };

  // 6. ORDERS STATE (KHỚP THEO ẢNH THAM CHIẾU)
  const [orders, setOrders] = useState<any[]>([
    {
      code: 'HVCH-251142F',
      name: 'Huệ Nguyễn A',
      phone: '0975949538',
      email: 'huongquyenmarketing@gmail.com',
      product: 'Luyện giọng cùng Thanh Nga',
      amount: 499000,
      paymentMethod: 'VietQR',
      status: 'pending', // 'paid' | 'pending' | 'unpaid'
      driveGranted: false,
      date: '15/11/2026 14:20',
      note: 'Học viên chuyển khoản lúc chiều',
    },
    {
      code: 'HVCH-19419A',
      name: 'MINH HOA',
      phone: '0988123456',
      email: 'minhhoa.ai@gmail.com',
      product: 'Luyện giọng cùng Thanh Nga',
      amount: 39000,
      paymentMethod: 'VietQR',
      status: 'pending',
      driveGranted: false,
      date: '15/11/2026 12:10',
      note: '',
    },
    {
      code: 'HVCH-63479T',
      name: 'MINH HOA',
      phone: '0988123456',
      email: 'minhhoa.ai@gmail.com',
      product: 'Luyện giọng cùng Thanh Nga',
      amount: 39000,
      paymentMethod: 'VietQR',
      status: 'pending',
      driveGranted: false,
      date: '15/11/2026 11:05',
      note: '',
    },
    {
      code: 'HVCH-95042Z',
      name: 'MINH HOA',
      phone: '0988123456',
      email: 'maithucl831@gmail.com',
      product: 'Luyện giọng cùng huệ nguyễn',
      amount: 99000,
      paymentMethod: 'VietQR',
      status: 'paid',
      driveGranted: true,
      date: '15/11/2026 09:30',
      note: 'Đã xác nhận tiền vào VietinBank',
    },
    {
      code: 'HVCH-14267X',
      name: 'MINH HOA',
      phone: '0988123456',
      email: 'maithucl831@gmail.com',
      product: 'Luyện giọng cùng huệ nguyễn',
      amount: 99000,
      paymentMethod: 'VietQR',
      status: 'pending',
      driveGranted: false,
      date: '15/11/2026 08:15',
      note: '',
    },
    {
      code: 'HVCH-64547T',
      name: 'MINH HOA',
      phone: '0988123456',
      email: 'minhhoa.ai@gmail.com',
      product: 'Luyện giọng cùng huệ nguyễn / Luyện giọng cùng Thanh Nga',
      amount: 538000,
      paymentMethod: 'VietQR',
      status: 'pending',
      driveGranted: false,
      date: '14/11/2026 21:40',
      note: 'Combo 2 khóa học',
    },
    {
      code: 'HVCH-77112T',
      name: 'MINH HOA',
      phone: '0988123456',
      email: 'minhhoa.ai@gmail.com',
      product: 'Luyện giọng cùng Thanh Nga',
      amount: 199000,
      paymentMethod: 'VietQR',
      status: 'pending',
      driveGranted: false,
      date: '14/11/2026 18:22',
      note: '',
    },
  ]);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<any | null>(null);
  const [orderFilterTab, setOrderFilterTab] = useState<'all' | 'paid' | 'pending' | 'unpaid'>('all');
  const [orderSearchQuery, setOrderSearchQuery] = useState('');

  // 7. MÃ ƯU ĐÃI & THÔNG TIN THANH TOÁN STATE
  const [couponsSubTab, setCouponsSubTab] = useState<'coupons' | 'payment'>('coupons');
  const [couponsList, setCouponsList] = useState<any[]>([
    {
      id: 'cp-1',
      code: 'GVCN20',
      name: 'Mã khai giảng tháng 9',
      discountType: 'percentage', // 'percentage' | 'fixed' | 'free'
      discountValue: 10,
      scopeType: 'all', // 'all' | 'specific_courses'
      startDate: '',
      endDate: '',
      maxUses: 100,
      maxUsesPerUser: 1,
      isActive: true,
      usedCount: 14,
    },
    {
      id: 'cp-2',
      code: 'KHAITRUONG',
      name: 'Khuyến mãi mừng ra mắt',
      discountType: 'percentage',
      discountValue: 50,
      scopeType: 'all',
      startDate: '',
      endDate: '',
      maxUses: 200,
      maxUsesPerUser: 1,
      isActive: true,
      usedCount: 45,
    },
    {
      id: 'cp-3',
      code: 'GIAM100K',
      name: 'Giảm 100.000đ trực tiếp',
      discountType: 'fixed',
      discountValue: 100000,
      scopeType: 'all',
      startDate: '',
      endDate: '',
      maxUses: 50,
      maxUsesPerUser: 1,
      isActive: true,
      usedCount: 12,
    },
  ]);
  const [couponModalOpen, setCouponModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<any | null>(null);
  const qrImageInputRef = useRef<HTMLInputElement>(null);
  const [uploadingQrImage, setUploadingQrImage] = useState(false);

  const handleQrImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingQrImage(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'payment');
      const res = await fetch('/api/admin/upload-image', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setSettingsData((prev) => ({
          ...prev,
          bank: { ...prev.bank, qrImageUrl: data.url },
        }));
        showToast('Đã tải ảnh mã QR thanh toán lên thành công!');
      } else {
        const reader = new FileReader();
        reader.onload = (ev) => {
          if (ev.target?.result) {
            setSettingsData((prev) => ({
              ...prev,
              bank: { ...prev.bank, qrImageUrl: ev.target?.result as string },
            }));
            showToast('Đã lưu ảnh mã QR vào cấu hình!');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setSettingsData((prev) => ({
            ...prev,
            bank: { ...prev.bank, qrImageUrl: ev.target?.result as string },
          }));
          showToast('Đã lưu ảnh mã QR vào cấu hình!');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploadingQrImage(false);
      if (qrImageInputRef.current) qrImageInputRef.current.value = '';
    }
  };

  // 8. SITE SETTINGS STATE (Full Site Configuration & Dynamic Content)
  const [settingsData, setSettingsData] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  // Load from localStorage and server API on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('hoclamonline_admin_data_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.courses) setCourses(parsed.courses);
        if (parsed.skills && Array.isArray(parsed.skills) && parsed.skills.length >= 12) {
          setSkills(parsed.skills);
        } else {
          setSkills(DEFAULT_SKILLS_DATA);
        }
        if (parsed.tools && Array.isArray(parsed.tools) && parsed.tools.length >= 18) {
          setTools(parsed.tools);
        } else {
          setTools(DEFAULT_TOOLS_CATALOG);
        }
        if (parsed.ebooks) setEbooks(parsed.ebooks);
        if (parsed.blogPosts) setBlogPosts(parsed.blogPosts);
        if (parsed.orders) setOrders(parsed.orders);
        if (parsed.couponsList) setCouponsList(parsed.couponsList);
        if (parsed.taxonomies) setTaxonomies(parsed.taxonomies);
        if (parsed.settingsData) {
          setSettingsData((prev) => ({
            ...DEFAULT_SITE_SETTINGS,
            ...parsed.settingsData,
            general: { ...DEFAULT_SITE_SETTINGS.general, ...(parsed.settingsData.general || {}) },
            policies: { ...DEFAULT_SITE_SETTINGS.policies, ...(parsed.settingsData.policies || {}) },
            pricingBundles: parsed.settingsData.pricingBundles || DEFAULT_SITE_SETTINGS.pricingBundles,
            heroSlides: parsed.settingsData.heroSlides || DEFAULT_SITE_SETTINGS.heroSlides,
            faqs: parsed.settingsData.faqs || DEFAULT_SITE_SETTINGS.faqs,
            founder: { ...DEFAULT_SITE_SETTINGS.founder, ...(parsed.settingsData.founder || {}) },
            painPoints: parsed.settingsData.painPoints || DEFAULT_SITE_SETTINGS.painPoints,
            audiences: parsed.settingsData.audiences || DEFAULT_SITE_SETTINGS.audiences,
            promoPopup: { ...DEFAULT_SITE_SETTINGS.promoPopup, ...(parsed.settingsData.promoPopup || {}) },
            community: { ...DEFAULT_SITE_SETTINGS.community, ...(parsed.settingsData.community || {}) },
            bank: { ...DEFAULT_SITE_SETTINGS.bank, ...(parsed.settingsData.bank || {}) },
            taxonomies: { ...DEFAULT_SITE_SETTINGS.taxonomies, ...(parsed.settingsData.taxonomies || {}) },
          }));
        }
      }
    } catch (e) {
      console.warn('Error reading admin localStorage:', e);
    }

    // Sync courses from Supabase DB via /api/admin/courses
    fetch('/api/admin/courses')
      .then((res) => res.json())
      .then((data) => {
        if (data?.courses && Array.isArray(data.courses) && data.courses.length > 0) {
          setCourses(data.courses);
        }
      })
      .catch((err) => console.warn('Could not fetch courses from /api/admin/courses:', err));

    // Sync skills from Supabase DB via /api/admin/skills
    fetch('/api/admin/skills')
      .then((res) => res.json())
      .then((data) => {
        if (data?.skills && Array.isArray(data.skills) && data.skills.length > 0) {
          setSkills(data.skills);
        }
      })
      .catch((err) => console.warn('Could not fetch skills from /api/admin/skills:', err));

    // Sync tools from Supabase DB via /api/admin/ai-tools
    fetch('/api/admin/ai-tools')
      .then((res) => res.json())
      .then((data) => {
        if (data?.tools && Array.isArray(data.tools) && data.tools.length > 0) {
          setTools(data.tools);
        }
      })
      .catch((err) => console.warn('Could not fetch tools from /api/admin/ai-tools:', err));

    // Sync ebooks from Supabase DB via /api/admin/ebooks
    fetch('/api/admin/ebooks')
      .then((res) => res.json())
      .then((data) => {
        if (data?.ebooks && Array.isArray(data.ebooks) && data.ebooks.length > 0) {
          setEbooks(data.ebooks);
        }
      })
      .catch((err) => console.warn('Could not fetch ebooks from /api/admin/ebooks:', err));

    // Sync blog posts from Supabase DB via /api/admin/posts
    fetch('/api/admin/posts')
      .then((res) => res.json())
      .then((data) => {
        if (data?.posts && Array.isArray(data.posts) && data.posts.length > 0) {
          setBlogPosts(data.posts);
        }
      })
      .catch((err) => console.warn('Could not fetch posts from /api/admin/posts:', err));

    // Sync from server API
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data?.settings) {
          setSettingsData((prev) => ({
            ...prev,
            ...data.settings,
            general: { ...prev.general, ...(data.settings.general || {}) },
            policies: { ...prev.policies, ...(data.settings.policies || {}) },
            founder: { ...prev.founder, ...(data.settings.founder || {}) },
            promoPopup: { ...prev.promoPopup, ...(data.settings.promoPopup || {}) },
            community: { ...prev.community, ...(data.settings.community || {}) },
            bank: { ...prev.bank, ...(data.settings.bank || {}) },
            heroSlides: data.settings.heroSlides || prev.heroSlides,
            pricingBundles: data.settings.pricingBundles || prev.pricingBundles,
            faqs: data.settings.faqs || prev.faqs,
            painPoints: data.settings.painPoints || prev.painPoints,
            audiences: data.settings.audiences || prev.audiences,
          }));
        }
      })
      .catch(() => {});

    const handleOrdersUpdated = (e: any) => {
      if (e?.detail && Array.isArray(e.detail)) {
        setOrders(e.detail);
      }
    };
    window.addEventListener('hoclamonline_orders_updated', handleOrdersUpdated);
    return () => window.removeEventListener('hoclamonline_orders_updated', handleOrdersUpdated);
  }, []);

  // Save all to localStorage, backend API, and broadcast updates
  const handleSaveAll = async () => {
    try {
      const data = {
        courses,
        skills,
        tools,
        ebooks,
        blogPosts,
        orders,
        couponsList,
        taxonomies,
        settingsData,
      };
      localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(data));

      // Persist to server API
      try {
        await fetch('/api/admin/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(settingsData),
        });
      } catch (apiErr) {
        console.warn('Could not save to /api/admin/settings:', apiErr);
      }

      // Broadcast event for immediate real-time update on front-end
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('hoclamonline_settings_updated', { detail: settingsData }));
        window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: data }));
      }

      showToast('Đã lưu toàn bộ dữ liệu quản trị thành công vào hệ thống!');
    } catch (e) {
      alert('Có lỗi khi lưu dữ liệu!');
    }
  };

  const handleResetDefaults = () => {
    if (confirm('Khôi phục toàn bộ dữ liệu mẫu ban đầu của website?')) {
      localStorage.removeItem('hoclamonline_admin_data_v1');
      window.location.reload();
    }
  };

  // Image helper: pick a preset image
  const handleCopyPresetUrl = (url: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      showToast(`Đã sao chép link ảnh: ${url}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans antialiased flex flex-col">
      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-500 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 font-bold text-sm animate-in fade-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP CMS BAR */}
      <header className="sticky top-0 z-40 bg-[#1E293B]/95 backdrop-blur-md border-b border-slate-700/80 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#FF914D] to-[#C45050] flex items-center justify-center font-black text-white text-base shadow-md">
            HL
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-sm sm:text-base text-white tracking-wide">
                HOCLAMONLINE ADMIN
              </span>
              <span className="text-[10px] font-black uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-full">
                CMS v2.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Hệ thống quản trị nội dung, hình ảnh &amp; nhập liệu toàn diện
            </p>
          </div>
        </div>

        {/* BỘ CHUYỂN ĐỔI CHẾ ĐỘ XEM VAI TRÒ (CHỈ HIỂN THỊ KHI Ở TRANG TIN TỨC & BLOG) */}
        {activeTab === 'blog' && (
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-700 shadow-inner">
            <span className="text-[11px] font-bold text-slate-400 px-2 hidden lg:inline flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span>Chế độ vai trò:</span>
            </span>
            <button
              type="button"
              onClick={() => handleSwitchCmsRole('admin')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentCmsRole === 'admin'
                  ? 'bg-rose-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Quản trị hệ thống: Toàn quyền tất cả tính năng trên CMS"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Quản trị hệ thống</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchCmsRole('approver')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentCmsRole === 'approver'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Phê duyệt nội dung: Chỉ thấy phân hệ đăng bài, duyệt & publish"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Phê duyệt nội dung</span>
            </button>

            <button
              type="button"
              onClick={() => handleSwitchCmsRole('writer')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                currentCmsRole === 'writer'
                  ? 'bg-emerald-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
              title="Viết nội dung: Chỉ thấy chức năng soạn bài, không thấy chức năng khác"
            >
              <Edit className="w-3.5 h-3.5" />
              <span>Viết nội dung</span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onBackToSite || (() => (window.location.href = '/'))}
            className="px-3.5 py-2 rounded-xl bg-slate-700/70 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-600"
            title="Quay lại trang chủ người xem"
          >
            <ArrowLeft className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Xem Website</span>
          </button>

          <button
            onClick={handleSaveAll}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white text-xs font-black flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Lưu Thay Đổi</span>
          </button>

          <button
            onClick={handleResetDefaults}
            className="p-2 rounded-xl bg-slate-700/50 hover:bg-slate-700 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
            title="Khôi phục mặc định"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* BODY LAYOUT: LEFT SIDEBAR + MAIN CONTENT */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* SIDEBAR NAVIGATION */}
        <aside className="w-full lg:w-64 bg-[#1E293B]/60 border-r border-slate-700/80 p-3 sm:p-4 shrink-0 space-y-6">
          {/* NẾU VAI TRÒ LÀ 'writer' HOẶC 'approver': CHỈ HIỂN THỊ CHỨC NĂNG ĐĂNG BÀI */}
          {currentCmsRole !== 'admin' ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-slate-700 text-xs space-y-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                      currentCmsRole === 'writer'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                    }`}
                  >
                    {currentCmsRole === 'writer' ? 'Viết nội dung' : 'Phê duyệt nội dung'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  {currentCmsRole === 'writer'
                    ? 'Tài khoản này chỉ vào thấy được các chức năng đăng bài, không thấy các chức năng khác trên trang quản trị.'
                    : 'Tài khoản này chỉ vào thấy được các chức năng đăng bài, phê duyệt bài viết và publish lên website, không thấy các chức năng khác trên trang quản trị.'}
                </p>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
                  CHỨC NĂNG ĐƯỢC PHÂN QUYỀN
                </span>
                <div className="mt-2 space-y-1">
                  <button
                    onClick={() => setActiveTab('blog')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'blog'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Newspaper className="w-4 h-4 text-emerald-400" />
                      <span>Tin Tức &amp; Blog AI</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {blogPosts.length}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Functional Groups CHO QUẢN TRỊ HỆ THỐNG */}
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
                  TỔNG QUAN
                </span>
                <div className="mt-2 space-y-1">
                  <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'dashboard'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <LayoutDashboard className="w-4 h-4" />
                      <span>Bảng Điều Khiển</span>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
                  QUẢN LÝ NỘI DUNG &amp; ẢNH
                </span>
                <div className="mt-2 space-y-1">
                  <button
                    onClick={() => {
                      setActiveTab('courses');
                      setCourseViewMode('list');
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'courses'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <GraduationCap className="w-4 h-4" />
                      <span>Quản Lý Khóa Học</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {courses.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('skills')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'skills'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>Kho SKILL Thực Chiến</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {skills.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('tools')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'tools'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Wrench className="w-4 h-4 text-blue-400" />
                      <span>Công Cụ AI (4 Nhóm)</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {tools.length}
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab('web-templates')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'web-templates'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Globe className="w-4 h-4 text-sky-400" />
                      <span>Mẫu Thiết Kế Web</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] font-bold">
                      Web4s
                    </span>
                  </button>
                  <button
                    onClick={() => setActiveTab('combos')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'combos'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Gift className="w-4 h-4 text-[#FF914D]" />
                      <span>Combo Ưu Đãi</span>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] font-bold">
                      Hot
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('ebooks')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'ebooks'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-emerald-400" />
                      <span>Kho Ebook &amp; Tài Liệu</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {ebooks.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('blog')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'blog'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Newspaper className="w-4 h-4 text-emerald-400" />
                      <span>Tin Tức &amp; Blog AI</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {blogPosts.length}
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 px-3">
                  KINH DOANH &amp; HỆ THỐNG
                </span>
                <div className="mt-2 space-y-1">
                  <button
                    onClick={() => setActiveTab('orders')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'orders'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShoppingBag className="w-4 h-4 text-rose-400" />
                      <span>Đơn Hàng &amp; Thanh Toán</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-rose-500/20 text-rose-300 text-[10px] font-mono">
                      {orders.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('students')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'students'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <GraduationCap className="w-4 h-4 text-emerald-400" />
                      <span>Quản Lý Học Viên</span>
                    </div>
                  </button>

                  <button
                    onClick={() => setActiveTab('lead-form')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'lead-form'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      <span>Thiết Kế Form Đăng Ký</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 text-[10px] font-mono">
                      Lead
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('coupons')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'coupons'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Tag className="w-4 h-4 text-amber-400" />
                      <span>Mã Ưu Đãi (2 Tab)</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {couponsList.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('settings')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'settings'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Sliders className="w-4 h-4 text-purple-400" />
                      <span>Cấu Hình &amp; Danh Mục</span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setActiveTab('roles');
                      fetchRolesData();
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'roles'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-4 h-4 text-rose-400" />
                      <span>Vai Trò &amp; Phân Quyền</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-rose-500/20 text-rose-300 text-[10px] font-mono">
                      4 Vai trò
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab('media')}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'media'
                        ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <ImageIcon className="w-4 h-4 text-amber-400" />
                      <span>Kho Hình Ảnh &amp; Media</span>
                    </div>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] font-mono">
                      {PRESET_IMAGES.length}
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}
        </aside>

        {/* MAIN DISPLAY AREA */}
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full transition-all ${activeTab === 'courses' && courseViewMode === 'editor' ? 'max-w-none' : 'max-w-7xl'}`}>
          {/* ========================================================================= */}
          {/* 1. DASHBOARD OVERVIEW                                                     */}
          {/* ========================================================================= */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white">
                  Tổng Quan Hệ Thống HoclamOnline.com
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Trung tâm điều khiển và cập nhật dữ liệu khóa học, SKILL thực chiến, công cụ AI và tin tức tự động.
                </p>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                    <span>Khóa Học Đang Bán</span>
                    <GraduationCap className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="text-2xl font-black text-white">{courses.length}</div>
                  <span className="text-[11px] text-emerald-400 font-semibold">
                    100% video thực chiến &amp; link Drive
                  </span>
                </div>

                <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                    <span>Kho SKILL Thực Chiến</span>
                    <Zap className="w-4 h-4 text-[#FF914D]" />
                  </div>
                  <div className="text-2xl font-black text-white">{skills.length} Bộ</div>
                  <span className="text-[11px] text-amber-400 font-semibold">
                    Phân bổ qua 3 sảnh thực chiến
                  </span>
                </div>

                <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                    <span>Công Cụ AI Tự Động</span>
                    <Wrench className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="text-2xl font-black text-white">{tools.length} Tools</div>
                  <span className="text-[11px] text-blue-400 font-semibold">
                    Chia theo 4 nhóm chức năng
                  </span>
                </div>

                <div className="bg-[#1E293B] p-5 rounded-2xl border border-slate-700/80 space-y-2">
                  <div className="flex items-center justify-between text-slate-400 text-xs font-bold">
                    <span>Đơn Hàng Gần Đây</span>
                    <ShoppingBag className="w-4 h-4 text-rose-400" />
                  </div>
                  <div className="text-2xl font-black text-white">{orders.length} Đơn</div>
                  <span className="text-[11px] text-emerald-400 font-semibold">
                    Duyệt tự động qua VietQR 24/7
                  </span>
                </div>
              </div>

              {/* Quick Actions Grid */}
              <div className="bg-[#1E293B] rounded-3xl p-6 border border-slate-700/80 space-y-4">
                <h3 className="font-extrabold text-white text-base">Hành Động Nhập Liệu Nhanh</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  <button
                    onClick={() => {
                      setActiveTab('courses');
                      setEditingCourseId(null);
                      setCourseViewMode('editor');
                    }}
                    className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all cursor-pointer group"
                  >
                    <Plus className="w-5 h-5 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-xs text-white">Thêm Khóa Học Mới</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Tiêu đề, giá, ảnh &amp; giáo trình</div>
                  </button>

                  <button
                    onClick={() => {
                      setEditingSkill({
                        id: `skill-${Date.now()}`,
                        num: (skills.length + 1).toString().padStart(2, '0'),
                        title: '',
                        hall: 'Video & Kịch bản',
                        price: 135000,
                        originalPrice: 299000,
                        thumbnail: '/images/skill-char-main.jpg',
                        posterHeadline: '',
                        summary: '',
                        promptContent: '# SKILL.md mới...',
                      });
                      setSkillModalOpen(true);
                    }}
                    className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all cursor-pointer group"
                  >
                    <Zap className="w-5 h-5 text-[#FF914D] mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-xs text-white">Thêm SKILL Mới</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Prompt, sảnh &amp; nhân sự số</div>
                  </button>

                  <button
                    onClick={() => {
                      setEditingTool({
                        id: `tool-${Date.now()}`,
                        title: '',
                        group: taxonomies.toolGroups[0] || 'Công cụ tạo video bán hàng',
                        price: 190000,
                        discountText: 'Giảm 30%',
                        toolUrl: 'https://',
                        beforeImage: '/images/sample-product-before.png',
                        afterImage: '/images/sample-product-after.png',
                        thumbnail: '/images/slide-ai-video-creator.jpg',
                        shortDesc: '',
                      });
                      setToolModalOpen(true);
                    }}
                    className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all cursor-pointer group"
                  >
                    <Wrench className="w-5 h-5 text-blue-400 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-xs text-white">Thêm Công Cụ AI</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Nhóm chức năng &amp; ưu đãi</div>
                  </button>

                  <button
                    onClick={() => {
                      setEditingEbook({
                        id: `ebook-${Date.now()}`,
                        num: (ebooks.length + 1).toString().padStart(2, '0'),
                        title: '',
                        category: taxonomies.ebookCategories[0] || 'Ebook Kịch Bản AI',
                        price: 149000,
                        originalPrice: 299000,
                        author: 'Huệ Nguyễn',
                        pages: 100,
                        thumbnail: '/images/course-seo-youtube.jpg',
                        pdfUrl: 'https://drive.google.com/',
                        description: '',
                      });
                      setEbookModalOpen(true);
                    }}
                    className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all cursor-pointer group"
                  >
                    <BookOpen className="w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-xs text-white">Thêm Ebook Mới</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Sách số, tài liệu &amp; link PDF</div>
                  </button>

                  <button
                    onClick={() => {
                      setEditingBlog({
                        id: `post-${Date.now()}`,
                        title: '',
                        category: taxonomies.blogCategories[0] || 'Bản tin AI',
                        thumbnail: '/images/blog-video-automation.jpg',
                        excerpt: '',
                        tags: '#AffiliateMarketing, #lamvideoai, #editvideotudong',
                        author: 'Huệ Nguyễn',
                        date: '15/11/2026',
                        seoKeyword: '',
                        content: '',
                      });
                      setBlogModalOpen(true);
                    }}
                    className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all cursor-pointer group"
                  >
                    <Newspaper className="w-5 h-5 text-emerald-400 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-xs text-white">Viết Bài Blog Mới</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Chuẩn SEO VidIQ &amp; H1, H2, H3</div>
                  </button>

                  <button
                    onClick={() => {
                      setEditingOrder({
                        code: `HVCH-${Math.floor(100000 + Math.random() * 900000)}`,
                        name: '',
                        phone: '',
                        email: '',
                        product: courses[0]?.title || 'Khóa học AI',
                        amount: courses[0]?.price || 499000,
                        paymentMethod: 'VietQR',
                        status: 'pending',
                        driveGranted: false,
                        date: 'Vừa tạo xong',
                        note: '',
                      });
                      setOrderModalOpen(true);
                    }}
                    className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all cursor-pointer group"
                  >
                    <ShoppingBag className="w-5 h-5 text-rose-400 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-xs text-white">Tạo Đơn Hàng Mới</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Tạo thủ công &amp; cấp quyền</div>
                  </button>

                  <button
                    onClick={() => {
                      setEditingCoupon({
                        id: `cp-${Date.now()}`,
                        code: '',
                        name: '',
                        discountType: 'percentage',
                        discountValue: 10,
                        scopeType: 'all',
                        startDate: '',
                        endDate: '',
                        maxUses: 100,
                        maxUsesPerUser: 1,
                        isActive: true,
                        usedCount: 0,
                      });
                      setCouponModalOpen(true);
                    }}
                    className="p-4 rounded-2xl bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all cursor-pointer group"
                  >
                    <Tag className="w-5 h-5 text-amber-400 mb-2 group-hover:scale-110 transition-transform" />
                    <div className="font-bold text-xs text-white">Tạo Mã Ưu Đãi Mới</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">% hoặc số tiền &amp; hạn dùng</div>
                  </button>
                </div>
              </div>

              {/* Recent Orders Overview */}
              <div className="bg-[#1E293B] rounded-3xl p-6 border border-slate-700/80 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-white text-base">Đơn Hàng Mới Đặt</h3>
                    <p className="text-xs text-slate-400">Danh sách học viên vừa quét mã VietQR</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-bold text-amber-400 hover:underline"
                  >
                    Xem tất cả →
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[550px]">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400 uppercase font-black tracking-wider text-[10px]">
                        <th className="py-2.5 px-3">Mã Đơn</th>
                        <th className="py-2.5 px-3">Học Viên</th>
                        <th className="py-2.5 px-3">Khóa Học</th>
                        <th className="py-2.5 px-3">Số Tiền</th>
                        <th className="py-2.5 px-3">Trạng Thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-medium">
                      {orders.map((ord) => (
                        <tr key={ord.code} className="hover:bg-slate-800/40">
                          <td className="py-3 px-3 font-mono font-bold text-amber-400">#{ord.code}</td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-white">{ord.name}</div>
                            <div className="text-[10px] text-slate-400">{ord.email}</div>
                          </td>
                          <td className="py-3 px-3 text-slate-300 max-w-xs truncate">{ord.product}</td>
                          <td className="py-3 px-3 font-mono font-bold text-emerald-400">
                            {ord.amount.toLocaleString('vi-VN')} đ
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                              {ord.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          

          {/* ========================================================================= */}
          {/* 2. QUẢN LÝ KHÓA HỌC (COURSES CMS)                                        */}
          {/* ========================================================================= */}
          {activeTab === 'courses' && (
            <div className="space-y-6">
              {courseViewMode === 'editor' ? (
                <CourseEditorForm
                  courseId={editingCourseId}
                  onBack={() => setCourseViewMode('list')}
                  onSaved={handleCourseSaved}
                  isInline={true}
                />
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="text-xl sm:text-2xl font-black text-white">Quản Lý Khóa Học</h1>
                      <p className="text-xs sm:text-sm text-slate-400 mt-1">
                        Chỉnh sửa giá bán, ảnh đại diện, lộ trình và tài liệu cho toàn bộ khóa học hiển thị trên website.
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setEditingCourseId(null);
                        setCourseViewMode('editor');
                      }}
                      className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Thêm Khóa Học Mới</span>
                    </button>
                  </div>

                  {/* Courses Grid/Table */}
                  <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {courses.map((c) => (
                        <div
                          key={c.id}
                          className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex gap-4 relative group"
                        >
                          <img
                            src={c.thumbnail}
                            alt={c.title}
                            className="w-24 h-24 rounded-xl object-cover shrink-0 border border-slate-700"
                          />
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md">
                                {c.category}
                              </span>
                              {c.badge && (
                                <span className="text-[10px] font-black uppercase bg-amber-400/20 text-amber-300 px-2 py-0.5 rounded-md">
                                  {c.badge}
                                </span>
                              )}
                            </div>
                            <h4 className="font-bold text-sm text-white truncate">{c.title}</h4>
                            <p className="text-[11px] text-slate-400 line-clamp-2">{c.shortDesc}</p>
                            <div className="flex items-baseline gap-2 pt-1">
                              <span className="text-sm font-black text-amber-400">
                                {c.price === 0 ? 'MIỄN PHÍ 0 đ' : `${c.price.toLocaleString('vi-VN')} đ`}
                              </span>
                              <span className="text-xs text-slate-500 line-through">
                                {c.originalPrice.toLocaleString('vi-VN')} đ
                              </span>
                            </div>
                          </div>

                          {/* Action buttons */}
                          <div className="flex flex-col gap-1.5 shrink-0 ml-2">
                            <button
                              onClick={() => {
                                setEditingCourseId(c.id);
                                setCourseViewMode('editor');
                              }}
                              className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
                              title="Sửa khóa học"
                            >
                              <Edit className="w-3.5 h-3.5 text-amber-400" />
                            </button>
                            <button
                              onClick={async () => {
                                if (confirm(`Bạn có chắc muốn xóa khóa học "${c.title}"? Thao tác này sẽ xóa hoàn toàn khóa học trên CSDL và website.`)) {
                                  try {
                                    const targetId = c.db_id || c.id || c.slug;
                                    const res = await fetch(`/api/admin/courses?id=${encodeURIComponent(targetId)}`, {
                                      method: 'DELETE',
                                    });
                                    const resData = await res.json();
                                    if (res.ok && resData.success) {
                                      const updated = courses.filter(
                                        (item) => item.id !== c.id && item.slug !== c.slug && item.db_id !== c.db_id
                                      );
                                      setCourses(updated);
                                      // Sync to localStorage & broadcast event
                                      try {
                                        const currentSaved = localStorage.getItem('hoclamonline_admin_data_v1');
                                        const parsed = currentSaved ? JSON.parse(currentSaved) : {};
                                        parsed.courses = updated;
                                        localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsed));
                                        if (typeof window !== 'undefined') {
                                          window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: parsed }));
                                        }
                                      } catch {}
                                      showToast(`Đã xóa thành công "${c.title}" khỏi hệ thống!`);
                                    } else {
                                      alert(resData.error || 'Lỗi khi xóa khóa học từ máy chủ.');
                                    }
                                  } catch (err: any) {
                                    alert(err?.message || 'Lỗi kết nối khi xóa khóa học.');
                                  }
                                }
                              }}
                              className="p-2 rounded-lg bg-slate-700 hover:bg-rose-900 text-slate-200 hover:text-rose-200 transition-colors cursor-pointer"
                              title="Xóa khóa học"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* 3. QUẢN LÝ KHO SKILL (SKILLS CMS)                                         */}
          {/* ========================================================================= */}
          {activeTab === 'skills' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">Kho 12 SKILL Thực Chiến</h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Quản lý tệp prompt Markdown, số hiệu, ảnh nhân sự AI đại diện và giá bán từng bộ SKILL.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingSkill({
                      id: `skill-${Date.now()}`,
                      num: (skills.length + 1).toString().padStart(2, '0'),
                      title: '',
                      hall: 'Video & Kịch bản',
                      price: 135000,
                      originalPrice: 299000,
                      thumbnail: '/images/skill-char-main.jpg',
                      posterHeadline: '',
                      summary: '',
                      promptContent: '# SKILL.md Mới...',
                    });
                    setSkillModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm Bộ SKILL Mới</span>
                </button>
              </div>

              <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {skills.map((s) => (
                    <div
                      key={s.id}
                      className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex flex-col justify-between space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <img
                          src={s.thumbnail}
                          alt={s.title}
                          className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-700"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[10px] font-black text-amber-400 bg-amber-400/20 px-1.5 py-0.5 rounded">
                              #{s.num}
                            </span>
                            <span className="text-[10px] font-black uppercase text-slate-400 truncate">
                              {s.hall}
                            </span>
                          </div>
                          <h4 className="font-bold text-xs text-white mt-1 line-clamp-1">{s.title}</h4>
                          <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{s.summary}</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-700/60 pt-2 text-xs">
                        <span className="font-mono font-bold text-amber-400">
                          {s.price.toLocaleString('vi-VN')} đ
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingSkill({ ...s });
                              setSkillModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
                            title="Sửa SKILL"
                          >
                            <Edit className="w-3.5 h-3.5 text-amber-400" />
                          </button>
                          <button
                            onClick={() => handleDeleteSkill(s)}
                            className="p-1.5 rounded-lg bg-slate-700 hover:bg-rose-900 text-slate-200 hover:text-rose-200 cursor-pointer"
                            title="Xóa SKILL"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          

          {/* ========================================================================= */}
          {/* 4. QUẢN LÝ CÔNG CỤ AI (TOOLS CMS - 4 NHÓM & ẢNH BEFORE/AFTER)              */}
          {/* ========================================================================= */}
          {activeTab === 'tools' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">Quản Lý Công Cụ AI</h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Cập nhật danh sách công cụ theo các nhóm chức năng, ưu đãi giá hoặc %, đường dẫn trải nghiệm và ảnh đại diện.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingTool({
                      id: `tool-${Date.now()}`,
                      title: '',
                      group: taxonomies.toolGroups[0] || 'Công cụ tạo video bán hàng',
                      price: 190000,
                      discountText: 'Ưu đãi -30%',
                      toolUrl: 'https://',
                      beforeImage: '/images/sample-product-before.png',
                      afterImage: '/images/sample-product-after.png',
                      thumbnail: '/images/slide-ai-video-creator.jpg',
                      shortDesc: '',
                    });
                    setToolModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm Công Cụ Mới</span>
                </button>
              </div>

              <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {tools.map((t) => (
                    <div
                      key={t.id}
                      className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        {/* If free tool: show Before/After images */}
                        {t.group === 'Công cụ miễn phí' && t.beforeImage && t.afterImage ? (
                          <div className="flex items-center gap-2 p-2 bg-slate-900/60 rounded-xl border border-slate-700/60">
                            <div className="flex-1 text-center">
                              <img
                                src={t.beforeImage}
                                alt="Before"
                                className="w-16 h-16 rounded-lg object-cover mx-auto border border-slate-700"
                              />
                              <span className="text-[10px] font-bold text-slate-400 uppercase mt-1 block">Trước</span>
                            </div>
                            <span className="text-slate-500 font-bold">→</span>
                            <div className="flex-1 text-center">
                              <img
                                src={t.afterImage}
                                alt="After"
                                className="w-16 h-16 rounded-lg object-cover mx-auto border border-slate-700"
                              />
                              <span className="text-[10px] font-bold text-emerald-400 uppercase mt-1 block">Sau</span>
                            </div>
                          </div>
                        ) : (
                          <div className="relative">
                            <img
                              src={t.thumbnail || '/images/slide-ai-video-creator.jpg'}
                              alt={t.title}
                              className="w-full h-28 rounded-xl object-cover border border-slate-700"
                            />
                            {t.discountText && (
                              <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white text-[10px] font-bold shadow-xs">
                                {t.discountText}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-1 pt-1">
                          <span className="text-[10px] font-black uppercase bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-md inline-block">
                            {t.group}
                          </span>
                          {t.toolUrl && (
                            <a
                              href={t.toolUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[10px] text-amber-400 hover:underline flex items-center gap-0.5 font-mono"
                            >
                              <ExternalLink className="w-3 h-3" /> Link Tool
                            </a>
                          )}
                        </div>
                        <h4 className="font-bold text-xs text-white line-clamp-2 leading-snug">{t.title}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{t.shortDesc}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-700/60 pt-2 text-xs">
                        <div>
                          <span className="font-mono font-bold text-amber-400">
                            {t.price === 0 ? 'MIỄN PHÍ' : `${t.price.toLocaleString('vi-VN')} đ`}
                          </span>
                          {t.discountText && t.price > 0 && (
                            <span className="ml-1.5 text-[10px] text-rose-300 font-bold">({t.discountText})</span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingTool({ ...t });
                              setToolModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
                            title="Sửa công cụ"
                          >
                            <Edit className="w-3.5 h-3.5 text-amber-400" />
                          </button>
                          <button
                            onClick={() => handleDeleteTool(t)}
                            className="p-1.5 rounded-lg bg-slate-700 hover:bg-rose-900 text-slate-200 hover:text-rose-200 cursor-pointer"
                            title="Xóa công cụ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          

          
          {/* ========================================================================= */}
          {/* 4B. QUẢN LÝ COMBO ƯU ĐÃI (COMBO PACKAGES CMS)                             */}
          {/* ========================================================================= */}
          {activeTab === 'web-templates' && (
            <WebTemplatesManager
              onDataUpdated={() => {
                showToast('Đã đồng bộ danh sách mẫu thiết kế web');
              }}
            />
          )}

          {activeTab === 'combos' && (
            <ComboManager
              courses={courses}
              skills={skills}
              tools={tools}
              ebooks={ebooks}
              onDataUpdated={() => {
                showToast('Đã đồng bộ danh sách combo ưu đãi');
              }}
            />
          )}

          {/* ========================================================================= */}
          {/* 5. QUẢN LÝ KHO EBOOK & TÀI LIỆU AI (EBOOK CMS)                              */}
          {/* ========================================================================= */}
          {activeTab === 'ebooks' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">Kho Ebook &amp; Sách Số AI</h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Quản lý sách điện tử, cẩm nang prompt, giáo trình số và link phân phối tệp PDF cho học viên.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingEbook({
                      id: `ebook-${Date.now()}`,
                      num: (ebooks.length + 1).toString().padStart(2, '0'),
                      title: '',
                      category: taxonomies.ebookCategories[0] || 'Ebook Kịch Bản AI',
                      price: 149000,
                      originalPrice: 299000,
                      author: 'Huệ Nguyễn',
                      pages: 120,
                      thumbnail: '/images/course-seo-youtube.jpg',
                      pdfUrl: 'https://drive.google.com/',
                      description: '',
                    });
                    setEbookModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm Ebook Mới</span>
                </button>
              </div>

              <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {ebooks.map((eb) => (
                    <div
                      key={eb.id}
                      className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="relative">
                          <img
                            src={eb.thumbnail || '/images/course-seo-youtube.jpg'}
                            alt={eb.title}
                            className="w-full h-36 rounded-xl object-cover border border-slate-700"
                          />
                          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 text-amber-400 text-[10px] font-mono font-bold">
                            #{eb.num || 'EB'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md inline-block">
                            {eb.category}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {eb.pages} trang &bull; {eb.author}
                          </span>
                        </div>

                        <h4 className="font-bold text-xs text-white line-clamp-2 leading-snug">{eb.title}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2">{eb.description}</p>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-700/60 pt-2 text-xs">
                        <div>
                          <span className={`font-mono font-bold ${Number(eb.price) === 0 ? 'text-emerald-400' : 'text-amber-400'}`}>
                            {Number(eb.price) === 0 ? '0 đ (Miễn phí)' : `${Number(eb.price).toLocaleString('vi-VN')} đ`}
                          </span>
                          {eb.originalPrice > eb.price && (
                            <span className="ml-1.5 text-[10px] text-slate-500 line-through">
                              {Number(eb.originalPrice).toLocaleString('vi-VN')} đ
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setEditingEbook({ ...eb });
                              setEbookModalOpen(true);
                            }}
                            className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
                            title="Sửa Ebook"
                          >
                            <Edit className="w-3.5 h-3.5 text-amber-400" />
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm(`Bạn có chắc muốn xóa Ebook "${eb.title}"?`)) {
                                try {
                                  const targetId = eb.db_id || eb.id || eb.slug;
                                  const res = await fetch(`/api/admin/ebooks?id=${encodeURIComponent(targetId)}`, {
                                    method: 'DELETE',
                                  });
                                  const resData = await res.json();
                                  if (!res.ok || resData.error) {
                                    showToast('❌ ' + (resData?.error || 'Lỗi xóa Ebook!'));
                                    return;
                                  }
                                  setEbooks(ebooks.filter((item) => item.id !== eb.id && item.db_id !== eb.db_id));
                                  showToast('Đã xóa Ebook trên CSDL Supabase thành công!');
                                } catch (err: any) {
                                  showToast('❌ ' + (err?.message || 'Lỗi kết nối'));
                                }
                              }
                            }}
                            className="p-1.5 rounded-lg bg-slate-700 hover:bg-rose-900 text-slate-200 hover:text-rose-200 cursor-pointer"
                            title="Xóa Ebook"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          

          {/* ========================================================================= */}
          {/* 6. QUẢN LÝ BLOG & TIN TỨC (BLOG CMS CHUẨN SEO)                             */}
          {/* ========================================================================= */}
          {activeTab === 'blog' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">Quản Lý Tin Tức &amp; Blog Chuẩn SEO</h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Đăng tải bài viết tối ưu SEO theo tiêu chuẩn VidIQ, chấm điểm tự động và chèn thẻ H1, H2, H3 trực quan.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingBlog({
                      id: `post-${Date.now()}`,
                      title: '',
                      category: taxonomies.blogCategories[0] || 'Bản tin AI',
                      thumbnail: '/images/blog-video-automation.jpg',
                      excerpt: '',
                      tags: '#AffiliateMarketing, #lamvideoai, #editvideotudong',
                      author: 'Huệ Nguyễn',
                      date: '15/11/2026',
                      seoKeyword: '',
                      content: '',
                    });
                    setBlogModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Viết Bài Mới (Chuẩn SEO)</span>
                </button>
              </div>

              <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {blogPosts.map((b) => {
                    const seo = calculateSeoScore(b);
                    return (
                      <div
                        key={b.id}
                        className="bg-slate-800/80 rounded-2xl p-4 border border-slate-700/80 flex flex-col sm:flex-row gap-4"
                      >
                        <img
                          src={b.thumbnail}
                          alt={b.title}
                          className="w-full sm:w-28 h-28 rounded-xl object-cover shrink-0 border border-slate-700"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-md">
                              {b.category}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                                seo.score >= 70
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : seo.score >= 40
                                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              }`}
                            >
                              SEO VidIQ: {seo.score}/100đ
                            </span>
                          </div>
                          <h4 className="font-bold text-xs sm:text-sm text-white line-clamp-2 leading-snug">
                            {b.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 line-clamp-2">{b.excerpt}</p>
                          <div className="text-[10px] text-slate-500 font-mono pt-1">
                            {b.author} &bull; {b.date} &bull; {b.tags}
                          </div>
                        </div>

                        <div className="flex sm:flex-col gap-1.5 shrink-0 sm:ml-2">
                          <button
                            onClick={() => {
                              setEditingBlog({ ...b });
                              setBlogModalOpen(true);
                            }}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors cursor-pointer"
                            title="Sửa bài viết"
                          >
                            <Edit className="w-3.5 h-3.5 text-amber-400" />
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm(`Bạn có chắc muốn xóa bài viết "${b.title}"?`)) {
                                try {
                                  const targetId = b.db_id || b.id || b.slug;
                                  const res = await fetch(`/api/admin/posts?id=${encodeURIComponent(targetId)}`, {
                                    method: 'DELETE',
                                  });
                                  const resData = await res.json();
                                  if (!res.ok || resData.error) {
                                    showToast('❌ ' + (resData?.error || 'Lỗi xóa bài viết!'));
                                    return;
                                  }
                                  const remaining = blogPosts.filter((item) => item.id !== b.id && item.db_id !== b.db_id);
                                  setBlogPosts(remaining);
                                  try {
                                    window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: { blogPosts: remaining } }));
                                  } catch {}
                                  showToast('Đã xóa bài viết trên CSDL Supabase thành công!');
                                } catch (err: any) {
                                  showToast('❌ ' + (err?.message || 'Lỗi kết nối'));
                                }
                              }
                            }}
                            className="p-2 rounded-lg bg-slate-700 hover:bg-rose-900 text-slate-200 hover:text-rose-200 transition-colors cursor-pointer"
                            title="Xóa bài viết"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          

          {/* ========================================================================= */}
          {/* QUẢN LÝ HỌC VIÊN (STUDENTS CMS - LEAD & HỌC VIÊN ĐĂNG KÝ)                  */}
          {/* ========================================================================= */}
          {activeTab === 'students' && <StudentsManager />}

          {/* ========================================================================= */}
          {/* THIẾT KẾ FORM ĐĂNG KÝ (LEAD FORM CMS - CẤU HÌNH TRƯỜNG & PHỄU ZALO/SHEET)    */}
          {/* ========================================================================= */}
          {activeTab === 'lead-form' && <LeadFormManager />}

          {/* ========================================================================= */}
          {/* 7. QUẢN LÝ ĐƠN HÀNG (ORDERS CMS - CHUẨN THEO ẢNH THAM CHIẾU)                */}
          {/* ========================================================================= */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">Quản Lý Đơn Hàng &amp; Xác Nhận Thanh Toán</h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Đối soát tiền thực nhận, quản lý trạng thái thanh toán và kích hoạt quyền học sản phẩm cho học viên.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingOrder({
                      code: `HVCH-${Math.floor(100000 + Math.random() * 900000)}`,
                      name: '',
                      phone: '',
                      email: '',
                      product: courses[0]?.title || 'Khóa học AI Video',
                      amount: courses[0]?.price || 499000,
                      paymentMethod: 'VietQR',
                      status: 'pending',
                      driveGranted: false,
                      date: 'Vừa xong',
                      note: '',
                    });
                    setOrderModalOpen(true);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Tạo Đơn Hàng Thủ Công</span>
                </button>
              </div>

              {/* FILTER TAB BAR & SEARCH INPUT */}
              <div className="bg-[#1E293B] rounded-3xl p-4 border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
                  <span className="text-xs font-bold text-slate-400 flex items-center gap-1 shrink-0">
                    <Filter className="w-4 h-4" /> Lọc trạng thái:
                  </span>
                  <div className="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-2xl border border-slate-700/60 shrink-0">
                    {(['all', 'paid', 'pending', 'unpaid'] as const).map((st) => (
                      <button
                        key={st}
                        onClick={() => setOrderFilterTab(st)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          orderFilterTab === st
                            ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-xs'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {st === 'all'
                          ? 'Tất cả'
                          : st === 'paid'
                          ? 'Đã thanh toán'
                          : st === 'pending'
                          ? 'Chờ đối soát'
                          : 'Chưa thanh toán'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={orderSearchQuery}
                    onChange={(e) => setOrderSearchQuery(e.target.value)}
                    placeholder="Tìm mã đơn hoặc email..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 text-white text-xs placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-[#FF914D]"
                  />
                </div>
              </div>

              {/* ORDERS TABLE */}
              <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[850px]">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400 uppercase font-black tracking-wider text-[10px]">
                      <th className="py-3 px-3">Mã Đơn Hàng</th>
                      <th className="py-3 px-3">Người Mua &amp; Email</th>
                      <th className="py-3 px-3">Sản Phẩm Mua</th>
                      <th className="py-3 px-3">Tổng Tiền</th>
                      <th className="py-3 px-3">Thanh Toán</th>
                      <th className="py-3 px-3">Quyền Sản Phẩm</th>
                      <th className="py-3 px-3 text-right">Thao Tác Nhanh</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 font-medium">
                    {orders
                      .filter((ord) => {
                        if (orderFilterTab !== 'all' && ord.status !== orderFilterTab) return false;
                        if (orderSearchQuery) {
                          const q = orderSearchQuery.toLowerCase();
                          return (
                            ord.code.toLowerCase().includes(q) ||
                            ord.name.toLowerCase().includes(q) ||
                            ord.email.toLowerCase().includes(q)
                          );
                        }
                        return true;
                      })
                      .map((ord) => (
                        <tr key={ord.code} className="hover:bg-slate-800/40">
                          <td className="py-3 px-3 font-mono font-bold text-amber-400">
                            <span className="px-2 py-0.5 rounded-lg bg-amber-500/10 border border-amber-500/20">
                              {ord.code}
                            </span>
                          </td>
                          <td className="py-3 px-3">
                            <div className="font-bold text-white">{ord.name}</div>
                            <div className="text-[11px] text-slate-400">{ord.email}</div>
                            {ord.phone && <div className="text-[10px] text-slate-500 font-mono">{ord.phone}</div>}
                          </td>
                          <td className="py-3 px-3 text-slate-300 max-w-xs">{ord.product}</td>
                          <td className="py-3 px-3 font-mono font-bold text-white text-sm">
                            {ord.amount.toLocaleString('vi-VN')} đ
                          </td>
                          <td className="py-3 px-3">
                            {ord.status === 'paid' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                <CheckCircle2 className="w-3 h-3" /> Đã thanh toán
                              </span>
                            ) : ord.status === 'pending' ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                                <Clock className="w-3 h-3" /> Chờ đối soát
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-slate-700/60 text-slate-400 border border-slate-600">
                                Chưa thanh toán
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            {ord.driveGranted ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                <Check className="w-3 h-3" /> Đã cấp
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                Chưa cấp
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {ord.status !== 'paid' ? (
                                <>
                                  <button
                                    onClick={() => {
                                      setOrders(
                                        orders.map((o) =>
                                          o.code === ord.code
                                            ? { ...o, status: 'paid', driveGranted: true }
                                            : o
                                        )
                                      );
                                      showToast(`Đã duyệt thanh toán và kích hoạt quyền cho đơn ${ord.code}!`);
                                    }}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold cursor-pointer transition-colors shadow-xs"
                                  >
                                    Duyệt Tiền
                                  </button>
                                  <button
                                    onClick={() => {
                                      if (confirm(`Hủy đơn hàng #${ord.code}?`)) {
                                        setOrders(
                                          orders.map((o) =>
                                            o.code === ord.code ? { ...o, status: 'unpaid' } : o
                                          )
                                        );
                                        showToast(`Đã chuyển đơn ${ord.code} sang Chưa thanh toán!`);
                                      }
                                    }}
                                    className="px-2 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 text-[11px] font-bold cursor-pointer"
                                  >
                                    Hủy
                                  </button>
                                </>
                              ) : (
                                <span className="text-[11px] text-slate-400 font-medium px-2 py-1">
                                  Đã duyệt xong
                                </span>
                              )}
                              <button
                                onClick={() => {
                                  if (confirm(`Xóa hoàn toàn đơn hàng #${ord.code}?`)) {
                                    setOrders(orders.filter((o) => o.code !== ord.code));
                                    showToast('Đã xóa đơn hàng!');
                                  }
                                }}
                                className="p-1 rounded-lg bg-slate-800 hover:bg-rose-900 text-slate-400 hover:text-rose-200 cursor-pointer"
                                title="Xóa đơn hàng"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          

          {/* ========================================================================= */}
          {/* 8. QUẢN LÝ MÃ ƯU ĐÃI & THÔNG TIN THANH TOÁN (2 TAB RIÊNG BIỆT)            */}
          {/* ========================================================================= */}
          {activeTab === 'coupons' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">Mã Ưu Đãi &amp; Cấu Hình Thanh Toán</h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Quản lý danh sách voucher mã giảm giá và thiết lập tài khoản nhận tiền chuyển khoản VietQR.
                  </p>
                </div>
                {couponsSubTab === 'coupons' && (
                  <button
                    onClick={() => {
                      setEditingCoupon({
                        id: `cp-${Date.now()}`,
                        code: '',
                        name: '',
                        discountType: 'percentage',
                        discountValue: 10,
                        scopeType: 'all',
                        startDate: '',
                        endDate: '',
                        maxUses: 100,
                        maxUsesPerUser: 1,
                        isActive: true,
                        usedCount: 0,
                      });
                      setCouponModalOpen(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110 shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Tạo Mã Ưu Đãi Mới</span>
                  </button>
                )}
              </div>

              {/* 2 SUB TABS SWITCHER */}
              <div className="flex border-b border-slate-700 gap-2">
                <button
                  onClick={() => setCouponsSubTab('coupons')}
                  className={`pb-3 px-4 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                    couponsSubTab === 'coupons'
                      ? 'border-[#FF914D] text-[#FF914D]'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Tag className="w-4 h-4" />
                  <span>Quản Lý Mã Ưu Đãi ({couponsList.length})</span>
                </button>
                <button
                  onClick={() => setCouponsSubTab('payment')}
                  className={`pb-3 px-4 font-bold text-xs sm:text-sm flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                    couponsSubTab === 'payment'
                      ? 'border-[#FF914D] text-[#FF914D]'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <QrCode className="w-4 h-4" />
                  <span>Thông Tin Thanh Toán VietQR</span>
                </button>
              </div>

              {/* SUB TAB 1: DANH SÁCH MÃ ƯU ĐÃI */}
              {couponsSubTab === 'coupons' && (
                <div className="bg-[#1E293B] rounded-3xl p-5 border border-slate-700/80 overflow-x-auto space-y-4">
                  <table className="w-full text-left text-xs min-w-[700px]">
                    <thead>
                      <tr className="border-b border-slate-700 text-slate-400 uppercase font-black tracking-wider text-[10px]">
                        <th className="py-3 px-3">Mã Ưu Đãi</th>
                        <th className="py-3 px-3">Tên / Ghi Chú</th>
                        <th className="py-3 px-3">Loại Giảm</th>
                        <th className="py-3 px-3">Phạm Vi</th>
                        <th className="py-3 px-3">Lượt Dùng</th>
                        <th className="py-3 px-3">Trạng Thái</th>
                        <th className="py-3 px-3 text-right">Thao Tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 font-medium">
                      {couponsList.map((cp) => (
                        <tr key={cp.id} className="hover:bg-slate-800/40">
                          <td className="py-3 px-3">
                            <span className="font-mono font-black text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                              {cp.code}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-white font-bold">{cp.name || 'Không có tên'}</td>
                          <td className="py-3 px-3 font-mono font-bold text-emerald-400">
                            {cp.discountType === 'percentage'
                              ? `Giảm ${cp.discountValue}%`
                              : cp.discountType === 'free'
                              ? 'Miễn phí 100%'
                              : `Giảm ${cp.discountValue.toLocaleString('vi-VN')} đ`}
                          </td>
                          <td className="py-3 px-3 text-slate-300">
                            {cp.scopeType === 'all' ? 'Tất cả sản phẩm' : 'Khóa học cụ thể'}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-400">
                            {cp.usedCount} / {cp.maxUses || '∞'}
                          </td>
                          <td className="py-3 px-3">
                            <button
                              onClick={() => {
                                setCouponsList(
                                  couponsList.map((c) =>
                                    c.id === cp.id ? { ...c, isActive: !c.isActive } : c
                                  )
                                );
                                showToast(`Đã ${cp.isActive ? 'tắt' : 'bật'} mã ${cp.code}!`);
                              }}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer border ${
                                cp.isActive
                                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                                  : 'bg-slate-700/60 text-slate-400 border-slate-600'
                              }`}
                            >
                              {cp.isActive ? 'Đang kích hoạt' : 'Tạm ngưng'}
                            </button>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => {
                                  setEditingCoupon({ ...cp });
                                  setCouponModalOpen(true);
                                }}
                                className="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
                                title="Sửa mã"
                              >
                                <Edit className="w-3.5 h-3.5 text-amber-400" />
                              </button>
                              <button
                                onClick={() => {
                                  if (confirm(`Xóa mã ưu đãi ${cp.code}?`)) {
                                    setCouponsList(couponsList.filter((c) => c.id !== cp.id));
                                    showToast('Đã xóa mã ưu đãi!');
                                  }
                                }}
                                className="p-1.5 rounded-lg bg-slate-700 hover:bg-rose-900 text-slate-200 hover:text-rose-200 cursor-pointer"
                                title="Xóa mã"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* SUB TAB 2: THÔNG TIN THANH TOÁN VIETQR */}
              {couponsSubTab === 'payment' && (
                <div className="bg-[#1E293B] rounded-3xl p-6 border border-slate-700/80 space-y-6">
                  <div className="flex items-center gap-2 pb-3 border-b border-slate-700">
                    <QrCode className="w-5 h-5 text-emerald-400" />
                    <h3 className="font-extrabold text-white text-base">Cấu Hình Tài Khoản Ngân Hàng &amp; Mã QR</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4 text-xs">
                      <div>
                        <label className="block text-slate-400 font-bold mb-1">Tên Ngân Hàng</label>
                        <input
                          type="text"
                          value={settingsData.bank?.bankName || ''}
                          onChange={(e) =>
                            setSettingsData({
                              ...settingsData,
                              bank: { ...settingsData.bank, bankName: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-1">Số Tài Khoản</label>
                        <input
                          type="text"
                          value={settingsData.bank?.bankAccount || ''}
                          onChange={(e) =>
                            setSettingsData({
                              ...settingsData,
                              bank: { ...settingsData.bank, bankAccount: e.target.value },
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-mono font-black text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-1">Chủ Tài Khoản (In hoa)</label>
                        <input
                          type="text"
                          value={settingsData.bank?.bankOwner || ''}
                          onChange={(e) =>
                            setSettingsData({
                              ...settingsData,
                              bank: { ...settingsData.bank, bankOwner: e.target.value.toUpperCase() },
                            })
                          }
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold uppercase"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-bold mb-1">Cú Pháp Chuyển Khoản Mẫu</label>
                        <input
                          type="text"
                          readOnly
                          value="HOCLAMONLINE [Mã đơn hàng] [Số điện thoại]"
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-amber-300 font-mono"
                        />
                      </div>
                    </div>

                    <div className="space-y-4 text-xs">
                      <label className="block text-slate-400 font-bold mb-1">Mã QR Chuyển Khoản (VietQR)</label>
                      <input
                        ref={qrImageInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleQrImageFileChange}
                        className="hidden"
                      />
                      <div className="p-4 bg-slate-900/60 rounded-2xl border border-slate-700 flex flex-col items-center justify-center text-center space-y-3">
                        {settingsData.bank?.qrImageUrl ? (
                          <img
                            src={settingsData.bank.qrImageUrl}
                            alt="VietQR Code"
                            className="w-48 h-48 rounded-xl object-contain bg-white p-2 border border-slate-600 shadow-md"
                          />
                        ) : (
                          <div className="w-48 h-48 rounded-xl bg-white p-2 border border-slate-600 flex flex-col items-center justify-center">
                            <img
                              src={`https://api.vietqr.io/image/970415-${settingsData.bank?.bankAccount || ''}-compact2.png?amount=0&accountName=${encodeURIComponent(
                                settingsData.bank?.bankOwner || ''
                              )}`}
                              alt="VietQR Dynamic Preview"
                              className="w-full h-full object-contain"
                            />
                          </div>
                        )}

                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={uploadingQrImage}
                            onClick={() => qrImageInputRef.current?.click()}
                            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingQrImage ? 'Đang tải...' : 'Tải mã QR từ máy tính'}</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Tự động tạo mã VietQR chuẩn NAPAS hoặc tải ảnh QR ngân hàng riêng của bạn.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-700 flex justify-end">
                    <button
                      onClick={handleSaveAll}
                      className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-black text-xs sm:text-sm flex items-center gap-2 shadow-md cursor-pointer hover:brightness-110"
                    >
                      <Save className="w-4 h-4" />
                      <span>Lưu Cấu Hình Thanh Toán</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================================= */}
          {/* 9. CẤU HÌNH TOÀN BỘ WEBSITE & THƯƠNG HIỆU (SITE SETTINGS MANAGER)          */}
          {/* ========================================================================= */}
          {activeTab === 'settings' && (
            <SiteSettingsManager
              settingsData={settingsData}
              setSettingsData={setSettingsData}
              taxonomies={taxonomies}
              setTaxonomies={setTaxonomies}
              newTaxonomyInput={newTaxonomyInput}
              setNewTaxonomyInput={setNewTaxonomyInput}
              handleAddTaxonomyItem={handleAddTaxonomyItem}
              handleRemoveTaxonomyItem={handleRemoveTaxonomyItem}
              onSave={handleSaveAll}
              showToast={showToast}
            />
          )}

          {/* ========================================================================= */}
          {/* 8. KHO HÌNH ẢNH & MEDIA (MEDIA LIBRARY)                                    */}
          {/* ========================================================================= */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-xl sm:text-2xl font-black text-white">Kho Hình Ảnh &amp; Media Có Sẵn</h1>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  Bấm vào nút "Sao chép" ở bất kỳ ảnh nào để lấy đường dẫn và dán vào form nhập liệu Khóa học, SKILL hoặc Tool.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {PRESET_IMAGES.map((img) => (
                  <div
                    key={img.url}
                    className="bg-slate-800/80 rounded-2xl p-2.5 border border-slate-700/80 flex flex-col justify-between space-y-2 group"
                  >
                    <div className="aspect-square rounded-xl overflow-hidden bg-slate-900 border border-slate-700 relative">
                      <img src={img.url} alt={img.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      <span className="absolute bottom-1 right-1 text-[9px] font-black uppercase bg-black/70 text-slate-300 px-1.5 py-0.5 rounded">
                        {img.type}
                      </span>
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white truncate" title={img.name}>
                        {img.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono truncate">{img.url}</div>
                    </div>
                    <button
                      onClick={() => handleCopyPresetUrl(img.url)}
                      className="w-full py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-amber-400 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Chép Link</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          
        {/* ========================================================================= */}
          {/* 9. BẢNG QUẢN LÝ VAI TRÒ & PHÂN QUYỀN HỆ THỐNG                             */}
          {/* ========================================================================= */}
          {activeTab === 'roles' && (
            <div className="space-y-6">
              {/* Header Phân Hệ */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 text-xs font-bold uppercase tracking-wider mb-2">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Hệ Thống Phân Quyền Chuẩn Hóa</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-white">
                    Bảng Quản Lý Vai Trò &amp; Phân Quyền Hệ Thống
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    Thiết lập và phân công 4 vai trò chuẩn mực: <strong>Thành viên (member)</strong>, <strong>Quản trị hệ thống</strong>, <strong>Viết nội dung</strong> và <strong>Phê duyệt nội dung</strong>.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={fetchRolesData}
                    disabled={rolesLoading}
                    className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 border border-slate-700 transition-colors cursor-pointer"
                    title="Tải lại dữ liệu từ Supabase"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${rolesLoading ? 'animate-spin' : ''}`} />
                    <span>Làm Mới</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(true)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md cursor-pointer hover:brightness-110"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Thêm Tài Khoản &amp; Gán Vai Trò</span>
                  </button>
                </div>
              </div>

              {/* 4 THẺ TỔNG QUAN VAI TRÒ CHUẨN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* 1. THÀNH VIÊN */}
                <div className="bg-[#1E293B] rounded-2xl p-5 border border-blue-500/30 shadow-md relative overflow-hidden flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-black">
                        <Users className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-blue-500/20 text-blue-300 border border-blue-500/30">
                        member
                      </span>
                    </div>
                    <div>
                      <h3 className="font-black text-sm text-white">Thành viên (Member)</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Thành viên đăng ký mua khóa học hoặc tài nguyên trên website.
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-700/60 space-y-1.5 text-[11px] text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>Mua khóa học, công cụ, SKILL, ebook</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                        <span>Vào học trực tuyến trọn đời</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 line-through">
                        <X className="w-3.5 h-3.5 shrink-0" />
                        <span>Không có quyền vào trang Quản Trị</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium">Số người dùng:</span>
                    <span className="text-base font-black text-blue-400 font-mono">
                      {rolesUsersList.filter((u) => u.role === 'member').length}
                    </span>
                  </div>
                </div>

                {/* 2. QUẢN TRỊ HỆ THỐNG */}
                <div className="bg-[#1E293B] rounded-2xl p-5 border border-rose-500/30 shadow-md relative overflow-hidden flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-black">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        admin
                      </span>
                    </div>
                    <div>
                      <h3 className="font-black text-sm text-white">Quản trị hệ thống (Admin)</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Tài khoản quản trị hệ thống cao nhất có mọi tính năng trên trang quản trị.
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-700/60 space-y-1.5 text-[11px] text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>Toàn quyền quản trị tất cả các mục CMS</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>Quản lý Khóa học, Doanh thu, Cài đặt</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        <span>Phân quyền và đổi vai trò tài khoản</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium">Số người dùng:</span>
                    <span className="text-base font-black text-rose-400 font-mono">
                      {rolesUsersList.filter((u) => u.role === 'admin').length}
                    </span>
                  </div>
                </div>

                {/* 3. VIẾT NỘI DUNG */}
                <div className="bg-[#1E293B] rounded-2xl p-5 border border-emerald-500/30 shadow-md relative overflow-hidden flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
                        <Edit className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        writer
                      </span>
                    </div>
                    <div>
                      <h3 className="font-black text-sm text-white">Viết nội dung (Writer)</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Tài khoản này chỉ vào thấy được các chức năng đăng bài, không thấy các chức năng khác trên trang quản trị.
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-700/60 space-y-1.5 text-[11px] text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Chỉ thấy phân hệ Tin Tức &amp; Blog AI</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>Soạn thảo bài viết chuẩn SEO VidIQ</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 line-through">
                        <X className="w-3.5 h-3.5 shrink-0" />
                        <span>Không thấy các chức năng khác trên CMS</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium">Số người dùng:</span>
                    <span className="text-base font-black text-emerald-400 font-mono">
                      {rolesUsersList.filter((u) => u.role === 'writer').length}
                    </span>
                  </div>
                </div>

                {/* 4. PHÊ DUYỆT NỘI DUNG */}
                <div className="bg-[#1E293B] rounded-2xl p-5 border border-purple-500/30 shadow-md relative overflow-hidden flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center font-black">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        approver
                      </span>
                    </div>
                    <div>
                      <h3 className="font-black text-sm text-white">Phê duyệt nội dung (Approver)</h3>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                        Tài khoản này chỉ vào thấy được các chức năng đăng bài, phê duyệt bài viết và publish lên website, không thấy các chức năng khác trên trang quản trị.
                      </p>
                    </div>
                    <div className="pt-2 border-t border-slate-700/60 space-y-1.5 text-[11px] text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span>Chỉ thấy phân hệ Tin Tức &amp; Blog AI</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        <span>Phê duyệt &amp; Publish bài lên Website</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500 line-through">
                        <X className="w-3.5 h-3.5 shrink-0" />
                        <span>Không thấy các chức năng khác trên CMS</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-medium">Số người dùng:</span>
                    <span className="text-base font-black text-purple-400 font-mono">
                      {rolesUsersList.filter((u) => u.role === 'approver').length}
                    </span>
                  </div>
                </div>
              </div>

              {/* BẢNG QUẢN LÝ NGƯỜI DÙNG & GÁN VAI TRÒ */}
              <div className="bg-[#1E293B] rounded-3xl p-5 sm:p-6 border border-slate-700/80 shadow-xl space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base sm:text-lg font-black text-white">
                      Danh Sách Tài Khoản &amp; Phân Vai Trò
                    </h2>
                    <p className="text-xs text-slate-400">
                      Hiển thị toàn bộ người dùng trong CSDL Supabase. Có thể thay đổi vai trò trực tiếp trên bảng.
                    </p>
                  </div>

                  {/* Thanh tìm kiếm */}
                  <div className="flex items-center gap-3">
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={rolesSearchQuery}
                        onChange={(e) => setRolesSearchQuery(e.target.value)}
                        placeholder="Tìm tên, email, SĐT..."
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                      />
                    </div>
                  </div>
                </div>

                {/* Tabs lọc vai trò */}
                <div className="flex items-center gap-1.5 flex-wrap border-b border-slate-700/80 pb-3">
                  {[
                    { id: 'all', label: 'Tất cả', count: rolesUsersList.length },
                    { id: 'admin', label: 'Quản trị hệ thống', count: rolesUsersList.filter((u) => u.role === 'admin').length },
                    { id: 'approver', label: 'Phê duyệt nội dung', count: rolesUsersList.filter((u) => u.role === 'approver').length },
                    { id: 'writer', label: 'Viết nội dung', count: rolesUsersList.filter((u) => u.role === 'writer').length },
                    { id: 'member', label: 'Thành viên (Member)', count: rolesUsersList.filter((u) => u.role === 'member').length },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setRolesFilterRole(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                        rolesFilterRole === tab.id
                          ? 'bg-gradient-to-r from-[#FF914D] to-[#C45050] text-white shadow-md'
                          : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className="px-1.5 py-0.2 rounded-md bg-white/20 text-[10px] font-mono">
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* BẢNG DỮ LIỆU */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-700/80 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                        <th className="py-3 px-4">Người dùng</th>
                        <th className="py-3 px-4">Số điện thoại / Zalo</th>
                        <th className="py-3 px-4">Vai trò hiện tại</th>
                        <th className="py-3 px-4">Quyền hạn CMS</th>
                        <th className="py-3 px-4">Ngày tham gia</th>
                        <th className="py-3 px-4 text-right">Phân vai trò mới</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {rolesUsersList
                        .filter((u) => {
                          const matchesSearch =
                            !rolesSearchQuery ||
                            (u.name && u.name.toLowerCase().includes(rolesSearchQuery.toLowerCase())) ||
                            (u.email && u.email.toLowerCase().includes(rolesSearchQuery.toLowerCase())) ||
                            (u.phone && u.phone.includes(rolesSearchQuery));
                          const matchesRole =
                            rolesFilterRole === 'all' || u.role === rolesFilterRole;
                          return matchesSearch && matchesRole;
                        })
                        .map((user) => {
                          const isRootAdmin = user.email === 'huenguyenvideoai@gmail.com';
                          return (
                            <tr key={user.id} className="hover:bg-slate-800/50 transition-colors">
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-bold text-amber-400 shrink-0 overflow-hidden border border-slate-600">
                                    {user.avatar ? (
                                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                    ) : (
                                      user.name.charAt(0).toUpperCase()
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-bold text-white truncate flex items-center gap-1.5">
                                      <span>{user.name}</span>
                                      {isRootAdmin && (
                                        <span className="text-[9px] bg-rose-500/20 text-rose-300 border border-rose-500/40 px-1 rounded font-mono">
                                          ROOT
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3.5 px-4 font-mono text-slate-300">
                                {user.phone || '---'}
                              </td>

                              <td className="py-3.5 px-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                                    user.role === 'admin'
                                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                                      : user.role === 'approver'
                                      ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                                      : user.role === 'writer'
                                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                                      : 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                                  }`}
                                >
                                  {user.role === 'admin'
                                    ? 'Quản trị hệ thống'
                                    : user.role === 'approver'
                                    ? 'Phê duyệt nội dung'
                                    : user.role === 'writer'
                                    ? 'Viết nội dung'
                                    : 'Thành viên (member)'}
                                </span>
                              </td>

                              <td className="py-3.5 px-4 text-[11px] text-slate-300">
                                {user.role === 'admin' ? (
                                  <span className="text-rose-400 font-bold">Toàn quyền mọi tính năng</span>
                                ) : user.role === 'approver' ? (
                                  <span className="text-purple-300">Chỉ bài viết, duyệt &amp; publish</span>
                                ) : user.role === 'writer' ? (
                                  <span className="text-emerald-300">Chỉ soạn thảo bài viết</span>
                                ) : (
                                  <span className="text-slate-500">Mua hàng &amp; học trực tuyến (No CMS)</span>
                                )}
                              </td>

                              <td className="py-3.5 px-4 text-slate-400 text-[11px] font-mono">
                                {user.created_at || '17/11/2026'}
                              </td>

                              <td className="py-3.5 px-4 text-right">
                                <div className="inline-flex items-center gap-2">
                                  {/* DROPDOWN ĐỔI VAI TRÒ TRỰC TIẾP */}
                                  <select
                                    value={user.role}
                                    onChange={(e) => handleUpdateUserRole(user.id, e.target.value)}
                                    disabled={isRootAdmin}
                                    className="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#FF914D] cursor-pointer disabled:opacity-40"
                                  >
                                    <option value="member">Thành viên (member)</option>
                                    <option value="admin">Quản trị hệ thống</option>
                                    <option value="writer">Viết nội dung</option>
                                    <option value="approver">Phê duyệt nội dung</option>
                                  </select>

                                  {!isRootAdmin && (
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteUser(user.id, user.email)}
                                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-rose-900/60 text-slate-400 hover:text-rose-200 transition-colors cursor-pointer"
                                      title="Xóa người dùng"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ========================================================================= */}
      {/* MODAL NHẬP LIỆU KHÓA HỌC                                                  */}
      {/* ========================================================================= */}
      {courseModalOpen && editingCourse && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-2xl w-full p-6 border border-slate-700 shadow-2xl relative my-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="font-black text-base text-white flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-amber-400" />
                <span>{editingCourse.title ? 'Chỉnh Sửa Khóa Học' : 'Thêm Khóa Học Mới'}</span>
              </h3>
              <button
                onClick={() => setCourseModalOpen(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs max-h-[70vh] overflow-y-auto pr-1">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Tên Khóa Học *</label>
                <input
                  type="text"
                  required
                  value={editingCourse.title}
                  onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  placeholder="Ví dụ: Quy trình xây kênh chuẩn SEO 2026"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Chủ Đề / Danh Mục</label>
                  <select
                    value={editingCourse.category}
                    onChange={(e) => setEditingCourse({ ...editingCourse, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                  >
                    <option value="Xây Kênh & Video AI">Xây Kênh &amp; Video AI</option>
                    <option value="Marketing & Bán Hàng">Marketing &amp; Bán Hàng</option>
                    <option value="AI Agent Automation">AI Agent Automation</option>
                    <option value="Khóa học miễn phí">Khóa học miễn phí</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Nhãn Badge (Hot / Nổi bật)</label>
                  <input
                    type="text"
                    value={editingCourse.badge || ''}
                    onChange={(e) => setEditingCourse({ ...editingCourse, badge: e.target.value })}
                    placeholder="Nổi bật nhất, Hot Sale..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Giá Bán (đ) *</label>
                  <input
                    type="number"
                    value={editingCourse.price}
                    onChange={(e) =>
                      setEditingCourse({ ...editingCourse, price: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Giá Gốc Gạch Ngang (đ)</label>
                  <input
                    type="number"
                    value={editingCourse.originalPrice}
                    onChange={(e) =>
                      setEditingCourse({
                        ...editingCourse,
                        originalPrice: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Thời Lượng Khóa Học</label>
                <input
                  type="text"
                  value={editingCourse.duration}
                  onChange={(e) => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                  placeholder="8 Buổi (16 Giờ học thực chiến)"
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Ảnh Bìa / Thumbnail URL</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={editingCourse.thumbnail}
                    onChange={(e) => setEditingCourse({ ...editingCourse, thumbnail: e.target.value })}
                    placeholder="/images/course-seo-youtube.jpg hoặc URL ảnh..."
                    className="flex-1 px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                  />
                  {editingCourse.thumbnail && (
                    <img
                      src={editingCourse.thumbnail}
                      alt="Preview"
                      className="w-10 h-10 rounded-lg object-cover border border-slate-700 shrink-0"
                    />
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] text-slate-400">Ảnh mẫu nhanh:</span>
                  {PRESET_IMAGES.filter((img) => img.type === 'course').map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setEditingCourse({ ...editingCourse, thumbnail: img.url })}
                      className="px-2 py-0.5 rounded bg-slate-700 hover:bg-slate-600 text-[10px] text-amber-300 cursor-pointer"
                    >
                      {img.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Mô Tả Ngắn</label>
                <textarea
                  rows={2}
                  value={editingCourse.shortDesc}
                  onChange={(e) => setEditingCourse({ ...editingCourse, shortDesc: e.target.value })}
                  placeholder="Tóm tắt nội dung giá trị học viên nhận được..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Điểm Nổi Bật (Mỗi dòng 1 ý)</label>
                <textarea
                  rows={3}
                  value={editingCourse.highlights}
                  onChange={(e) => setEditingCourse({ ...editingCourse, highlights: e.target.value })}
                  placeholder="Bí quyết tìm từ khóa ngách&#10;Kịch bản AI giữ chân 3s&#10;Quy trình chốt đơn tự động"
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-700">
              <button
                onClick={() => setCourseModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  const existing = courses.findIndex((c) => c.id === editingCourse.id);
                  if (existing >= 0) {
                    const updated = [...courses];
                    updated[existing] = editingCourse;
                    setCourses(updated);
                  } else {
                    setCourses([editingCourse, ...courses]);
                  }
                  setCourseModalOpen(false);
                  showToast('Đã lưu thông tin khóa học!');
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white text-xs font-black shadow-md cursor-pointer"
              >
                Lưu Khóa Học
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL NHẬP LIỆU BỘ SKILL                                                  */}
      {/* ========================================================================= */}
      {skillModalOpen && editingSkill && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 border border-slate-700 shadow-2xl relative my-4 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#FF914D]" />
                <span>{editingSkill.title ? 'Chỉnh Sửa Bộ SKILL' : 'Thêm Bộ SKILL Mới'}</span>
              </h3>
              <button
                onClick={() => setSkillModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5 text-xs max-h-[82vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Số Hiệu (01-12)</label>
                  <input
                    type="text"
                    value={editingSkill.num}
                    onChange={(e) => setEditingSkill({ ...editingSkill, num: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-bold mb-1.5">Loại</label>
                  <select
                    value={editingSkill.hall}
                    onChange={(e) => setEditingSkill({ ...editingSkill, hall: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  >
                    <option value="Thiết kế & Ảnh">Thiết kế &amp; Ảnh</option>
                    <option value="Video & Kịch bản">Video &amp; Kịch bản</option>
                    <option value="Bán hàng 24/7">Bán hàng 24/7</option>
                    <option value="AI Automation">AI Automation</option>
                    <option value="Lập trình & Kỹ thuật">Lập trình &amp; Kỹ thuật</option>
                    <option value="Marketing & SEO">Marketing &amp; SEO</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Tên SKILL *</label>
                <input
                  type="text"
                  required
                  value={editingSkill.title}
                  onChange={(e) => setEditingSkill({ ...editingSkill, title: e.target.value })}
                  placeholder="Ví dụ: AI Viết Kịch Bản Hook 3s Bán Hàng"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-sm focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Giá Bán Lẻ (đ)</label>
                  <input
                    type="number"
                    value={editingSkill.price}
                    onChange={(e) =>
                      setEditingSkill({ ...editingSkill, price: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Tiêu Đề Áp Phích (Poster)</label>
                  <input
                    type="text"
                    value={editingSkill.posterHeadline || ''}
                    onChange={(e) =>
                      setEditingSkill({ ...editingSkill, posterHeadline: e.target.value })
                    }
                    placeholder="HOOK 3S GIỮ CHÂN 80% VIEW"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white uppercase font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Avatar / Thumbnail SKILL</label>
                {/* Hidden file input for uploading from computer */}
                <input
                  ref={skillAvatarInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                  onChange={handleSkillAvatarFileChange}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <button
                    type="button"
                    disabled={uploadingSkillAvatar}
                    onClick={() => skillAvatarInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-[#FF914D] border border-orange-500/40 font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all shadow-2xs"
                  >
                    <Upload className="w-4 h-4 text-[#FF914D]" />
                    <span>{uploadingSkillAvatar ? 'Đang tải lên...' : 'Tải ảnh từ máy tính'}</span>
                  </button>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editingSkill.thumbnail}
                      onChange={(e) => setEditingSkill({ ...editingSkill, thumbnail: e.target.value })}
                      placeholder="Đường dẫn ảnh hoặc tải từ máy tính..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                    />
                    {editingSkill.thumbnail && (
                      <img
                        src={editingSkill.thumbnail}
                        alt="Preview"
                        className="w-10 h-10 rounded-xl object-cover border border-slate-600 shrink-0 shadow-xs"
                      />
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-slate-400 font-medium">Chọn nhanh avatar có sẵn:</span>
                  {PRESET_IMAGES.filter((img) => img.type === 'skill').map((img) => (
                    <button
                      key={img.url}
                      type="button"
                      onClick={() => setEditingSkill({ ...editingSkill, thumbnail: img.url })}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-amber-300 border border-slate-700/80 cursor-pointer transition-colors"
                    >
                      {img.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Link Video Demo / Giới Thiệu SKILL (Tùy chọn) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-300 font-bold flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#FF914D]" />
                    <span>Link Video Demo / Giới Thiệu SKILL (Tùy chọn)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-medium">Khổ video:</span>
                    <select
                      value={editingSkill.videoRatio || 'vertical'}
                      onChange={(e) => setEditingSkill({ ...editingSkill, videoRatio: e.target.value as any })}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-amber-300 focus:outline-none cursor-pointer"
                    >
                      <option value="vertical">Khổ dọc (9:16 - TikTok/Shorts)</option>
                      <option value="horizontal">Khổ ngang (16:9 - YouTube/Web)</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={editingSkill.videoUrl || ''}
                    onChange={(e) => setEditingSkill({ ...editingSkill, videoUrl: e.target.value })}
                    placeholder="Dán link YouTube (https://youtu.be/...), MP4 trực tiếp hoặc Vimeo..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                  {editingSkill.videoUrl && (
                    <span className="px-3 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold shrink-0 flex items-center gap-1.5">
                      <Check className="w-4 h-4" /> Có Video
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  💡 Cho phép nhập cả ảnh và link video. Trường hợp có cả 2 sẽ ưu tiên hiển thị link video linh động theo khổ dọc hoặc ngang đã chọn.
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-300 font-bold">
                    Mô Tả Chi Tiết SKILL <span className="text-slate-400 font-normal">(Hỗ trợ nhập nội dung dài, tối thiểu 5.000 từ)</span>
                  </label>
                  <span className="text-[11px] font-mono text-amber-400 bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-700">
                    {editingSkill.summary ? editingSkill.summary.trim().split(/\s+/).filter(Boolean).length : 0} từ &bull; {editingSkill.summary?.length || 0} ký tự
                  </span>
                </div>
                <textarea
                  rows={9}
                  value={editingSkill.summary}
                  onChange={(e) => setEditingSkill({ ...editingSkill, summary: e.target.value })}
                  placeholder="Nhập mô tả chi tiết công dụng, bối cảnh sử dụng, nỗi đau giải quyết, kết quả đạt được và hướng dẫn vận hành chuyên sâu cho bộ SKILL này... (Khung nhập liệu mở rộng toàn diện, hỗ trợ văn bản trên 5.000 từ mà không bị giới hạn)"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] transition-all resize-y min-h-[180px]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-300 font-bold">
                    Nội Dung Tệp SKILL.md (Prompt Markdown Chuyên Sâu)
                  </label>
                  <span className="text-[11px] font-mono text-emerald-400 bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-700">
                    {editingSkill.promptContent ? editingSkill.promptContent.trim().split(/\s+/).filter(Boolean).length : 0} từ &bull; {editingSkill.promptContent?.length || 0} ký tự
                  </span>
                </div>
                <textarea
                  rows={14}
                  value={editingSkill.promptContent}
                  onChange={(e) =>
                    setEditingSkill({ ...editingSkill, promptContent: e.target.value })
                  }
                  placeholder="# Tên Bộ SKILL...\n\n## 1. Mục tiêu và Vai trò\n...\n\n## 2. Quy trình 5 bước thực thi\n...\n\n## 3. Quy chuẩn đầu ra (Rules & Constraints)..."
                  className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-amber-200 font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] transition-all resize-y min-h-[260px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-700">
              <button
                onClick={() => setSkillModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveSkill}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 text-white text-xs font-black shadow-md shadow-orange-500/20 cursor-pointer transition-all"
              >
                Lưu Bộ SKILL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL NHẬP LIỆU CÔNG CỤ AI (MỞ RỘNG > 5000 TỪ & TẢI ẢNH MÁY TÍNH)          */}
      {/* ========================================================================= */}
      {toolModalOpen && editingTool && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 border border-slate-700 shadow-2xl relative my-4 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                <Wrench className="w-5 h-5 text-blue-400" />
                <span>{editingTool.title ? 'Chỉnh Sửa Công Cụ AI' : 'Thêm Công Cụ AI Mới'}</span>
              </h3>
              <button
                onClick={() => setToolModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5 text-xs max-h-[82vh] overflow-y-auto pr-2">
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">
                  Tên Công Cụ * (Tối đa 2 dòng hiển thị đẹp)
                </label>
                <input
                  type="text"
                  required
                  value={editingTool.title}
                  onChange={(e) => setEditingTool({ ...editingTool, title: e.target.value })}
                  placeholder="Ví dụ: AI Video Review Sản Phẩm Không Lộ Mặt"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-sm focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Nhóm Chức Năng</label>
                  <select
                    value={editingTool.group}
                    onChange={(e) => setEditingTool({ ...editingTool, group: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  >
                    {taxonomies.toolGroups.map((grp) => (
                      <option key={grp} value={grp}>
                        {grp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Giá Bán (0 nếu Miễn Phí)</label>
                  <input
                    type="number"
                    value={editingTool.price}
                    onChange={(e) =>
                      setEditingTool({ ...editingTool, price: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Ưu Đãi (Giá hoặc %)</label>
                  <input
                    type="text"
                    value={editingTool.discountText || ''}
                    onChange={(e) => setEditingTool({ ...editingTool, discountText: e.target.value })}
                    placeholder="Ví dụ: Giảm 30% hoặc Ưu đãi 50.000đ"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Link Trải Nghiệm Công Cụ (URL)</label>
                <input
                  type="text"
                  value={editingTool.toolUrl || ''}
                  onChange={(e) => setEditingTool({ ...editingTool, toolUrl: e.target.value })}
                  placeholder="https://hoclamonline.com/tools/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-mono text-xs focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                />
              </div>

              {/* Free tool Before & After */}
              {editingTool.group === 'Công cụ miễn phí' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-900/60 rounded-2xl border border-slate-700/60">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Ảnh TRƯỚC (Before URL)</label>
                    <input
                      type="text"
                      value={editingTool.beforeImage || ''}
                      onChange={(e) =>
                        setEditingTool({ ...editingTool, beforeImage: e.target.value })
                      }
                      placeholder="/images/sample-product-before.png"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Ảnh SAU (After URL)</label>
                    <input
                      type="text"
                      value={editingTool.afterImage || ''}
                      onChange={(e) =>
                        setEditingTool({ ...editingTool, afterImage: e.target.value })
                      }
                      placeholder="/images/sample-product-after.png"
                      className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                    />
                  </div>
                </div>
              )}

              {/* Thumbnail upload & preview */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Ảnh Đại Diện Thumbnail URL</label>
                <input
                  ref={toolAvatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleToolAvatarFileChange}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <button
                    type="button"
                    disabled={uploadingToolAvatar}
                    onClick={() => toolAvatarInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all shadow-2xs"
                  >
                    <Upload className="w-4 h-4 text-blue-400" />
                    <span>{uploadingToolAvatar ? 'Đang tải lên...' : 'Tải ảnh từ máy tính'}</span>
                  </button>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editingTool.thumbnail || ''}
                      onChange={(e) => setEditingTool({ ...editingTool, thumbnail: e.target.value })}
                      placeholder="Dán link ảnh hoặc tải từ máy tính..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                    />
                    {editingTool.thumbnail && (
                      <img
                        src={editingTool.thumbnail}
                        alt="Preview"
                        className="w-10 h-10 rounded-xl object-cover border border-slate-600 shrink-0 shadow-xs"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Link Video Demo / Giới Thiệu Công Cụ (Tùy chọn) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-300 font-bold flex items-center gap-2">
                    <Video className="w-4 h-4 text-blue-400" />
                    <span>Link Video Demo / Giới Thiệu Công Cụ (Tùy chọn)</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 font-medium">Khổ video:</span>
                    <select
                      value={editingTool.videoRatio || 'vertical'}
                      onChange={(e) => setEditingTool({ ...editingTool, videoRatio: e.target.value as any })}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs text-amber-300 focus:outline-none cursor-pointer"
                    >
                      <option value="vertical">Khổ dọc (9:16 - TikTok/Shorts)</option>
                      <option value="horizontal">Khổ ngang (16:9 - YouTube/Web)</option>
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <input
                    type="text"
                    value={editingTool.videoUrl || ''}
                    onChange={(e) => setEditingTool({ ...editingTool, videoUrl: e.target.value })}
                    placeholder="Dán link YouTube (https://youtu.be/...), MP4 trực tiếp hoặc Vimeo..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                  {editingTool.videoUrl && (
                    <span className="px-3 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-bold shrink-0 flex items-center gap-1.5">
                      <Check className="w-4 h-4" /> Có Video
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  💡 Cho phép nhập cả ảnh và link video. Trường hợp có cả 2 sẽ ưu tiên hiển thị link video linh động theo khổ dọc hoặc ngang đã chọn.
                </p>
              </div>

              {/* Extended Description > 5000 words */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-300 font-bold">
                    Mô Tả Chi Tiết Công Cụ <span className="text-slate-400 font-normal">(Hỗ trợ nhập nội dung dài, tối thiểu 5.000 từ)</span>
                  </label>
                  <span className="text-[11px] font-mono text-amber-400 bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-700">
                    {editingTool.shortDesc ? editingTool.shortDesc.trim().split(/\s+/).filter(Boolean).length : 0} từ &bull; {editingTool.shortDesc?.length || 0} ký tự
                  </span>
                </div>
                <textarea
                  rows={9}
                  value={editingTool.shortDesc}
                  onChange={(e) => setEditingTool({ ...editingTool, shortDesc: e.target.value })}
                  placeholder="Nhập mô tả chi tiết tính năng, hướng dẫn sử dụng, giải quyết nỗi đau, thông số kỹ thuật và các bước thực hành công cụ AI này... (Khung nhập liệu mở rộng toàn diện, hỗ trợ văn bản trên 5.000 từ mà không bị giới hạn)"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] transition-all resize-y min-h-[180px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-700">
              <button
                onClick={() => setToolModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={handleSaveTool}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 text-white text-xs font-black shadow-md shadow-orange-500/20 cursor-pointer transition-all"
              >
                Lưu Công Cụ
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL NHẬP LIỆU BÀI VIẾT BLOG CHUẨN SEO (VIDIQ & H1/H2/H3 & AI GEN)         */}
      {/* ========================================================================= */}
      {blogModalOpen && editingBlog && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 border border-slate-700 shadow-2xl relative my-4 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  <Newspaper className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-lg text-white">
                    {editingBlog.title ? 'Chỉnh Sửa Bài Viết' : 'Viết Bài Blog Mới (Chuẩn SEO)'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Tối ưu thẻ tiêu đề, từ khóa, chấm điểm SEO VidIQ và hỗ trợ văn bản trên 5.000 từ.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setBlogModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5 text-xs max-h-[82vh] overflow-y-auto pr-2">
              {/* 1. TIÊU ĐỀ BÀI VIẾT VỚI NÚT GỢI Ý TỪ KHÓA AI */}
              <div className="space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="block text-slate-300 font-bold">
                    Tiêu Đề Bài Viết <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    disabled={isGeneratingKeywords}
                    onClick={() => handleGenerateKeywordSuggestions(false)}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition-all w-fit"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isGeneratingKeywords ? 'Đang phân tích...' : '⚡ Gợi ý từ khóa SEO bằng AI'}</span>
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={editingBlog.title}
                  onChange={(e) => setEditingBlog({ ...editingBlog, title: e.target.value })}
                  placeholder="Ví dụ: Bí Quyết Giữ Chân Người Xem 3 Giây Đầu Khiến Video TikTok Đạt Triệu View Tự Nhiên..."
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-sm focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                />

                {/* HỘP KẾT QUẢ GỢI Ý TỪ KHÓA TỪ TIÊU ĐỀ & NÚT TẠO LẠI */}
                {keywordSuggestions.length > 0 && (
                  <div className="p-3.5 bg-slate-900/90 rounded-2xl border border-amber-500/40 space-y-2.5 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>Kết quả gợi ý từ khóa (Bấm để chọn):</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleGenerateKeywordSuggestions(true)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-amber-300 text-[11px] font-bold flex items-center gap-1 border border-slate-700 cursor-pointer transition-colors"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>🔄 Tạo lại gợi ý khác</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {keywordSuggestions.map((kw) => (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => {
                            setEditingBlog({ ...editingBlog, seoKeyword: kw });
                            showToast(`Đã chọn từ khóa: "${kw}"`);
                          }}
                          className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                            editingBlog.seoKeyword?.toLowerCase() === kw.toLowerCase()
                              ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm font-black'
                              : 'bg-slate-800/90 text-amber-200 border-slate-700 hover:border-amber-400/60 hover:bg-slate-750'
                          }`}
                        >
                          {editingBlog.seoKeyword?.toLowerCase() === kw.toLowerCase() ? '✓ ' : '+ '}
                          {kw}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 2. CHUYÊN MỤC & TÁC GIẢ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Chuyên Mục</label>
                  <select
                    value={editingBlog.category}
                    onChange={(e) => setEditingBlog({ ...editingBlog, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  >
                    {taxonomies.blogCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Tác Giả</label>
                  <input
                    type="text"
                    value={editingBlog.author}
                    onChange={(e) => setEditingBlog({ ...editingBlog, author: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                  />
                </div>
              </div>

              {/* 3. THANH CÔNG CỤ SOẠN THẢO: HEADING H1, H2, H3 & NÚT VIẾT BÀI CHUẨN SEO BẰNG AI */}
              <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-slate-900 rounded-2xl border border-slate-700">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[11px] text-slate-400 font-bold px-1">Chèn nhanh Heading:</span>
                  <button
                    type="button"
                    onClick={() => handleInsertHeading('#', 'Tiêu Đề Lớn H1')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] border border-slate-700 cursor-pointer"
                  >
                    + H1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertHeading('##', 'Tiêu Đề Phân Đoạn H2')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] border border-slate-700 cursor-pointer"
                  >
                    + H2
                  </button>
                  <button
                    type="button"
                    onClick={() => handleInsertHeading('###', 'Tiêu Đề Chi Tiết H3')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-bold text-[11px] border border-slate-700 cursor-pointer"
                  >
                    + H3
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingBlogAi}
                  onClick={handleGenerateBlogWithAi}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{isGeneratingBlogAi ? '⚡ AI đang viết bài...' : '⚡ Viết nội dung bằng AI'}</span>
                </button>
              </div>

              {/* 4. KHUNG NỘI DUNG BÀI VIẾT CHI TIẾT > 5000 TỪ */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-300 font-bold">
                    Nội Dung Bài Viết Chi Tiết <span className="text-slate-400 font-normal">(Hỗ trợ trên 5.000 từ chuẩn SEO)</span>
                  </label>
                  <span className="text-[11px] font-mono text-emerald-400 bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-700">
                    {editingBlog.content ? editingBlog.content.trim().split(/\s+/).filter(Boolean).length : 0} từ &bull; {editingBlog.content?.length || 0} ký tự
                  </span>
                </div>
                <textarea
                  rows={13}
                  value={editingBlog.content || ''}
                  onChange={(e) => setEditingBlog({ ...editingBlog, content: e.target.value })}
                  placeholder="Nhập nội dung bài viết theo định dạng Markdown hoặc văn bản thuần. Sử dụng các thẻ H1, H2, H3 để phân chia đề mục mạch lạc... (Khung soạn thảo mở rộng toàn diện, hỗ trợ văn bản trên 5.000 từ)"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-900 border border-slate-700 text-slate-100 text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] transition-all resize-y min-h-[280px] font-mono"
                />
              </div>

              {/* 5. ẢNH BÌA ĐẠI DIỆN VỚI TÙY CHỌN TẢI TỪ MÁY TÍNH */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Ảnh Bìa Đại Diện (Thumbnail URL)</label>
                <input
                  ref={blogCoverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBlogCoverFileChange}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <button
                    type="button"
                    disabled={uploadingBlogCover}
                    onClick={() => blogCoverInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all shadow-2xs"
                  >
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>{uploadingBlogCover ? 'Đang tải lên...' : 'Tải ảnh từ máy tính'}</span>
                  </button>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editingBlog.thumbnail}
                      onChange={(e) => setEditingBlog({ ...editingBlog, thumbnail: e.target.value })}
                      placeholder="Dán link ảnh bìa hoặc tải từ máy tính..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] outline-none"
                    />
                    {editingBlog.thumbnail && (
                      <img
                        src={editingBlog.thumbnail}
                        alt="Preview"
                        className="w-10 h-10 rounded-xl object-cover border border-slate-600 shrink-0 shadow-xs"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* 6. TÓM TẮT BÀI VIẾT (EXCERPT) & HASHTAGS */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Tóm Tắt Bài Viết (Excerpt / Meta Description)</label>
                <textarea
                  rows={2}
                  value={editingBlog.excerpt}
                  onChange={(e) => setEditingBlog({ ...editingBlog, excerpt: e.target.value })}
                  placeholder="Mô tả ngắn 1-2 câu tóm tắt nội dung bài viết phục vụ hiển thị trên Google và mạng xã hội..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:ring-2 focus:ring-[#FF914D] outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Hashtags</label>
                <input
                  type="text"
                  value={editingBlog.tags}
                  onChange={(e) => setEditingBlog({ ...editingBlog, tags: e.target.value })}
                  placeholder="#AffiliateMarketing, #lamvideoai, #editvideotudong"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 font-mono text-xs focus:ring-2 focus:ring-[#FF914D] outline-none"
                />
              </div>

              {/* ================================================================= */}
              {/* MỤC SỐ 1 (ĐƯA XUỐNG DƯỚI CÙNG): TỪ KHÓA SEO CHÍNH & GỢI Ý HOT    */}
              {/* ================================================================= */}
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-amber-500/30 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <label className="text-amber-400 font-bold flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Mục 1: Từ Khóa SEO Chính (Focus Keyword)</span>
                  </label>
                  <span className="text-[10px] text-slate-400">Dùng để chấm điểm chuẩn SEO tự động với VidIQ</span>
                </div>
                <input
                  type="text"
                  value={editingBlog.seoKeyword || ''}
                  onChange={(e) => setEditingBlog({ ...editingBlog, seoKeyword: e.target.value })}
                  placeholder="Ví dụ: video TikTok triệu view, làm video ai, tiếp thị liên kết..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-bold text-xs focus:ring-2 focus:ring-amber-400 outline-none"
                />
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] text-slate-400 font-medium">Gợi ý từ khóa hot:</span>
                  {[
                    'Video TikTok triệu view',
                    'Làm video AI',
                    'Tiếp thị liên kết',
                    'Tự động hóa',
                    'CapCut giỏ hàng',
                    'Prompt ChatGPT',
                  ].map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => setEditingBlog({ ...editingBlog, seoKeyword: kw })}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-amber-300 border border-slate-700/80 cursor-pointer transition-colors"
                    >
                      +{kw}
                    </button>
                  ))}
                </div>
              </div>

              {/* ================================================================= */}
              {/* MỤC SỐ 2 (ĐƯA XUỐNG DƯỚI CÙNG): BẢNG CHẤM ĐIỂM SEO VIDIQ / RANKMATH */}
              {/* ================================================================= */}
              {(() => {
                const seo = calculateSeoScore(editingBlog);
                return (
                  <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-700 space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-teal-400" />
                        <span className="font-extrabold text-white text-xs">
                          Mục 2: Thang Điểm SEO VidIQ / RankMath:
                        </span>
                        <span
                          className={`font-mono font-black text-sm px-2.5 py-0.5 rounded-lg ${
                            seo.score >= 70
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                              : seo.score >= 40
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                          }`}
                        >
                          {seo.score} / 100 Điểm
                        </span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-400">
                        {seo.wordCount} từ trong bài &bull; Đánh giá: {seo.score >= 80 ? 'Xuất sắc' : seo.score >= 50 ? 'Khá' : 'Cần tối ưu'}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          seo.score >= 70
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                            : seo.score >= 40
                            ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                            : 'bg-gradient-to-r from-rose-600 to-rose-400'
                        }`}
                        style={{ width: `${seo.score}%` }}
                      />
                    </div>

                    {/* Checklist items */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {seo.checks.map((chk, idx) => (
                        <div
                          key={idx}
                          className={`flex items-center gap-2 text-[11px] p-2 rounded-xl border ${
                            chk.pass
                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 font-medium'
                              : 'bg-slate-800/80 text-slate-400 border-slate-700/60'
                          }`}
                        >
                          {chk.pass ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          )}
                          <span className="truncate">{chk.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-700">
              <button
                onClick={() => setBlogModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  try {
                    const existing = blogPosts.findIndex((b) => b.id === editingBlog.id || (editingBlog.db_id && b.db_id === editingBlog.db_id));
                    const method = existing >= 0 ? 'PATCH' : 'POST';
                    const res = await fetch('/api/admin/posts', {
                      method,
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(editingBlog),
                    });
                    const resData = await res.json();
                    if (res.ok && resData.success && resData.post) {
                      let nextBlogPosts: any[] = [];
                      if (existing >= 0) {
                        const updated = [...blogPosts];
                        updated[existing] = resData.post;
                        setBlogPosts(updated);
                        nextBlogPosts = updated;
                      } else {
                        const updated = [resData.post, ...blogPosts];
                        setBlogPosts(updated);
                        nextBlogPosts = updated;
                      }
                      try {
                        window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: { blogPosts: nextBlogPosts } }));
                      } catch {}
                      setBlogModalOpen(false);
                      showToast('Đã lưu bài viết vào CSDL Supabase thành công!');
                    } else {
                      showToast('❌ ' + (resData?.error || 'Lỗi lưu bài viết'));
                    }
                  } catch (err: any) {
                    showToast('❌ ' + (err?.message || 'Lỗi kết nối'));
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white text-xs font-black shadow-md cursor-pointer transition-all"
              >
                Lưu Bài Viết
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL NHẬP LIỆU EBOOK (SÁCH SỐ & CẨM NANG AI)                              */}
      {/* ========================================================================= */}
      {ebookModalOpen && editingEbook && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-5xl w-full p-6 sm:p-8 border border-slate-700 shadow-2xl relative my-4 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                <span>{editingEbook.title ? 'Chỉnh Sửa Ebook' : 'Thêm Ebook Mới'}</span>
              </h3>
              <button
                onClick={() => setEbookModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-5 text-xs max-h-[82vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Số Hiệu Ebook</label>
                  <input
                    type="text"
                    value={editingEbook.num}
                    onChange={(e) => setEditingEbook({ ...editingEbook, num: e.target.value })}
                    placeholder="01, 02..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold focus:ring-2 focus:ring-[#FF914D] outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-300 font-bold mb-1.5">Loại Ebook</label>
                  <select
                    value={editingEbook.category}
                    onChange={(e) => setEditingEbook({ ...editingEbook, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold focus:ring-2 focus:ring-[#FF914D] outline-none"
                  >
                    {taxonomies.ebookCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Tên Ebook / Cẩm Nang *</label>
                <input
                  type="text"
                  required
                  value={editingEbook.title}
                  onChange={(e) => setEditingEbook({ ...editingEbook, title: e.target.value })}
                  placeholder="Ví dụ: Bí Kíp 100+ Prompt AI Viết Kịch Bản Triệu View"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold text-sm focus:ring-2 focus:ring-[#FF914D] outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Giá Bán Lẻ (đ)</label>
                  <input
                    type="number"
                    value={editingEbook.price !== undefined && editingEbook.price !== null ? editingEbook.price : 0}
                    onChange={(e) => {
                      const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                      setEditingEbook({ ...editingEbook, price: isNaN(val) ? 0 : val });
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold focus:ring-2 focus:ring-[#FF914D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Giá Gốc (đ)</label>
                  <input
                    type="number"
                    value={editingEbook.originalPrice}
                    onChange={(e) =>
                      setEditingEbook({ ...editingEbook, originalPrice: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Tác Giả</label>
                  <input
                    type="text"
                    value={editingEbook.author || ''}
                    onChange={(e) => setEditingEbook({ ...editingEbook, author: e.target.value })}
                    placeholder="Huệ Nguyễn"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1.5">Số Trang</label>
                  <input
                    type="number"
                    value={editingEbook.pages || 100}
                    onChange={(e) =>
                      setEditingEbook({ ...editingEbook, pages: parseInt(e.target.value) || 1 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Link Đọc Trực Tuyến / Tải PDF (Google Drive)</label>
                <input
                  type="text"
                  value={editingEbook.pdfUrl || ''}
                  onChange={(e) => setEditingEbook({ ...editingEbook, pdfUrl: e.target.value })}
                  placeholder="https://drive.google.com/..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-300 font-mono text-xs focus:ring-2 focus:ring-[#FF914D] outline-none"
                />
              </div>

              {/* Ảnh bìa Ebook */}
              <div>
                <label className="block text-slate-300 font-bold mb-1.5">Ảnh Bìa Ebook (Thumbnail)</label>
                <input
                  ref={ebookAvatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleEbookAvatarFileChange}
                  className="hidden"
                />
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                  <button
                    type="button"
                    disabled={uploadingEbookAvatar}
                    onClick={() => ebookAvatarInputRef.current?.click()}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 font-bold flex items-center justify-center gap-2 shrink-0 cursor-pointer transition-all shadow-2xs"
                  >
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>{uploadingEbookAvatar ? 'Đang tải lên...' : 'Tải ảnh từ máy tính'}</span>
                  </button>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="text"
                      value={editingEbook.thumbnail}
                      onChange={(e) => setEditingEbook({ ...editingEbook, thumbnail: e.target.value })}
                      placeholder="Dán link ảnh bìa hoặc tải từ máy tính..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs focus:ring-2 focus:ring-[#FF914D] outline-none"
                    />
                    {editingEbook.thumbnail && (
                      <img
                        src={editingEbook.thumbnail}
                        alt="Preview"
                        className="w-10 h-10 rounded-xl object-cover border border-slate-600 shrink-0 shadow-xs"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Mô tả chi tiết Ebook > 5000 từ */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-slate-300 font-bold">
                    Mô Tả Chi Tiết Ebook <span className="text-slate-400 font-normal">(Hỗ trợ trên 5.000 từ)</span>
                  </label>
                  <span className="text-[11px] font-mono text-amber-400 bg-slate-800 px-2.5 py-0.5 rounded-md border border-slate-700">
                    {editingEbook.description ? editingEbook.description.trim().split(/\s+/).filter(Boolean).length : 0} từ &bull; {editingEbook.description?.length || 0} ký tự
                  </span>
                </div>
                <textarea
                  rows={9}
                  value={editingEbook.description}
                  onChange={(e) => setEditingEbook({ ...editingEbook, description: e.target.value })}
                  placeholder="Nhập nội dung giới thiệu chi tiết, mục lục sách, giá trị nhận được và đối tượng phù hợp... (Khung nhập liệu mở rộng toàn diện, hỗ trợ văn bản trên 5.000 từ mà không bị giới hạn)"
                  className="w-full px-4 py-3 rounded-2xl bg-slate-800 border border-slate-700 text-white text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#FF914D] focus:border-[#FF914D] transition-all resize-y min-h-[180px]"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-700">
              <button
                onClick={() => setEbookModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={async () => {
                  try {
                    const existing = ebooks.findIndex((e) => e.id === editingEbook.id || (editingEbook.db_id && e.db_id === editingEbook.db_id));
                    const method = existing >= 0 ? 'PATCH' : 'POST';
                    const res = await fetch('/api/admin/ebooks', {
                      method,
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(editingEbook),
                    });
                    const resData = await res.json();
                    if (res.ok && resData.success && resData.ebook) {
                      const mergedEbook = {
                        ...editingEbook,
                        ...resData.ebook,
                        price: editingEbook.price,
                        originalPrice: editingEbook.originalPrice,
                      };
                      let updated: any[];
                      if (existing >= 0) {
                        updated = [...ebooks];
                        updated[existing] = mergedEbook;
                      } else {
                        updated = [mergedEbook, ...ebooks];
                      }
                      setEbooks(updated);

                      // Đồng bộ localStorage & broadcast event
                      try {
                        const currentSaved = localStorage.getItem('hoclamonline_admin_data_v1');
                        const parsed = currentSaved ? JSON.parse(currentSaved) : {};
                        parsed.ebooks = updated;
                        localStorage.setItem('hoclamonline_admin_data_v1', JSON.stringify(parsed));
                        if (typeof window !== 'undefined') {
                          window.dispatchEvent(new CustomEvent('hoclamonline_admin_data_updated', { detail: parsed }));
                        }
                      } catch {}

                      setEbookModalOpen(false);
                      showToast('Đã lưu Ebook thành công!');
                    } else {
                      showToast('❌ ' + (resData?.error || 'Lỗi lưu Ebook'));
                    }
                  } catch (err: any) {
                    showToast('❌ ' + (err?.message || 'Lỗi kết nối'));
                  }
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 text-white text-xs font-black shadow-md shadow-orange-500/20 cursor-pointer transition-all"
              >
                Lưu Ebook
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL TẠO ĐƠN HÀNG THỦ CÔNG                                               */}
      {/* ========================================================================= */}
      {orderModalOpen && editingOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 border border-slate-700 shadow-2xl relative my-4 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-rose-400" />
                <span>Tạo Đơn Hàng Mới Thủ Công</span>
              </h3>
              <button
                onClick={() => setOrderModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs max-h-[75vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Mã Đơn Hàng</label>
                  <input
                    type="text"
                    value={editingOrder.code}
                    onChange={(e) => setEditingOrder({ ...editingOrder, code: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Tên Khách Hàng / Học Viên *</label>
                  <input
                    type="text"
                    required
                    value={editingOrder.name}
                    onChange={(e) => setEditingOrder({ ...editingOrder, name: e.target.value })}
                    placeholder="Nguyễn Văn A..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Email Nhận Quyền *</label>
                  <input
                    type="email"
                    required
                    value={editingOrder.email}
                    onChange={(e) => setEditingOrder({ ...editingOrder, email: e.target.value })}
                    placeholder="hocvien@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Số Điện Thoại</label>
                  <input
                    type="text"
                    value={editingOrder.phone}
                    onChange={(e) => setEditingOrder({ ...editingOrder, phone: e.target.value })}
                    placeholder="0988123456"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Chọn Sản Phẩm Mua *</label>
                <select
                  value={editingOrder.product}
                  onChange={(e) => setEditingOrder({ ...editingOrder, product: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                >
                  <optgroup label="Khóa Học">
                    {courses.map((c) => (
                      <option key={c.id} value={c.title}>
                        {c.title} ({c.price.toLocaleString('vi-VN')} đ)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Kho SKILL">
                    {skills.map((s) => (
                      <option key={s.id} value={`Bộ SKILL: ${s.title}`}>
                        SKILL: {s.title} ({s.price.toLocaleString('vi-VN')} đ)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Kho Ebook">
                    {ebooks.map((eb) => (
                      <option key={eb.id} value={`Ebook: ${eb.title}`}>
                        Ebook: {eb.title} ({eb.price.toLocaleString('vi-VN')} đ)
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Công Cụ AI">
                    {tools.map((t) => (
                      <option key={t.id} value={`Công cụ: ${t.title}`}>
                        Tool: {t.title} ({t.price.toLocaleString('vi-VN')} đ)
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Số Tiền Thanh Toán (đ) *</label>
                  <input
                    type="number"
                    value={editingOrder.amount}
                    onChange={(e) =>
                      setEditingOrder({ ...editingOrder, amount: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-emerald-400 font-mono font-black text-sm"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Trạng Thái Thanh Toán</label>
                  <select
                    value={editingOrder.status}
                    onChange={(e) => setEditingOrder({ ...editingOrder, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                  >
                    <option value="paid">Đã thanh toán (VietQR / CK)</option>
                    <option value="pending">Chờ đối soát</option>
                    <option value="unpaid">Chưa thanh toán</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="driveCheck"
                  checked={editingOrder.driveGranted}
                  onChange={(e) =>
                    setEditingOrder({ ...editingOrder, driveGranted: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-400"
                />
                <label htmlFor="driveCheck" className="text-white font-bold text-xs cursor-pointer">
                  Kích hoạt quyền học / Cấp link Google Drive ngay cho học viên
                </label>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Ghi Chú Đơn Hàng</label>
                <textarea
                  rows={2}
                  value={editingOrder.note || ''}
                  onChange={(e) => setEditingOrder({ ...editingOrder, note: e.target.value })}
                  placeholder="Ghi chú nội bộ về giao dịch này..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-700">
              <button
                onClick={() => setOrderModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  setOrders([editingOrder, ...orders]);
                  setOrderModalOpen(false);
                  showToast('Đã tạo đơn hàng mới thành công!');
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white text-xs font-black shadow-md cursor-pointer"
              >
                Lưu Đơn Hàng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL TẠO MÃ ƯU ĐÃI (CHUẨN THEO ẢNH THAM CHIẾU MEDIA_1794722989126)        */}
      {/* ========================================================================= */}
      {couponModalOpen && editingCoupon && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 border border-slate-700 shadow-2xl relative my-4 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-700">
              <h3 className="font-black text-lg text-white flex items-center gap-2">
                <Tag className="w-5 h-5 text-blue-400" />
                <span>{editingCoupon.code ? 'Chỉnh Sửa Mã Ưu Đãi' : 'Tạo mã ưu đãi mới'}</span>
              </h3>
              <button
                onClick={() => setCouponModalOpen(false)}
                className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white cursor-pointer transition-colors"
                title="Đóng"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 text-xs max-h-[78vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Mã ưu đãi (viết hoa) *</label>
                  <input
                    type="text"
                    required
                    value={editingCoupon.code}
                    onChange={(e) =>
                      setEditingCoupon({ ...editingCoupon, code: e.target.value.toUpperCase() })
                    }
                    placeholder="GVCN20"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-black uppercase text-sm focus:ring-2 focus:ring-[#FF914D] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Tên / Ghi chú nội bộ</label>
                  <input
                    type="text"
                    value={editingCoupon.name || ''}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, name: e.target.value })}
                    placeholder="Mã khai giảng tháng 9"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Loại ưu đãi</label>
                  <select
                    value={editingCoupon.discountType}
                    onChange={(e) =>
                      setEditingCoupon({ ...editingCoupon, discountType: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold focus:ring-2 focus:ring-[#FF914D] outline-none"
                  >
                    <option value="percentage">Giảm theo phần trăm (%)</option>
                    <option value="fixed">Giảm theo số tiền (đ)</option>
                    <option value="free">Miễn phí 100%</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    {editingCoupon.discountType === 'percentage'
                      ? 'Phần trăm giảm (1% - 100%) *'
                      : 'Số tiền giảm (đ) *'}
                  </label>
                  <input
                    type="number"
                    value={editingCoupon.discountValue}
                    onChange={(e) =>
                      setEditingCoupon({
                        ...editingCoupon,
                        discountValue: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="10"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-amber-400 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">Phạm vi áp dụng</label>
                <select
                  value={editingCoupon.scopeType}
                  onChange={(e) => setEditingCoupon({ ...editingCoupon, scopeType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-bold"
                >
                  <option value="all">Áp dụng cho tất cả khóa học</option>
                  <option value="skills">Áp dụng cho SKILL &amp; Ebook</option>
                  <option value="specific_courses">Áp dụng cho khóa học cụ thể</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Ngày bắt đầu (tuỳ chọn)</label>
                  <input
                    type="datetime-local"
                    value={editingCoupon.startDate || ''}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, startDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Ngày hết hạn (tuỳ chọn)</label>
                  <input
                    type="datetime-local"
                    value={editingCoupon.endDate || ''}
                    onChange={(e) => setEditingCoupon({ ...editingCoupon, endDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    Tổng lượt dùng tối đa (để trống = không giới hạn)
                  </label>
                  <input
                    type="number"
                    value={editingCoupon.maxUses || ''}
                    onChange={(e) =>
                      setEditingCoupon({
                        ...editingCoupon,
                        maxUses: e.target.value ? parseInt(e.target.value) : null,
                      })
                    }
                    placeholder="100"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-bold mb-1">Giới hạn lượt dùng/mỗi tài khoản</label>
                  <input
                    type="number"
                    value={editingCoupon.maxUsesPerUser || 1}
                    onChange={(e) =>
                      setEditingCoupon({
                        ...editingCoupon,
                        maxUsesPerUser: parseInt(e.target.value) || 1,
                      })
                    }
                    placeholder="1"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="activateNow"
                  checked={editingCoupon.isActive}
                  onChange={(e) =>
                    setEditingCoupon({ ...editingCoupon, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded text-blue-500 focus:ring-blue-400"
                />
                <label htmlFor="activateNow" className="text-white font-bold text-xs cursor-pointer">
                  Kích hoạt mã ngay sau khi tạo
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-700">
              <button
                onClick={() => setCouponModalOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={() => {
                  const existing = couponsList.findIndex((c) => c.id === editingCoupon.id);
                  if (existing >= 0) {
                    const updated = [...couponsList];
                    updated[existing] = editingCoupon;
                    setCouponsList(updated);
                  } else {
                    setCouponsList([editingCoupon, ...couponsList]);
                  }
                  setCouponModalOpen(false);
                  showToast('Đã lưu mã ưu đãi thành công!');
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 text-white text-xs font-black shadow-md cursor-pointer"
              >
                {editingCoupon.id && couponsList.some((c) => c.id === editingCoupon.id)
                  ? 'Lưu thay đổi'
                  : 'Tạo mã mới'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL THÊM TÀI KHOẢN MỚI & GÁN VAI TRÒ                                    */}
      {/* ========================================================================= */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
          <div className="bg-[#1E293B] text-white rounded-3xl max-w-lg w-full p-6 border border-slate-700 shadow-2xl relative my-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-700">
              <h3 className="font-black text-base text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" />
                <span>Thêm Tài Khoản Mới &amp; Phân Vai Trò</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-400 font-bold mb-1">Họ và tên người dùng *</label>
                <input
                  type="text"
                  required
                  value={newUserForm.fullName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, fullName: e.target.value })}
                  placeholder="Ví dụ: Nguyễn Văn An"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1">Email đăng nhập *</label>
                <input
                  type="email"
                  required
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="nguyenvanan@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Mật khẩu khởi tạo</label>
                  <input
                    type="password"
                    value={newUserForm.password}
                    onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                    placeholder="Mặc định: HocLamOnline2026!"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-bold mb-1">Số điện thoại / Zalo</label>
                  <input
                    type="tel"
                    value={newUserForm.phone}
                    onChange={(e) => setNewUserForm({ ...newUserForm, phone: e.target.value })}
                    placeholder="0975 949 538"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#FF914D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-bold mb-1.5">Vai trò phân bổ *</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value as any })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#FF914D] cursor-pointer"
                >
                  <option value="member">Thành viên (member) - Khách hàng mua khóa học/tài nguyên (Không vào CMS)</option>
                  <option value="admin">Quản trị hệ thống (admin) - Toàn quyền tất cả tính năng CMS</option>
                  <option value="writer">Viết nội dung (writer) - Chỉ vào thấy chức năng đăng bài</option>
                  <option value="approver">Phê duyệt nội dung (approver) - Thấy chức năng đăng bài, duyệt &amp; publish</option>
                </select>
                <div className="mt-2 p-2.5 rounded-xl bg-slate-800/80 border border-slate-700 text-[11px] text-slate-400">
                  {newUserForm.role === 'admin' && '👑 Quản trị hệ thống: Quản lý khóa học, đơn hàng, người dùng, cài đặt website.'}
                  {newUserForm.role === 'approver' && '🔍 Phê duyệt nội dung: Chỉ thấy phân hệ Blog để soạn bài, duyệt bài và publish lên website.'}
                  {newUserForm.role === 'writer' && '✍️ Viết nội dung: Chỉ thấy phân hệ Blog để soạn bài mới và lưu bản nháp.'}
                  {newUserForm.role === 'member' && '🎓 Thành viên: Mua hàng và học trực tuyến, không có quyền truy cập trang quản trị.'}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#FF914D] to-[#C45050] hover:brightness-110 text-white text-xs font-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tạo Tài Khoản &amp; Lưu</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
