import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { sessionQueries } from '../api/session-queries';
import { Can } from '../ui/can';
import { hasPermission } from './permissions';
import type { Permission } from './types';

describe('hasPermission', () => {
  const granted: Permission[] = ['contract.read', 'contract.create'];

  it('cần đủ mọi quyền được yêu cầu', () => {
    expect(hasPermission(granted, 'contract.read')).toBe(true);
    expect(hasPermission(granted, ['contract.read', 'contract.create'])).toBe(true);
    expect(hasPermission(granted, ['contract.read', 'contract.cancel'])).toBe(false);
    expect(hasPermission([], [])).toBe(true);
  });
});

describe('<Can>', () => {
  function renderWithPermissions(permissions: Permission[]) {
    const queryClient = new QueryClient();
    queryClient.setQueryData(sessionQueries.me().queryKey, {
      id: '1',
      name: 'A',
      email: 'a@example.com',
      permissions,
    });
    render(
      <QueryClientProvider client={queryClient}>
        <Can permission="contract.cancel" fallback={<span>không được</span>}>
          <span>được xoá</span>
        </Can>
      </QueryClientProvider>,
    );
  }

  it('hiện nội dung khi có quyền', () => {
    renderWithPermissions(['contract.cancel']);
    expect(screen.getByText('được xoá')).toBeInTheDocument();
  });

  it('hiện fallback khi thiếu quyền', () => {
    renderWithPermissions(['contract.read']);
    expect(screen.getByText('không được')).toBeInTheDocument();
  });
});
