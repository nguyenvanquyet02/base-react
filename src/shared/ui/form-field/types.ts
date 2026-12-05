import type { Control, FieldPath, FieldValues } from 'react-hook-form';

/** Props chung của mọi control dựng sẵn. */
export type BaseFieldProps<
  TValues extends FieldValues,
  TName extends FieldPath<TValues>,
  TOutput,
> = {
  control: Control<TValues, unknown, TOutput>;
  name: TName;
  label: string;
  description?: string | undefined;
  disabled?: boolean | undefined;
};

export type FieldOption = { value: string; label: string; disabled?: boolean | undefined };
