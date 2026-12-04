import { defineMessages } from '@/shared/i18n';

export const authMessages = defineMessages(
  {
    login: {
      title: 'Đăng nhập',
      description: 'Dùng tài khoản nội bộ của bạn.',
      email: 'Email',
      password: 'Mật khẩu',
      submit: 'Đăng nhập',
    },
    userMenu: {
      label: 'Tài khoản',
      logout: 'Đăng xuất',
    },
    logoutFailed: 'Chưa đăng xuất được, phiên vẫn còn hiệu lực. Vui lòng thử lại.',
    sessionExpired: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.',
  },
  {
    login: {
      title: 'Sign in',
      description: 'Use your internal account.',
      email: 'Email',
      password: 'Password',
      submit: 'Sign in',
    },
    userMenu: {
      label: 'Account',
      logout: 'Sign out',
    },
    logoutFailed: 'Sign out failed, your session is still active. Please try again.',
    sessionExpired: 'Your session has expired. Please sign in again.',
  },
);
