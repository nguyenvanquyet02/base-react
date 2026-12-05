import { useTranslation } from 'react-i18next';

import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/shared/ui/breadcrumb';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Separator } from '@/shared/ui/separator';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

import { DemoTable } from '../demo-table';
import { Demo, Section } from '../showcase';

const AVATARS = [
  ['sm', 'AN'],
  ['default', 'BC'],
  ['lg', 'DE'],
] as const;

export function DisplaySection() {
  const { t } = useTranslation('designSystem');

  return (
    <Section id="display">
      <Demo id="dataTable" wide>
        <DemoTable />
      </Demo>
      <Demo id="table">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('sample.name')}</TableHead>
              <TableHead>{t('sample.quantity')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>{t('sample.optionA')}</TableCell>
              <TableCell>1</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Demo>
      <Demo id="card">
        <Card className="w-full">
          <CardHeader>
            <CardTitle>{t('sample.title')}</CardTitle>
          </CardHeader>
          <CardContent>{t('sample.content')}</CardContent>
        </Card>
      </Demo>
      <Demo id="avatar">
        {AVATARS.map(([size, text]) => (
          <Avatar key={size} size={size}>
            <AvatarFallback>{text}</AvatarFallback>
          </Avatar>
        ))}
      </Demo>
      <Demo id="breadcrumb">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>{t('sample.home')}</BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t('sample.title')}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      </Demo>
      <Demo id="separator">
        <div className="flex w-full flex-col gap-2 text-sm">
          <span>{t('sample.optionA')}</span>
          <Separator />
          <span>{t('sample.optionB')}</span>
        </div>
      </Demo>
    </Section>
  );
}
