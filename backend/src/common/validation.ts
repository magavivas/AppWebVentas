import { Transform } from 'class-transformer';
import { ValidateIf } from 'class-validator';

export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );

// Like @IsOptional(), but an explicit null is still validated (and rejected).
export const CanBeOmitted = () =>
  ValidateIf((_object, value) => value !== undefined);
