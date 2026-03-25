import { Input } from "@/components/ui/input";
import { onlyDigits } from "@/shared/utils/onlyDigits";

type MaskedInputProps = {
  value?: string;
  onValueChange: (value: string) => void;
  format?: (value: string) => string;
  maxLength?: number;
  placeholder?: string;
  disabled?: boolean;
};

export function MaskedInput({
  value = "",
  onValueChange,
  format,
  maxLength,
  placeholder,
  disabled,
}: MaskedInputProps) {
  const digits = onlyDigits(value);
  const displayValue = format ? format(digits) : digits;

  return (
    <Input
      value={displayValue}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(event) => {
        const next = onlyDigits(event.target.value);
        onValueChange(maxLength ? next.slice(0, maxLength) : next);
      }}
    />
  );
}
