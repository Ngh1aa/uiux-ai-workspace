---
name: uiux-workspace
description: Thiết kế, thiết kế lại, cải thiện, soát hoặc review UI/UX cho website, landing page, web app, dashboard và app iOS/Android theo mọi phong cách, với chuẩn chất lượng và quy trình của repo uiux-ai-workspace. Dùng khi người dùng nhờ thiết kế giao diện, dựng màn hình hay prototype, làm design system, redesign sản phẩm đã có code, hoặc nhắc tới "repo uiux".
---

<!-- uiux-workspace: sinh bởi scripts/link-claude-code.cjs; sửa ở integrations/claude-code/SKILL.template.md rồi chạy lại -->

# Thiết kế UI/UX bằng uiux-ai-workspace

Repo nằm ở `{{REPO}}`. Không làm theo trí nhớ về repo: đọc file hiện tại, vì chuẩn và quy trình được cập nhật thường xuyên.

1. Đọc `{{REPO}}/START-HERE.md` và `{{REPO}}/AGENTS.md`, rồi làm đúng thứ tự trong đó. `WORKFLOWS.md` quyết định
   cỡ việc và những file cần mở; không đọc cả thư viện skill.
2. Trước khi dựng, chạy `node {{REPO}}/scripts/doctor.cjs`. Thiếu công cụ thì sửa theo lời nó in, hoặc ghi
   `UNKNOWN` cho phần không soát được.
   Website và landing: hỏi người dùng trước khi dựng có ảnh thật không và phong cách lấy từ đâu. Có mẫu (link,
   ảnh) thì theo `{{REPO}}/workflows/from-reference.md`. Landing một trang theo `{{REPO}}/workflows/landing-fast.md`; website nhiều trang theo
   `{{REPO}}/workflows/website-system.md`.
3. Dự án mới: `node {{REPO}}/scripts/new-project.cjs <thư mục dự án> --kind <loại>`. Dự án đã có code hoặc đã có
   design system riêng thì theo AGENTS mục 2 và mục 6, không chép starter đè lên.
   Trước khi chia khối, điền bảng vai trò người dùng theo `{{REPO}}/workflows/user-roles.md`: ai, hoàn cảnh nào, cần
   xong việc gì, lo gì, đi đường nào. Mỗi trang và khối phải giúp một vai trò đi tiếp.
4. Trước khi giao: `node {{REPO}}/scripts/design-check.cjs <trang.html>`, mở từng ảnh ra nhìn, đi thử đường của từng vai trò,
   rồi mới báo kết quả soát lỗi. `CHECKER_PASS` chưa phải Đạt; đẹp hay xấu do người dùng chấm khi xem ảnh.

Thứ tự ưu tiên khi mâu thuẫn: yêu cầu mới nhất của người dùng, yêu cầu riêng của dự án, `TASTE.md`, rồi tới
skill và quy trình. Không thấy thư mục repo thì nói rõ với người dùng và nhờ chạy lại
`node scripts/link-claude-code.cjs` trong repo; không tự bịa quy tắc thay thế.
