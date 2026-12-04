import { defineMessages } from '../define-messages';

export const validationMessages = defineMessages(
  {
    required: 'Trường này là bắt buộc',
    minLength: 'Tối thiểu {{min}} ký tự',
    maxLength: 'Tối đa {{max}} ký tự',
    email: 'Email không hợp lệ',
    invalidOption: 'Giá trị không hợp lệ',
  },
  {
    required: 'This field is required',
    minLength: 'Must be at least {{min}} characters',
    maxLength: 'Must be at most {{max}} characters',
    email: 'Invalid email address',
    invalidOption: 'Invalid value',
  },
);
