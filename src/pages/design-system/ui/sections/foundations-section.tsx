import {
  CheckIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  Trash2Icon,
  UsersIcon,
  XIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/shared/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

import { Section } from '../showcase';

// Viết đủ tên class để Tailwind sinh được CSS
const COLORS = [
  ['background', 'bg-background'],
  ['foreground', 'bg-foreground'],
  ['card', 'bg-card'],
  ['popover', 'bg-popover'],
  ['primary', 'bg-primary'],
  ['primary-foreground', 'bg-primary-foreground'],
  ['secondary', 'bg-secondary'],
  ['muted', 'bg-muted'],
  ['muted-foreground', 'bg-muted-foreground'],
  ['accent', 'bg-accent'],
  ['destructive', 'bg-destructive'],
  ['border', 'bg-border'],
  ['input', 'bg-input'],
  ['ring', 'bg-ring'],
  ['sidebar', 'bg-sidebar'],
] as const;

const RADII = ['rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-2xl'] as const;

const ICONS = {
  CheckIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  Trash2Icon,
  UsersIcon,
  XIcon,
};

export function FoundationsSection() {
  const { t } = useTranslation('designSystem');

  return (
    <Section id="foundations">
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>{t('sample.colors')}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {COLORS.map(([token, className]) => (
            <div key={token} className="flex flex-col gap-1">
              <div className={cn('h-12 rounded-md border', className)} />
              <code className="text-xs">{token}</code>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('sample.typography')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <p className="font-heading text-2xl font-semibold tracking-tight">
            {t('sample.heading')}
          </p>
          <p className="font-heading text-lg font-semibold">{t('sample.subheading')}</p>
          <p className="text-sm">{t('sample.body')}</p>
          <p className="text-sm text-muted-foreground">{t('sample.muted')}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>{t('sample.radius')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {RADII.map((radius) => (
            <div key={radius} className="flex flex-col items-center gap-1">
              <div className={cn('size-12 border bg-muted', radius)} />
              <code className="text-xs">{radius}</code>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="xl:col-span-2">
        <CardHeader>
          <CardTitle>{t('sample.icons')}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          {Object.entries(ICONS).map(([name, Icon]) => (
            <div key={name} className="flex items-center gap-1.5">
              <Icon aria-hidden className="size-4" />
              <code className="text-xs">{name}</code>
            </div>
          ))}
        </CardContent>
      </Card>
    </Section>
  );
}
