/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from "next/server";
import { verifyAdminAuth } from "@/lib/admin-auth";
import { getStudentsList, saveStudentsList, StudentRecord } from "@/lib/students";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query")?.trim().toLowerCase() || "";
    const status = searchParams.get("status")?.trim() || "all";

    const allStudents = await getStudentsList();

    let filtered = [...allStudents];

    if (status && status !== "all") {
      filtered = filtered.filter(
        (s) => s.status.toLowerCase() === status.toLowerCase()
      );
    }

    if (query) {
      filtered = filtered.filter(
        (s) =>
          s.fullName.toLowerCase().includes(query) ||
          s.email.toLowerCase().includes(query) ||
          s.phone.includes(query) ||
          s.courseName.toLowerCase().includes(query) ||
          (s.referrerName && s.referrerName.toLowerCase().includes(query)) ||
          (s.address && s.address.toLowerCase().includes(query))
      );
    }

    // Sắp xếp mới nhất lên đầu
    filtered.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({
      success: true,
      students: filtered,
      total: filtered.length,
      counts: {
        all: allStudents.length,
        new: allStudents.filter((s) => s.status === "New").length,
        studying: allStudents.filter((s) => s.status === "Studying").length,
        finish: allStudents.filter((s) => s.status === "Finish").length,
        cancelled: allStudents.filter((s) => s.status === "Cancelled").length,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Không thể tải danh sách học viên." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json();
    const {
      fullName,
      phone,
      email,
      address,
      courseId,
      courseName,
      referrerName,
      referrerPhone,
      reason,
      status,
      notes,
    } = body;

    if (!fullName || !phone || !email) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ họ tên, số điện thoại và email." },
        { status: 400 }
      );
    }

    const currentStudents = await getStudentsList();

    const newStudent: StudentRecord = {
      id: `std_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      fullName: String(fullName).trim(),
      phone: String(phone).trim(),
      email: String(email).trim().toLowerCase(),
      address: address ? String(address).trim() : "",
      courseId: courseId ? String(courseId).trim() : "",
      courseName: courseName ? String(courseName).trim() : "Khóa học AI Thực Chiến",
      referrerName: referrerName ? String(referrerName).trim() : "",
      referrerPhone: referrerPhone ? String(referrerPhone).trim() : "",
      reason: reason ? String(reason).trim() : "",
      status: (status as any) || "New",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: notes ? String(notes).trim() : "",
    };

    const updated = [newStudent, ...currentStudents];
    await saveStudentsList(updated);

    return NextResponse.json({
      success: true,
      message: "Thêm học viên thành công!",
      student: newStudent,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Lỗi thêm học viên." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json();
    const { id, ...updateData } = body;

    if (!id) {
      return NextResponse.json({ error: "Thiếu mã học viên cần sửa." }, { status: 400 });
    }

    const currentStudents = await getStudentsList();
    const index = currentStudents.findIndex((s) => s.id === id);

    if (index === -1) {
      return NextResponse.json({ error: "Không tìm thấy học viên." }, { status: 404 });
    }

    const updatedStudent: StudentRecord = {
      ...currentStudents[index],
      ...updateData,
      updatedAt: new Date().toISOString(),
    };

    currentStudents[index] = updatedStudent;
    await saveStudentsList(currentStudents);

    return NextResponse.json({
      success: true,
      message: "Cập nhật thông tin học viên thành công!",
      student: updatedStudent,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Lỗi cập nhật học viên." },
      { status: 500 }
    );
  }
}

/**
 * PATCH: Cập nhật trạng thái hàng loạt (Bulk Status Update)
 */
export async function PATCH(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json();
    const { studentIds, status } = body;

    if (!Array.isArray(studentIds) || studentIds.length === 0 || !status) {
      return NextResponse.json(
        { error: "Vui lòng chọn ít nhất 1 học viên và trạng thái mới." },
        { status: 400 }
      );
    }

    const validStatuses = ["New", "Studying", "Finish", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ error: "Trạng thái không hợp lệ." }, { status: 400 });
    }

    const currentStudents = await getStudentsList();
    const idSet = new Set(studentIds);

    let updatedCount = 0;
    const updated = currentStudents.map((s) => {
      if (idSet.has(s.id)) {
        updatedCount++;
        return {
          ...s,
          status: status as any,
          updatedAt: new Date().toISOString(),
        };
      }
      return s;
    });

    await saveStudentsList(updated);

    return NextResponse.json({
      success: true,
      message: `Đã cập nhật trạng thái sang "${status}" cho ${updatedCount} học viên thành công!`,
      updatedCount,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Lỗi cập nhật hàng loạt." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  const authCheck = await verifyAdminAuth();
  if (!authCheck.authorized) return authCheck.errorResponse;

  try {
    const body = await request.json();
    const { id, studentIds } = body;

    const idsToDelete = studentIds && Array.isArray(studentIds) ? studentIds : id ? [id] : [];

    if (idsToDelete.length === 0) {
      return NextResponse.json({ error: "Thiếu mã học viên cần xóa." }, { status: 400 });
    }

    const currentStudents = await getStudentsList();
    const idSet = new Set(idsToDelete);

    const filtered = currentStudents.filter((s) => !idSet.has(s.id));
    await saveStudentsList(filtered);

    return NextResponse.json({
      success: true,
      message: `Đã xóa ${idsToDelete.length} học viên thành công!`,
      deletedCount: idsToDelete.length,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Lỗi xóa học viên." },
      { status: 500 }
    );
  }
}
