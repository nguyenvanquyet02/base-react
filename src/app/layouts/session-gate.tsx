import { type ReactNode, useCallback, useEffect, useState } from 'react';
import { WifiOffIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { getErrorMessage, restoreSession } from '@/shared/api';
import { Button } from '@/shared/ui/button';
import { PageLoader } from '@/shared/ui/page-loader';
import { StatusView } from '@/shared/ui/status-view';

type GateState =
  { status: 'restoring' } | { status: 'ready' } | { status: 'failed'; error: unknown };

/** Khôi phục phiên (silent refresh) xong mới render router, để guard biết đã đăng nhập hay chưa. */
export function SessionGate({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [state, setState] = useState<GateState>({ status: 'restoring' });

  const restore = useCallback(() => {
    restoreSession().then(
      () => {
        setState({ status: 'ready' });
      },
      (error: unknown) => {
        setState({ status: 'failed', error });
      },
    );
  }, []);

  // StrictMode chạy effect hai lần; refresh là single-flight nên chỉ gọi server một lần
  useEffect(restore, [restore]);

  if (state.status === 'ready') return children;
  if (state.status === 'restoring') return <PageLoader className="min-h-svh" />;

  // Không hỏi được server: KHÔNG coi là đã đăng xuất, cho người dùng thử lại
  return (
    <StatusView
      className="min-h-svh"
      icon={<WifiOffIcon />}
      title={getErrorMessage(state.error)}
      action={
        <Button
          onClick={() => {
            setState({ status: 'restoring' });
            restore();
          }}
        >
          {t('actions.retry')}
        </Button>
      }
    />
  );
}
