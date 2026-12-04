import { EllipsisIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Can } from '@/entities/session';
import type { User } from '@/entities/user';

import { Button } from '@/shared/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

export type UserRowHandlers = {
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
};

export function UserRowActions({ user, onEdit, onDelete }: UserRowHandlers & { user: User }) {
  const { t } = useTranslation(['common', 'userList']);

  return (
    // modal={false}: menu mở dialog, hai lớp modal cùng lúc sẽ khoá chuột của trang
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t('userList:rowActions', { name: user.name })}
        >
          <EllipsisIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <Can permission="user.update">
          <DropdownMenuItem
            onSelect={() => {
              onEdit(user);
            }}
          >
            <PencilIcon />
            {t('common:actions.edit')}
          </DropdownMenuItem>
        </Can>
        <Can permission="user.delete">
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => {
              onDelete(user);
            }}
          >
            <Trash2Icon />
            {t('common:actions.delete')}
          </DropdownMenuItem>
        </Can>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
