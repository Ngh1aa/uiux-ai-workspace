# Bắt đầu từ đây

Repo giúp thiết kế website/app đúng tác vụ, thương hiệu và chất lượng. Đây là cửa vào;
[WORKFLOWS.md](WORKFLOWS.md) là nguồn định tuyến duy nhất, quyết định thứ tự và tài liệu cần mở.

1. Đọc yêu cầu và [AGENTS.md](AGENTS.md). Dùng [brand brief](BRAND-BRIEF.template.md) hiện có;
   thiếu thì ghi giả định, chỉ hỏi khi chặn công việc. Design system khách hàng có ưu tiên.
   **Website, landing:** hỏi trước có ảnh thật không và phong cách lấy từ đâu (mẫu, [bộ gu](foundations/styles/README.md)).
   Có mẫu: [from-reference](workflows/from-reference.md).
   Một trang: [landing-fast](workflows/landing-fast.md); nhiều trang: [website-system](workflows/website-system.md).
2. Chọn cỡ và track trong WORKFLOWS. Đọc TASTE (chuẩn chất lượng); từ S thêm CRAFT; từ M thêm FLOW.
3. Chỉ mở skill và reference theo điều kiện. Nội dung thật và [vai trò người dùng](workflows/user-roles.md) có trước bố cục.
4. Dựng tại nguồn, tái dùng component/token đang có. Qua cổng hướng trước khi nhân rộng.
5. Soát source, render và hành vi riêng. Mở ảnh mobile/desktop sáng/tối, sửa rồi kiểm lại.
6. Giao ngắn: thay đổi, kiểm tra, bằng chứng, giới hạn. Chưa kiểm ghi `UNKNOWN`, không suy PASS.
   Phần nhìn ghi `CHƯA DUYỆT`: đẹp hay xấu do chủ repo chấm khi xem ảnh.

Chỉ dùng để thiết kế thì clone nông theo lệnh trong [README](README.md).
Ba lệnh dùng ở mọi dự án: `node scripts/doctor.cjs` kiểm máy trước khi làm;
`node scripts/new-project.cjs <thư mục> --kind <loại>` tạo khung dự án; `node scripts/design-check.cjs <trang.html>`
chạy mọi checker ở bước 5 (`CHECKER_PASS` chưa phải Đạt). Chi tiết và fallback:
[README công cụ QA](skills_UIUX/ui-craft-and-visual-qa/scripts/README.md).
Chuẩn hành vi và mẫu ghi kết quả ở [FLOW.md](FLOW.md).
L trở lên có agent độc lập soát lỗi bằng [review packet](skills_UIUX/design-critique-and-rationale/references/independent-review.md).
