import { QueryClient } from '@tanstack/react-query';
import type { MakeRouteMatchUnion, ParsedLocation } from '@tanstack/react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { requireSession } from '@/app/setup/route-guards';

import { type Permission, sessionQueries } from '@/entities/session';

import { tokenStore } from '@/shared/api';

function guardArgs(granted: Permission[], required?: Permission) {
  const queryClient = new QueryClient();
  queryClient.setQueryData(sessionQueries.me().queryKey, {
    id: '1',
    name: 'A',
    email: 'a@example.com',
    permissions: granted,
  });
  const matches = [{ staticData: {} }, { staticData: required ? { permission: required } : {} }];
  return {
    context: { queryClient },
    location: { href: '/contracts?page=2' } as ParsedLocation,
    matches: matches as unknown as MakeRouteMatchUnion[],
  };
}

describe('requireSession', () => {
  afterEach(() => {
    tokenStore.clear();
  });

  it('chưa đăng nhập: sang /login kèm đường quay lại', async () => {
    await expect(requireSession(guardArgs([]))).rejects.toMatchObject({
      options: { to: '/login', search: { redirect: '/contracts?page=2' } },
    });
  });

  it('thiếu quyền của route con: sang /403', async () => {
    tokenStore.set('token', 900);

    await expect(requireSession(guardArgs([], 'contract.read'))).rejects.toMatchObject({
      options: { to: '/403' },
    });
  });

  it('đủ quyền: trả về người dùng hiện tại', async () => {
    tokenStore.set('token', 900);

    await expect(
      requireSession(guardArgs(['contract.read'], 'contract.read')),
    ).resolves.toMatchObject({
      id: '1',
    });
  });
});
