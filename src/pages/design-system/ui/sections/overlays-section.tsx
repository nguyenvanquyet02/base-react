import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { Button } from '@/shared/ui/button';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/shared/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';

import { Demo, Section } from '../showcase';

export function OverlaysSection() {
  const { t } = useTranslation('designSystem');
  const [confirming, setConfirming] = useState(false);

  return (
    <Section id="overlays">
      <Demo id="dialog">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">{t('sample.open')}</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('sample.title')}</DialogTitle>
              <DialogDescription>{t('sample.content')}</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </Demo>
      <Demo id="confirmDialog">
        <Button
          variant="destructive"
          onClick={() => {
            setConfirming(true);
          }}
        >
          {t('sample.remove')}
        </Button>
        <ConfirmDialog
          open={confirming}
          onOpenChange={setConfirming}
          title={t('sample.confirmTitle')}
          description={t('sample.confirmDescription')}
          confirmLabel={t('sample.remove')}
          destructive
          onConfirm={() => {
            setConfirming(false);
          }}
        />
      </Demo>
      <Demo id="unsavedChangesGuard" />
      <Demo id="alertDialog" />
      <Demo id="sheet">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline">{t('sample.open')}</Button>
          </SheetTrigger>
          <SheetContent>
            <SheetHeader>
              <SheetTitle>{t('sample.title')}</SheetTitle>
              <SheetDescription>{t('sample.content')}</SheetDescription>
            </SheetHeader>
          </SheetContent>
        </Sheet>
      </Demo>
      <Demo id="popover">
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">{t('sample.open')}</Button>
          </PopoverTrigger>
          <PopoverContent>{t('sample.content')}</PopoverContent>
        </Popover>
      </Demo>
      <Demo id="tooltip">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="outline">{t('sample.action')}</Button>
          </TooltipTrigger>
          <TooltipContent>{t('sample.hint')}</TooltipContent>
        </Tooltip>
      </Demo>
      <Demo id="sonner">
        <Button variant="outline" onClick={() => toast.success(t('sample.saved'))}>
          {t('sample.notify')}
        </Button>
        <Button variant="outline" onClick={() => toast.error(t('sample.failed'))}>
          {t('sample.failed')}
        </Button>
      </Demo>
    </Section>
  );
}
