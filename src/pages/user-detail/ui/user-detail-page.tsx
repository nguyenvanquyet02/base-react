import { useState } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { Trash2Icon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { DeleteUserDialog } from '@/features/user-delete';
import { UserForm } from '@/features/user-upsert';

import { Can } from '@/entities/session';
import { type User, UserAvatar, userQueries, UserStatusBadge } from '@/entities/user';

import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import { PageHeader } from '@/shared/ui/page-header';

import { UserSummary } from './user-summary';

const route = getRouteApi('/_app/users/$userId');

export function UserDetailPage() {
  const { t } = useTranslation('common');
  const { userId } = route.useParams();
  const { data: user } = useSuspenseQuery(userQueries.detail(userId));
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState<User | null>(null);
  const backToList = () => navigate({ to: '/users' });

  return (
    <>
      <PageHeader
        title={user.name}
        description={user.email}
        actions={
          <Can permission="user.delete">
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setDeleting(user);
              }}
            >
              <Trash2Icon />
              {t('actions.delete')}
            </Button>
          </Can>
        }
      />
      <div className="flex items-center gap-3">
        <UserAvatar user={user} size="lg" />
        <UserStatusBadge status={user.status} />
      </div>
      <Card className="max-w-xl">
        <CardContent>
          <Can permission="user.update" fallback={<UserSummary user={user} />}>
            <UserForm
              key={user.id}
              user={user}
              onSaved={() => undefined}
              onCancel={() => void backToList()}
            />
          </Can>
        </CardContent>
      </Card>
      <DeleteUserDialog
        user={deleting}
        onClose={() => {
          setDeleting(null);
        }}
        onDeleted={backToList}
      />
    </>
  );
}
