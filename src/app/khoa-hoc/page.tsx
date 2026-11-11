import { ContentPage } from "@/components/layout/ContentPage";
import { Catalog } from "@/components/catalog/Catalog";

export const metadata = {
  title: "Khóa học Online Thực Chiến | Học Làm Online",
  description: "Các khóa học thực chiến về AI Video, Affiliate Marketing, Kinh doanh sản phẩm số và Tự động hóa kiếm tiền online.",
  alternates: { canonical: "/khoa-hoc" },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ grade?: string; category?: string }>;
}) {
  const params = await searchParams;
  return (
    <ContentPage 
      title="Khóa Học Online Thực Chiến" 
      intro="Lộ trình từng bước từ căn bản đến nâng cao, thực hành trên dự án thật và tạo ra kết quả doanh số thực tế."
    >
      <Catalog key={params.category || params.grade || "all"} kind="courses" initialGrade={params.grade} />
    </ContentPage>
  );
}
