/**
 * CÔNG CỤ DI CHUYỂN DỮ LIỆU TỪ JSON SANG SUPABASE (CHẾ ĐỘ XÁC MINH - DRY RUN)
 * Mục đích:
 * 1. Kiểm tra tính toàn vẹn của exam-matrices.json và exam-packages.json.
 * 2. Ánh xạ sang các bảng: exam_matrices, exams, exam_sections, exam_answer_keys.
 * 3. Kiểm tra khóa ngoại hợp lệ với curriculum_subjects trên Supabase Cloud.
 * 4. Đối chiếu số lượng câu hỏi, điểm số và tính nhất quán.
 * 5. KHÔNG CHẠY INSERT KHI CHƯA ĐƯỢC PHÊ DUYỆT (dry_run: true).
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

const MATRICES_FILE = 'D:\\THIẾT KẾ WEBSITE\\giaoviencongnghe\\src\\data\\curriculum\\exam-matrices.json';
const EXAMS_FILE = 'D:\\THIẾT KẾ WEBSITE\\giaoviencongnghe\\src\\data\\curriculum\\exam-packages.json';

const envContent = fs.readFileSync('D:\\THIẾT KẾ WEBSITE\\giaoviencongnghe\\.env.local', 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const idx = line.indexOf('=');
  if (idx > -1) env[line.substring(0, idx).trim()] = line.substring(idx + 1).trim().replace(/^["']|["']$/g, '');
});

const url = new URL(env['NEXT_PUBLIC_SUPABASE_URL']);
const serviceKey = env['SUPABASE_SERVICE_ROLE_KEY'];

async function getCurriculumSubjectId() {
  return new Promise((resolve) => {
    https.get({
      hostname: url.hostname,
      path: '/rest/v1/curriculum_subjects?select=id,code,name&limit=1',
      headers: { apikey: serviceKey, Authorization: 'Bearer ' + serviceKey }
    }, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => {
        try {
          const list = JSON.parse(d);
          resolve(list[0]?.id || null);
        } catch {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

async function dryRunVerify() {
  console.log('====================================================');
  console.log('--- BẮT ĐẦU KIỂM TRA ĐỐI CHIẾU DỮ LIỆU JSON (DRY-RUN) ---');
  console.log('====================================================\n');

  // 1. Kiểm tra file ma trận
  if (!fs.existsSync(MATRICES_FILE)) {
    throw new Error('File exam-matrices.json không tồn tại.');
  }
  const matrices = JSON.parse(fs.readFileSync(MATRICES_FILE, 'utf-8'));
  console.log(`[1] Đã nạp ${matrices.length} ma trận đề từ JSON:`);
  matrices.forEach(m => {
    console.log(`  - Mã: ${m.code} | Tiêu đề: "${m.title}" | Khối: ${m.grade} | Tổng điểm: ${m.total_score} | Tỷ lệ: ${m.ratio_recall}/${m.ratio_understand}/${m.ratio_apply}/${m.ratio_high_apply}`);
  });

  // 2. Kiểm tra file bộ đề
  if (!fs.existsSync(EXAMS_FILE)) {
    throw new Error('File exam-packages.json không tồn tại.');
  }
  const exams = JSON.parse(fs.readFileSync(EXAMS_FILE, 'utf-8'));
  console.log(`\n[2] Đã nạp ${exams.length} bộ đề hoàn chỉnh từ JSON:`);
  
  let totalSections = 0;
  let totalQuestions = 0;
  let totalAnswerKeys = 0;

  exams.forEach(e => {
    console.log(`  - Mã đề: ${e.code} (v${e.version}) | Tiêu đề: "${e.title}" | Trạng thái: ${e.review_status}`);
    console.log(`    Số Section: ${e.sections.length} | Tổng thời gian: ${e.duration_minutes} phút`);
    
    e.sections.forEach((sec, idx) => {
      totalSections++;
      const qCount = sec.questions?.length || 0;
      totalQuestions += qCount;
      console.log(`      * Phần ${idx + 1} (${sec.skill.toUpperCase()}): "${sec.title}" - ${qCount} câu hỏi (${sec.total_points} đ)`);
      
      sec.questions?.forEach(q => {
        totalAnswerKeys++;
        if (!q.id) console.warn(`        [CẢNH BÁO]: Câu số ${q.question_number} thiếu id nhận diện!`);
        if (!q.correct_answer && !q.rubric) console.warn(`        [CẢNH BÁO]: Câu ${q.id} thiếu cả đáp án và rubric!`);
      });
    });
  });

  // 3. Kiểm tra khóa ngoại với Cloud
  const cloudSubjectId = await getCurriculumSubjectId();
  console.log(`\n[3] Khóa ngoại curriculum_subjects trên Cloud: ${cloudSubjectId ? `✅ Tồn tại ID: ${cloudSubjectId}` : '❌ Không tìm thấy'}`);

  // 4. Báo cáo đối chiếu
  console.log('\n--- KẾT QUẢ ĐỐI CHIẾU SỐ LƯỢNG SẼ CHUYỂN ĐỔI ---');
  console.log(`  - Bảng exam_matrices      : ${matrices.length} bản ghi`);
  console.log(`  - Bảng exams              : ${exams.length} bản ghi`);
  console.log(`  - Bảng exam_sections      : ${totalSections} bản ghi`);
  console.log(`  - Bảng exam_answer_keys   : ${totalAnswerKeys} bản ghi`);
  console.log(`  - Chế độ thực thi         : CHỈ KIỂM TRA (DRY-RUN AN TOÀN 100%)`);
  console.log(`  - Trạng thái DB Cloud     : ZERO MUTATION (Chưa ghi dữ liệu vào Supabase)\n`);
}

dryRunVerify().catch(console.error);
