import { object, string, type InferType } from 'yup';
import { FormSelectField, useForm, yupResolver } from '../../../components/forms';
import { FormDialog } from '../../../components/layout/FormDialog';
import { canonicalDecimal, FormAmountField, positiveNumberSchema } from '../../../components/money';
import { PriceKind, type MarketPrice, type SettablePriceKind } from '../../../entities/price/price.interface';
import { priceService } from '../../../entities/price/price.service';
import { useSubmit } from '../transactions/use-submit';

const KIND_OPTIONS = [
  { value: PriceKind.Manual, label: 'MANUAL: a price Vouchline has entered' },
  { value: PriceKind.Simulated, label: 'SIMULATED: a made-up price for testing' },
];

const schema = object({
  kind: string().oneOf([PriceKind.Manual, PriceKind.Simulated]).required('Choose what kind of price this is.'),
  priceInput: positiveNumberSchema('Enter the price per tonne.'),
});
type Values = InferType<typeof schema>;

interface Props {
  /** The commodity being priced, or null while the dialog is closed. */
  target: MarketPrice | null;
  onClose: () => void;
}

/** Only the owner sets a price, and only for a commodity with no live source (README R29). */
export function SetPriceDialog({ target, onClose }: Props) {
  return target ? <Form target={target} onClose={onClose} /> : null;
}

function Form({ target, onClose }: Props & { target: MarketPrice }) {
  const { control, handleSubmit } = useForm<Values>({
    resolver: yupResolver(schema),
    defaultValues: { kind: target.kind === PriceKind.Simulated ? PriceKind.Simulated : PriceKind.Manual, priceInput: '' },
  });
  const action = useSubmit(
    (values: Values) => priceService.set(target.commodity, { kind: values.kind as SettablePriceKind, priceInput: canonicalDecimal(values.priceInput) }),
    { done: `${target.commodityName} price saved.`, onDone: onClose },
  );
  return (
    <FormDialog
      open
      onClose={onClose}
      title={`Set the ${target.commodityName.toLowerCase()} price`}
      description="The price is per tonne, in naira, and shows its label wherever it appears. It stays until you change it."
      submitLabel="Save price"
      busy={action.busy}
      error={action.error}
      onSubmit={handleSubmit(action.submit)}
    >
      <FormSelectField control={control} name="kind" label="Kind of price" required options={KIND_OPTIONS} />
      <FormAmountField control={control} name="priceInput" label="Price per tonne" required />
    </FormDialog>
  );
}
