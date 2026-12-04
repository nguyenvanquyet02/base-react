import { Avatar, AvatarFallback } from '@/shared/ui/avatar';

import { initials } from '../model/initials';
import type { User } from '../model/types';

type UserAvatarProps = {
  user: Pick<User, 'name'>;
  size?: 'default' | 'sm' | 'lg';
};

export function UserAvatar({ user, size = 'default' }: UserAvatarProps) {
  // Tên luôn hiển thị bằng chữ bên cạnh nên avatar chỉ để trang trí
  return (
    <Avatar size={size} aria-hidden>
      <AvatarFallback>{initials(user.name)}</AvatarFallback>
    </Avatar>
  );
}
