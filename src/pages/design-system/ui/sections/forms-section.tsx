import { DemoForm } from '../demo-form';
import { Demo, Section } from '../showcase';

const CONTROLS = [
  'formSelect',
  'formCombobox',
  'formDatePicker',
  'formDateTimePicker',
  'formNumberInput',
  'formTextarea',
  'formCheckboxGroup',
  'formRootError',
] as const;

export function FormsSection() {
  return (
    <Section id="forms">
      <Demo id="formField" wide>
        <DemoForm />
      </Demo>
      {CONTROLS.map((id) => (
        <Demo key={id} id={id} />
      ))}
    </Section>
  );
}
