import { PlusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { Spinner } from '@/shared/ui/spinner';

import { Demo, Section } from '../showcase';

const VARIANTS = ['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const;
const SIZES = ['xs', 'sm', 'default', 'lg'] as const;
const BADGES = ['default', 'secondary', 'outline', 'destructive'] as const;

export function ActionsSection() {
  const { t } = useTranslation('designSystem');

  return (
    <Section id="actions">
      <Demo id="button" wide>
        <div className="flex w-full flex-wrap gap-2">
          {VARIANTS.map((variant) => (
            <Button key={variant} variant={variant}>
              {variant}
            </Button>
          ))}
        </div>
        <div className="flex w-full flex-wrap items-center gap-2">
          {SIZES.map((size) => (
            <Button key={size} variant="outline" size={size}>
              {size}
            </Button>
          ))}
          <Button size="icon" aria-label={t('sample.add')}>
            <PlusIcon />
          </Button>
          <Button disabled>
            <Spinner />
            {t('sample.action')}
          </Button>
        </div>
      </Demo>
      <Demo id="badge">
        {BADGES.map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </Demo>
      <Demo id="dropdownMenu">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">{t('sample.action')}</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem>{t('sample.edit')}</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">{t('sample.remove')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Demo>
    </Section>
  );
}
