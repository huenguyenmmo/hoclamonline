-- ==============================================================================
-- HỌC LÀM ONLINE (hoclamonline.com) - SUPABASE PRODUCTION DATABASE SCHEMA V2.1
-- Nền tảng: Khóa Học Online, SKILL AI Thực Chiến, Công Cụ AI, Ebook, Tin Tức & CMS
-- Chuẩn hóa: Toàn vẹn dữ liệu, Ràng buộc khóa ngoại, RLS Security, Seed Data hoàn chỉnh
-- ==============================================================================

-- 1. BẬT TIỆN ÍCH MỞ RỘNG (EXTENSIONS)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ==============================================================================
-- 2. DỌN DẸP BẢNG CŨ (NẾU CÓ) ĐỂ TẠO MỚI 100% CHUẨN XÁC VÀ ĐỒNG BỘ
-- ==============================================================================
DROP TABLE IF EXISTS public.order_items CASCADE;
DROP TABLE IF EXISTS public.course_enrollments CASCADE;
DROP TABLE IF EXISTS public.orders CASCADE;
DROP TABLE IF EXISTS public.course_lessons CASCADE;
DROP TABLE IF EXISTS public.course_chapters CASCADE;
DROP TABLE IF EXISTS public.courses CASCADE;
DROP TABLE IF EXISTS public.ai_tools CASCADE;
DROP TABLE IF EXISTS public.ai_skills CASCADE;
DROP TABLE IF EXISTS public.ebooks CASCADE;
DROP TABLE IF EXISTS public.blog_posts CASCADE;
DROP TABLE IF EXISTS public.coupons CASCADE;
DROP TABLE IF EXISTS public.site_settings CASCADE;
DROP TABLE IF EXISTS public.sound_effects CASCADE;
DROP TABLE IF EXISTS public.instructors CASCADE;
DROP TABLE IF EXISTS public.profiles CASCADE;

-- ==============================================================================
-- 3. HÀM DÙNG CHUNG: CẬP NHẬT THỜI GIAN & PHÂN QUYỀN ADMIN
-- ==============================================================================
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
      AND profiles.role IN ('admin', 'super_admin')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- ==============================================================================
-- 4. TẠO TẤT CẢ 15 BẢNG DỮ LIỆU CHUẨN XÁC
-- ==============================================================================

-- 4.1 HỌC VIÊN & QUẢN TRỊ VIÊN (PROFILES)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  phone_number TEXT,
  avatar_url TEXT DEFAULT '/images/hue-nguyen-portrait.jpg',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'student', 'instructor', 'staff', 'admin', 'super_admin')),
  bio TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4.2 GIẢNG VIÊN & CHUYÊN GIA (INSTRUCTORS)
CREATE TABLE public.instructors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT,
  bio TEXT,
  avatar_url TEXT DEFAULT '/images/hue-nguyen-portrait.jpg',
  email TEXT,
  phone TEXT,
  social_links JSONB DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4.3 KHÓA HỌC CHÍNH THỨC (COURSES)
CREATE TABLE public.courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instructor_id UUID REFERENCES public.instructors(id) ON DELETE SET NULL,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  tagline TEXT,
  description TEXT,
  badge TEXT DEFAULT 'BÁN CHẠY NHẤT',
  category TEXT DEFAULT 'AI Thực Chiến',
  thumbnail_url TEXT NOT NULL DEFAULT '/images/slide-ai-video-creator.jpg',
  price NUMERIC(12, 0) NOT NULL DEFAULT 0,
  original_price NUMERIC(12, 0) NOT NULL DEFAULT 0,
  level TEXT DEFAULT 'Thực chiến',
  duration_text TEXT DEFAULT '12 giờ học',
  is_published BOOLEAN NOT NULL DEFAULT true,
  view_count INT NOT NULL DEFAULT 0,
  highlights JSONB DEFAULT '[]'::jsonb,
  drive_folder_url TEXT DEFAULT 'https://drive.google.com',
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 4.4 CHƯƠNG MỤC KHÓA HỌC (COURSE CHAPTERS)
CREATE TABLE public.course_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.5 BÀI GIẢNG CHI TIẾT (COURSE LESSONS)
CREATE TABLE public.course_lessons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES public.course_chapters(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  youtube_url TEXT,
  duration TEXT DEFAULT '00:10:00',
  is_free_preview BOOLEAN DEFAULT false,
  sort_order INT NOT NULL DEFAULT 0,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.6 MÃ GIẢM GIÁ & VOUCHER (COUPONS)
CREATE TABLE public.coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name_note TEXT,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed', 'free')),
  discount_value NUMERIC(12, 0) NOT NULL DEFAULT 0,
  discount_percent NUMERIC(5, 2) DEFAULT 0,
  scope TEXT NOT NULL DEFAULT 'all' CHECK (scope IN ('all', 'specific_courses', 'skills', 'tools')),
  scope_type TEXT NOT NULL DEFAULT 'all',
  applicable_course_ids TEXT[] DEFAULT '{}',
  min_order_value NUMERIC(12, 0) DEFAULT 0,
  max_usage INT,
  max_uses INT,
  times_used INT NOT NULL DEFAULT 0,
  used_count INT NOT NULL DEFAULT 0,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.7 ĐƠN HÀNG (ORDERS)
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code BIGINT UNIQUE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  buyer_name TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  buyer_phone TEXT,
  subtotal NUMERIC(12, 0) NOT NULL DEFAULT 0,
  discount_amount NUMERIC(12, 0) NOT NULL DEFAULT 0,
  total_amount NUMERIC(12, 0) NOT NULL DEFAULT 0,
  coupon_id UUID REFERENCES public.coupons(id) ON DELETE SET NULL,
  coupon_code TEXT,
  payment_method TEXT NOT NULL DEFAULT 'vietqr',
  payment_gateway TEXT NOT NULL DEFAULT 'vietqr',
  payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'refunded', 'cancelled')),
  activation_status TEXT NOT NULL DEFAULT 'pending' CHECK (activation_status IN ('pending', 'granted', 'revoked')),
  completion_source TEXT DEFAULT 'payment',
  transaction_id TEXT,
  sepay_transaction_id TEXT,
  bank_name TEXT DEFAULT 'VietinBank',
  bank_account TEXT DEFAULT '102874136979',
  notes TEXT,
  paid_at TIMESTAMPTZ,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.8 CHI TIẾT SẢN PHẨM TRONG ĐƠN HÀNG (ORDER ITEMS)
CREATE TABLE public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  item_type TEXT DEFAULT 'course',
  product_type TEXT DEFAULT 'course',
  item_id UUID,
  product_id TEXT,
  item_title TEXT,
  product_title TEXT,
  unit_price NUMERIC(12, 0) NOT NULL DEFAULT 0,
  price NUMERIC(12, 0) NOT NULL DEFAULT 0,
  quantity INT NOT NULL DEFAULT 1,
  subtotal NUMERIC(12, 0) NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.9 QUYỀN TRUY CẬP KHÓA HỌC CỦA HỌC VIÊN (COURSE ENROLLMENTS)
CREATE TABLE public.course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  enrolled_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  expires_at TIMESTAMPTZ,
  drive_link TEXT DEFAULT 'https://drive.google.com',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked')),
  UNIQUE (user_id, course_id)
);

-- 4.10 BẢNG PHÂN QUYỀN SẢN PHẨM SỐ (USER ENTITLEMENTS)
CREATE TABLE public.user_entitlements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_type TEXT NOT NULL CHECK (product_type IN ('course', 'resource', 'ai_tool', 'ebook', 'skill')),
  product_id TEXT NOT NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  UNIQUE (user_id, product_type, product_id)
);

-- 4.11 KHO SKILL THỰC CHIẾN (AI SKILLS)
CREATE TABLE public.ai_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  category TEXT NOT NULL,
  category_id TEXT NOT NULL,
  badge TEXT DEFAULT 'HOT',
  rating NUMERIC(3, 2) DEFAULT 5.0,
  downloads INT DEFAULT 0,
  likes INT DEFAULT 0,
  icon_name TEXT DEFAULT 'Sparkles',
  description TEXT,
  short_description TEXT,
  guide_markdown TEXT,
  preview_video_url TEXT,
  download_url TEXT DEFAULT 'https://drive.google.com',
  sort_order INT DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.12 BỘ CÔNG CỤ AI ĐỘC QUYỀN (AI TOOLS)
CREATE TABLE public.ai_tools (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE,
  title TEXT NOT NULL,
  description TEXT,
  price NUMERIC(12, 0) DEFAULT 0,
  is_free BOOLEAN DEFAULT true,
  is_exclusive BOOLEAN DEFAULT false,
  badge TEXT,
  icon_name TEXT DEFAULT 'Wand2',
  url_path TEXT,
  tool_type TEXT DEFAULT 'internal',
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.13 KHO TÀI LIỆU SỐ & SÁCH ĐIỆN TỬ (EBOOKS)
CREATE TABLE public.ebooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  author TEXT DEFAULT 'Huệ Nguyễn',
  description TEXT,
  cover_url TEXT NOT NULL DEFAULT '/images/skill-char-video.jpg',
  download_url TEXT NOT NULL DEFAULT 'https://drive.google.com',
  file_size TEXT DEFAULT '15 MB',
  page_count INT DEFAULT 50,
  category TEXT DEFAULT 'Tài Liệu AI',
  is_published BOOLEAN DEFAULT true,
  downloads_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.14 BÀI VIẾT BLOG & KIẾN THỨC (BLOG POSTS)
CREATE TABLE public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  summary TEXT,
  content TEXT,
  cover_image TEXT DEFAULT '/images/blog-sales-funnel-vietqr.jpg',
  author_id UUID REFERENCES public.instructors(id) ON DELETE SET NULL,
  author_name TEXT DEFAULT 'Huệ Nguyễn',
  author_avatar TEXT DEFAULT '/images/hue-nguyen-portrait.jpg',
  category TEXT DEFAULT 'Kiến thức AI',
  tags TEXT[] DEFAULT '{}',
  view_count INT DEFAULT 0,
  is_published BOOLEAN DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.15 CẤU HÌNH WEBSITE CMS (SITE SETTINGS)
CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 4.16 KHO HIỆU ỨNG ÂM THANH (SOUND EFFECTS)
CREATE TABLE public.sound_effects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  duration TEXT,
  file_url TEXT NOT NULL,
  plays_count INT DEFAULT 0,
  downloads_count INT DEFAULT 0,
  is_pro BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- ==============================================================================
-- 5. BẬT BẢO MẬT ROW LEVEL SECURITY (RLS) VÀ THIẾT LẬP CHÍNH SÁCH
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_chapters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_tools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ebooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sound_effects ENABLE ROW LEVEL SECURITY;

-- POLICIES CHO PROFILES
CREATE POLICY "Public profiles are viewable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admin full manage profiles" ON public.profiles FOR ALL USING (public.is_admin());

-- POLICIES CHO INSTRUCTORS
CREATE POLICY "Instructors are viewable by everyone" ON public.instructors FOR SELECT USING (true);
CREATE POLICY "Admin manage instructors" ON public.instructors FOR ALL USING (public.is_admin());

-- POLICIES CHO COURSES
CREATE POLICY "Published courses are viewable by everyone" ON public.courses FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admin manage courses" ON public.courses FOR ALL USING (public.is_admin());

-- POLICIES CHO CHAPTERS & LESSONS
CREATE POLICY "Chapters viewable by everyone" ON public.course_chapters FOR SELECT USING (true);
CREATE POLICY "Admin manage chapters" ON public.course_chapters FOR ALL USING (public.is_admin());

CREATE POLICY "Lessons preview viewable by everyone" ON public.course_lessons FOR SELECT
  USING (
    is_free_preview = true
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.course_enrollments
      WHERE course_enrollments.course_id = course_lessons.course_id
        AND course_enrollments.user_id = auth.uid()
        AND course_enrollments.status = 'active'
    )
  );
CREATE POLICY "Admin manage lessons" ON public.course_lessons FOR ALL USING (public.is_admin());

-- POLICIES CHO ENROLLMENTS & ENTITLEMENTS
CREATE POLICY "Users view own enrollments" ON public.course_enrollments FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin manage enrollments" ON public.course_enrollments FOR ALL USING (public.is_admin());

CREATE POLICY "Users view own entitlements" ON public.user_entitlements FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admin manage entitlements" ON public.user_entitlements FOR ALL USING (public.is_admin());

-- POLICIES CHO SKILLS, TOOLS, EBOOKS, BLOGS, SOUND EFFECTS
CREATE POLICY "Published skills viewable by everyone" ON public.ai_skills FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admin manage skills" ON public.ai_skills FOR ALL USING (public.is_admin());

CREATE POLICY "Tools viewable by everyone" ON public.ai_tools FOR SELECT USING (true);
CREATE POLICY "Admin manage tools" ON public.ai_tools FOR ALL USING (public.is_admin());

CREATE POLICY "Published ebooks viewable by everyone" ON public.ebooks FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admin manage ebooks" ON public.ebooks FOR ALL USING (public.is_admin());

CREATE POLICY "Published blog posts viewable by everyone" ON public.blog_posts FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admin manage blog posts" ON public.blog_posts FOR ALL USING (public.is_admin());

CREATE POLICY "Sound effects viewable by everyone" ON public.sound_effects FOR SELECT USING (true);
CREATE POLICY "Admin manage sound effects" ON public.sound_effects FOR ALL USING (public.is_admin());

CREATE POLICY "Site settings viewable by everyone" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admin manage site settings" ON public.site_settings FOR ALL USING (public.is_admin());

-- POLICIES CHO COUPONS
CREATE POLICY "Active coupons viewable by everyone" ON public.coupons FOR SELECT USING (is_active = true OR public.is_admin());
CREATE POLICY "Admin manage coupons" ON public.coupons FOR ALL USING (public.is_admin());

-- POLICIES CHO ORDERS & ORDER ITEMS
CREATE POLICY "Users can view own orders" ON public.orders FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Public create orders" ON public.orders FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin manage orders" ON public.orders FOR ALL USING (public.is_admin());

CREATE POLICY "Users can view own order items" ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
        AND (orders.user_id = auth.uid() OR public.is_admin())
    )
  );
CREATE POLICY "Public create order items" ON public.order_items FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin manage order items" ON public.order_items FOR ALL USING (public.is_admin());

-- ==============================================================================
-- 6. CHỈ MỤC TỐI ƯU HIỆU NĂNG (INDEXES)
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_courses_slug ON public.courses(slug);
CREATE INDEX IF NOT EXISTS idx_courses_is_published ON public.courses(is_published);
CREATE INDEX IF NOT EXISTS idx_course_chapters_course_id ON public.course_chapters(course_id);
CREATE INDEX IF NOT EXISTS idx_course_lessons_chapter_id ON public.course_lessons(chapter_id);
CREATE INDEX IF NOT EXISTS idx_course_lessons_course_id ON public.course_lessons(course_id);
CREATE INDEX IF NOT EXISTS idx_course_enrollments_user ON public.course_enrollments(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_user_entitlements_lookup ON public.user_entitlements(user_id, product_type, product_id);
CREATE INDEX IF NOT EXISTS idx_orders_order_code ON public.orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_payment_status ON public.orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON public.coupons(code);

-- ==============================================================================
-- 7. TRIGGERS TỰ ĐỘNG
-- ==============================================================================
DROP TRIGGER IF EXISTS tr_profiles_updated_at ON public.profiles;
CREATE TRIGGER tr_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS tr_courses_updated_at ON public.courses;
CREATE TRIGGER tr_courses_updated_at BEFORE UPDATE ON public.courses FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

DROP TRIGGER IF EXISTS tr_orders_updated_at ON public.orders;
CREATE TRIGGER tr_orders_updated_at BEFORE UPDATE ON public.orders FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '/images/hue-nguyen-portrait.jpg'),
    CASE
      WHEN NEW.email IN ('huenguyenvideoai@gmail.com', 'huenguyenmarketing9@gmail.com', 'admin@hoclamonline.com') THEN 'admin'
      ELSE 'user'
    END
  )
  ON CONFLICT (id) DO UPDATE
  SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ==============================================================================
-- 8. THỦ TỤC THANH TOÁN & KÍCH HOẠT QUYỀN HỌC VIÊN (STORED PROCEDURES / RPC)
-- ==============================================================================

-- 8.1 HOÀN TẤT ĐƠN HÀNG TỔNG QUÁT / ADMIN DUYỆT
CREATE OR REPLACE FUNCTION public.complete_order_atomically(
  p_order_id UUID,
  p_admin_id UUID DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_order RECORD;
  v_item RECORD;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'message', 'Không tìm thấy đơn hàng');
  END IF;

  UPDATE public.orders
  SET
    payment_status = 'paid',
    activation_status = 'granted',
    paid_at = COALESCE(paid_at, timezone('utc'::text, now())),
    approved_by = COALESCE(p_admin_id, auth.uid()),
    approved_at = timezone('utc'::text, now()),
    updated_at = timezone('utc'::text, now())
  WHERE id = p_order_id;

  IF v_order.user_id IS NOT NULL THEN
    FOR v_item IN SELECT * FROM public.order_items WHERE order_id = p_order_id
    LOOP
      IF COALESCE(v_item.product_type, v_item.item_type) = 'course' AND (v_item.item_id IS NOT NULL OR v_item.product_id IS NOT NULL) THEN
        INSERT INTO public.course_enrollments (user_id, course_id, order_id, enrolled_at, status)
        VALUES (
          v_order.user_id,
          COALESCE(v_item.item_id, v_item.product_id::uuid),
          p_order_id,
          timezone('utc'::text, now()),
          'active'
        )
        ON CONFLICT (user_id, course_id) DO UPDATE SET status = 'active';
      END IF;

      INSERT INTO public.user_entitlements (user_id, product_type, product_id, order_id, status)
      VALUES (
        v_order.user_id,
        COALESCE(v_item.product_type, v_item.item_type, 'course'),
        COALESCE(v_item.product_id, v_item.item_id::text, 'unknown'),
        p_order_id,
        'active'
      )
      ON CONFLICT (user_id, product_type, product_id) DO UPDATE SET status = 'active';
    END LOOP;
  END IF;

  IF v_order.coupon_code IS NOT NULL AND v_order.coupon_code <> '' THEN
    UPDATE public.coupons
    SET times_used = times_used + 1, used_count = used_count + 1
    WHERE code = v_order.coupon_code;
  END IF;

  RETURN jsonb_build_object('success', true, 'message', 'Đã duyệt tiền và kích hoạt quyền học viên thành công');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8.2 HOÀN TẤT THANH TOÁN QUA WEBHOOK (PAYOS / SEPAY)
CREATE OR REPLACE FUNCTION public.complete_order_payment(
  p_order_id UUID,
  p_order_code BIGINT,
  p_transaction_id TEXT,
  p_amount NUMERIC,
  p_payment_gateway TEXT DEFAULT 'payOS'
)
RETURNS JSONB AS $$
DECLARE
  v_res JSONB;
BEGIN
  UPDATE public.orders
  SET
    transaction_id = p_transaction_id,
    payment_gateway = p_payment_gateway,
    paid_at = timezone('utc'::text, now())
  WHERE id = p_order_id;

  v_res := public.complete_order_atomically(p_order_id, NULL);
  RETURN v_res;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 8.3 KÍCH HOẠT ĐƠN HÀNG 0Đ / MIỄN PHÍ
CREATE OR REPLACE FUNCTION public.complete_free_order(
  p_order_id UUID
)
RETURNS JSONB AS $$
DECLARE
  v_res JSONB;
BEGIN
  UPDATE public.orders
  SET
    payment_status = 'paid',
    activation_status = 'granted',
    payment_gateway = 'free',
    paid_at = timezone('utc'::text, now())
  WHERE id = p_order_id;

  v_res := public.complete_order_atomically(p_order_id, NULL);
  RETURN v_res;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 9. DỮ LIỆU KHỞI TẠO CHUẨN XÁC (SEED DATA)
-- ==============================================================================

-- 9.1 GIẢNG VIÊN MẪU
INSERT INTO public.instructors (id, full_name, slug, title, avatar_url, bio, email, phone)
VALUES
  ('c1000000-0000-0000-0000-000000000001', 'Huệ Minh', 'hue-minh', 'Chuyên gia đào tạo AI ứng dụng & MMO', '/images/hue-nguyen-portrait.jpg', 'Hơn 5 năm kinh nghiệm thực chiến đào tạo AI cho 12.000+ học viên.', 'huenguyenvideoai@gmail.com', '0975949538'),
  ('c1000000-0000-0000-0000-000000000002', 'Thanh Nga', 'thanh-nga', 'Chuyên gia đào tạo Giọng nói & Phát thanh', '/images/hue-nguyen-portrait.jpg', 'Chuyên gia luyện thanh, phát âm chuẩn truyền cảm cho video và livestream.', 'thanhnga@gmail.com', '0912345678'),
  ('c1000000-0000-0000-0000-000000000003', 'Huệ Nguyễn', 'hue-nguyen', 'Chuyên gia đào tạo AI & Tự Động Hóa', '/images/hue-nguyen-portrait.jpg', 'Nhà sáng lập Hoclamonline.com, người tiên phong ứng dụng AI Agent vào kinh doanh số.', 'huenguyenmarketing9@gmail.com', '0975949538')
ON CONFLICT (id) DO NOTHING;

-- 9.2 KHÓA HỌC MẪU CHUẨN HOÀN CHỈNH
INSERT INTO public.courses (id, slug, title, tagline, description, badge, category, thumbnail_url, price, original_price, instructor_id, highlights)
VALUES
  (
    'c2000000-0000-0000-0000-000000000001',
    'luyen-giong-ai-va-long-tieng-chuyen-nghiep',
    'Luyện Giọng AI & Lồng Tiếng Video Triệu View Bằng Trí Tuệ Nhân Tạo',
    'Khóa học trang bị kỹ năng thiết lập giọng nói AI truyền cảm, tự nhiên như người thật kết hợp kỹ thuật giữ cột hơi và kiểm soát biểu cảm giọng đọc.',
    'Chương trình đào tạo thực chiến từ cơ bản đến nâng cao: Làm chủ kỹ thuật lấy hơi, luyện khẩu hình, biến hóa âm vực và ứng dụng các công cụ Voice AI hàng đầu thế giới.',
    'BÁN CHẠY NHẤT',
    'luyen-giong',
    '/images/slide-ai-voice-mastery.jpg',
    499000,
    990000,
    'c1000000-0000-0000-0000-000000000001',
    '["Làm chủ kỹ thuật lấy hơi bụng và giữ cột hơi vững chắc", "Tạo giọng đọc AI tiếng Việt truyền cảm, không bị robot", "Quy trình lồng tiếng 1-click cho video ngắn TikTok/Reels", "Bí quyết giữ giọng khỏe khi thu âm và livestream nhiều giờ"]'::jsonb
  ),
  (
    'c2000000-0000-0000-0000-000000000002',
    'tu-dong-hoa-video-ngan-trieu-view',
    'Tự Động Hóa Sản Xuất Video Ngắn Triệu View Bằng AI',
    'Quy trình xây kênh video ngắn TikTok/Reels/Shorts hoàn toàn tự động với sự hỗ trợ của 4 AI Agent chuyên sâu.',
    'Khóa học hướng dẫn bạn từ khâu phân tích xu hướng ngách, tạo kịch bản hook 3 giây, tự động dựng hình ảnh, lồng nhạc đến đăng tải hàng loạt.',
    'THỰC CHIẾN',
    'ai-agent',
    '/images/slide-ai-video-creator.jpg',
    599000,
    1200000,
    'c1000000-0000-0000-0000-000000000003',
    '["Thuật toán phân phối video ngắn 2026 và công thức giữ chân 3s đầu", "Sử dụng AI tạo kịch bản viral và hình ảnh chất lượng 4K", "Tự động gắn phụ đề karaoke và hiệu ứng âm thanh chuyển cảnh", "Xây dựng lịch đăng tự động 5 kênh cùng lúc không tốn thời gian"]'::jsonb
  ),
  (
    'c2000000-0000-0000-0000-000000000003',
    'xay-dung-pheu-ban-hang-vietqr-24-7',
    'Xây Phễu Bán Hàng & Chốt Đơn Tự Động VietQR 24/7',
    'Thiết lập cỗ máy bán sản phẩm số và khóa học tự động thu tiền qua mã VietQR, kích hoạt tài khoản học viên ngay lập tức.',
    'Không cần nhân viên trực chat, không lo sót đơn: hệ thống tự động xuất mã QR, kiểm tra đối soát và gửi link Drive cho học viên.',
    'CHUYÊN SÂU',
    'ban-hang',
    '/images/slide-ai-agent-funnel.jpg',
    699000,
    1500000,
    'c1000000-0000-0000-0000-000000000003',
    '["Thiết kế landing page chuyển đổi cao phong cách editorial", "Tích hợp cổng thanh toán VietQR động không tốn phí duy trì", "Tự động phân quyền link Drive và gửi thông báo qua Zalo/Email", "Quản lý đơn hàng và doanh thu tập trung trên 1 trang quản trị"]'::jsonb
  )
ON CONFLICT (id) DO NOTHING;

-- 9.3 CHƯƠNG & BÀI HỌC CỦA KHÓA HỌC
INSERT INTO public.course_chapters (id, course_id, title, sort_order)
VALUES
  ('c3000000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000001', 'Phần 1: Nền tảng và tư duy cốt lõi', 1),
  ('c3000000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000001', 'Phần 2: Thực chiến sản xuất video và tối ưu hóa', 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.course_lessons (chapter_id, course_id, title, youtube_url, duration, is_free_preview, sort_order)
VALUES
  ('c3000000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000001', 'Bài 1: Giới thiệu lộ trình học & Tư duy âm thanh', 'dQw4w9WgXcQ', '00:08:30', true, 1),
  ('c3000000-0000-0000-0000-000000000001', 'c2000000-0000-0000-0000-000000000001', 'Bài 2: Thiết lập môi trường & Công cụ thu âm chuẩn', 'dQw4w9WgXcQ', '00:12:45', false, 2),
  ('c3000000-0000-0000-0000-000000000002', 'c2000000-0000-0000-0000-000000000001', 'Bài 3: Quy trình tạo kịch bản viral và ghép giọng AI', 'dQw4w9WgXcQ', '00:15:20', false, 3)
ON CONFLICT (id) DO NOTHING;

-- 9.4 KHO EBOOK MẪU
INSERT INTO public.ebooks (title, slug, author, description, cover_url, download_url, file_size, category)
VALUES
  ('Bí Quyết Giữ Chân 3s Đầu & Video Ngắn Triệu View', 'bi-quyet-giu-chan-3s-dau', 'Huệ Nguyễn', '5 công thức hook mở đầu tâm lý học kết hợp kho âm thanh chuyển cảnh giúp video phân phối tự nhiên.', '/images/skill-char-video.jpg', 'https://drive.google.com', '18 MB', 'Video Marketing'),
  ('Vận Hành Đội Ngũ 4 AI Agent Chi Phí Quỹ Lương 0đ', 'van-hanh-4-ai-agent', 'Huệ Nguyễn', 'Cẩm nang thiết lập 4 đặc vụ AI phối hợp theo chuỗi: quét từ khóa, viết kịch bản, làm video đến gửi mã QR thu tiền.', '/images/blog-ai-agent-system.jpg', 'https://drive.google.com', '24 MB', 'AI Automation'),
  ('Xây Phễu Bán Hàng & Chốt Đơn 24/7 Qua VietQR', 'xay-pheu-ban-hang-vietqr', 'Huệ Nguyễn', 'Quy trình dẫn dắt khách hàng từ video ngắn vào phễu quà tặng, tự động xuất mã thanh toán ngân hàng.', '/images/blog-sales-funnel-vietqr.jpg', 'https://drive.google.com', '15 MB', 'Kinh Doanh Số')
ON CONFLICT (slug) DO UPDATE SET title = EXCLUDED.title;

-- 9.5 MÃ ƯU ĐÃI MẪU
INSERT INTO public.coupons (code, name_note, discount_type, discount_value, discount_percent, scope, max_usage, times_used, is_active)
VALUES
  ('KHAITRUONG', 'Ưu đãi khai trương website', 'percentage', 50, 50, 'all', 1000, 24, true),
  ('QUOCKHANH29', 'Ưu đãi dịp lễ Quốc Khánh', 'percentage', 29, 29, 'all', 500, 15, true),
  ('GVCN20', 'Ưu đãi học viên mới 20%', 'percentage', 20, 20, 'all', 500, 42, true)
ON CONFLICT (code) DO UPDATE SET discount_value = EXCLUDED.discount_value, discount_percent = EXCLUDED.discount_percent;

-- 9.6 CẤU HÌNH SITE SETTINGS (BRAND, FOUNDER, BANK, POLICIES)
INSERT INTO public.site_settings (key, value, description)
VALUES
  (
    'bank_payment',
    '{
      "bankName": "VietinBank",
      "bankAccountName": "NGUYEN THI HUE",
      "bankAccountNumber": "102874136979",
      "bankBranch": "Chi nhánh Hà Nội",
      "vietqrTemplate": "compact2",
      "qrTemplateUrl": "https://api.vietqr.io/image/970415-102874136979-compact2.png"
    }'::jsonb,
    'Thông tin tài khoản ngân hàng và mã VietQR chuyển khoản'
  ),
  (
    'general_brand',
    '{
      "siteName": "Học Làm Online",
      "siteTitle": "HoclamOnline.com - Tự học - Tự làm - Tự chủ",
      "hotline": "0975 949 538",
      "email": "huenguyenvideoai@gmail.com",
      "address": "Tầng 5, Tòa nhà Sông Đà, Phạm Hùng, Mỹ Đình, Hà Nội",
      "logoUrl": "/logo-v3.png"
    }'::jsonb,
    'Thông tin thương hiệu, logo và liên hệ của website'
  ),
  (
    'promo_popup',
    '{
      "isEnabled": true,
      "badge": "ƯU ĐÃI RA MẮT WEBSITE",
      "title": "Ưu Đãi Đặc Biệt Khai Trương Website",
      "discountPercent": 50,
      "couponCode": "KHAITRUONG",
      "countdownMinutes": 15
    }'::jsonb,
    'Cấu hình popup khuyến mãi hiển thị khi khách truy cập'
  )
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
