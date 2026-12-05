---
name: create-feature
description: Tạo feature chứa hành động của người dùng (form React Hook Form + Zod, mutation, invalidate, dialog xác nhận) theo mẫu features/user-upsert và features/user-delete.
---

# Tạo feature

Khuôn mẫu: `features/user-upsert` (form + dialog), `features/user-delete` (xác nhận).

## Trước khi làm

Chỉ một trang dùng hành động này thì đặt ngay trong page đó (ví dụ optimistic toggle ở
`pages/user-list/model/use-toggle-user-status.ts`). Từ 2 nơi trở lên mới tạo feature.

## Form

1. `model/<x>-form-schema.ts`: schema Zod, giới hạn khớp `openapi.yaml`; type `z.input` /
   `z.output`; hàm tạo giá trị mặc định.
2. `model/use-save-<x>.ts`: `useMutation`, `setQueryData` cho chi tiết,
   `return invalidateQueries(lists)`, `meta: { silent: true }`.
3. `model/use-<x>-form.ts`: `useForm` + `zodResolver`; `try { mutateAsync } catch
{ applyServerErrors(form, error) }`; `isBusy = isSubmitting || isPending`.
4. `ui/<x>-form.tsx`: `FormField`, `FormRootError`, nút khoá khi `isBusy`.
5. Cần dialog: làm như `user-form-dialog.tsx` (hỏi lại khi đang sửa dở, không đóng khi đang gửi).

## Xoá hoặc hành động nguy hiểm

`ConfirmDialog` từ `@/shared/ui/confirm-dialog`, `destructive`, `pending`. Đang ở trang của bản
ghi vừa xoá thì rời trang **trước** khi `removeQueries`.

## Optimistic update

Chỉ cho thao tác nhẹ. Bắt buộc: `cancelQueries`, ghi cache, trả lại đúng bản ghi trong
`onError`, `invalidateQueries` trong `onSettled`.

## Hoàn tất

`i18n/messages.ts` + `app/providers/resources.ts`, `index.ts`, handler mock, test tích hợp
(lỗi 422 hiện đúng ô, bấm hai lần chỉ một request). `pnpm check`.
