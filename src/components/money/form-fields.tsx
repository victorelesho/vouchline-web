import { Box } from '@mui/material';
import { useController, useWatch, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { VolumeInputUnit } from '../../entities/money/money.interface';
import { FormSelectField, FormTextField } from '../forms';
import { sanitizeDecimalInput, sanitizePercentInput, sanitizeVolumeInput } from './amounts';
import { useMoney } from './useMoney';

interface BaseProps<T extends FieldValues> {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  required?: boolean;
  help?: string;
}

/**
 * An amount in money. It lets only what the currency allows be typed and keeps the canonical decimal string
 * (CLAUDE.md sec. 5.9): no sign, no grouping, no more decimals than the currency has. It never turns the
 * text into a number.
 */
export function FormAmountField<T extends FieldValues>({ currency = 'NGN', ...props }: BaseProps<T> & { currency?: string }) {
  const { decimalsOf } = useMoney();
  const decimals = decimalsOf(currency);
  return <FormTextField {...props} inputMode="decimal" suffix={currency} placeholder="0" transform={(typed) => sanitizeDecimalInput(typed, decimals)} />;
}

/** A percentage with up to two decimals, such as the shortfall threshold. */
export function FormPercentField<T extends FieldValues>(props: BaseProps<T>) {
  return <FormTextField {...props} inputMode="decimal" suffix="%" placeholder="0" transform={sanitizePercentInput} />;
}

interface VolumeProps<T extends FieldValues> {
  control: Control<T>;
  quantityName: FieldPath<T>;
  unitName: FieldPath<T>;
  label: string;
  required?: boolean;
  help?: string;
}

const UNIT_OPTIONS = [
  { value: VolumeInputUnit.Tonne, label: 'Tonne' },
  { value: VolumeInputUnit.Kilogram, label: 'Kilogram' },
];

/** A volume typed as a number with a unit drop-down. The backend converts it to whole kilograms. */
export function FormVolumeField<T extends FieldValues>({ control, quantityName, unitName, label, required, help }: VolumeProps<T>) {
  const unit = useWatch({ control, name: unitName }) as string;
  const { field } = useController({ control, name: quantityName });
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 160px' }, gap: 2, alignItems: 'start' }}>
      <FormTextField
        control={control}
        name={quantityName}
        label={label}
        required={required}
        help={help}
        inputMode="decimal"
        placeholder="0"
        transform={(typed) => sanitizeVolumeInput(typed, unit)}
      />
      <FormSelectField
        control={control}
        name={unitName}
        label="Unit"
        options={UNIT_OPTIONS}
        // Changing the unit may leave too many decimals behind (tonnes to kilograms), so tidy what is typed.
        onChange={(next) => field.onChange(sanitizeVolumeInput(String(field.value ?? ''), next))}
      />
    </Box>
  );
}
