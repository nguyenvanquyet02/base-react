import { Demo, Section } from '../showcase';

const UTILITIES = [
  'request',
  'config',
  'defineMessages',
  'applyServerErrors',
  'download',
  'date',
  'format',
  'hooks',
  'urlState',
  'theme',
  'cn',
] as const;

export function UtilitiesSection() {
  return (
    <Section id="utilities">
      {UTILITIES.map((id) => (
        <Demo key={id} id={id} />
      ))}
    </Section>
  );
}
