import { Input, Space, Typography } from "antd";
import { LANGS } from "../shared/utils/translations";

const { Text } = Typography;
const { TextArea } = Input;

type Prefix = "name" | "description";

type LocalizedInputsProps<T> = {
  // Edits `${prefix}Bg` / `${prefix}En` / `${prefix}Ru` of `value`.
  prefix: Prefix;
  value: T;
  onChange: (next: T) => void;
  placeholder?: string;
  multiline?: boolean;
  maxLength?: number;
  size?: "small" | "middle";
};

// One input per storefront language (BG / EN / RU).
export function LocalizedInputs<T extends object>({
  prefix,
  value,
  onChange,
  placeholder,
  multiline,
  maxLength,
  size,
}: LocalizedInputsProps<T>) {
  const values = value as Record<string, string | null | undefined>;

  return (
    <Space direction="vertical" size={4} style={{ width: "100%" }}>
      {LANGS.map(({ suffix, label }) => {
        const field = `${prefix}${suffix}`;
        const common = {
          value: values[field] ?? "",
          maxLength,
          size,
          placeholder: placeholder ? `${placeholder} (${label})` : label,
          onChange: (e: { target: { value: string } }) =>
            onChange({ ...value, [field]: e.target.value }),
        };

        return multiline ? (
          <div key={field}>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {label}
            </Text>
            <TextArea rows={2} {...common} />
          </div>
        ) : (
          <Input
            key={field}
            prefix={<Text type="secondary">{label}</Text>}
            {...common}
          />
        );
      })}
    </Space>
  );
}

type LocalizedTextProps = {
  prefix: Prefix;
  value: object;
};

// Read-only view of all three translations, one line per language.
export function LocalizedText({ prefix, value }: LocalizedTextProps) {
  const values = value as Record<string, string | null | undefined>;

  return (
    <Space direction="vertical" size={0}>
      {LANGS.map(({ suffix, label }) => (
        <span key={suffix}>
          <Text type="secondary" style={{ fontSize: 12, marginRight: 6 }}>
            {label}
          </Text>
          {values[`${prefix}${suffix}`] || <Text type="secondary">—</Text>}
        </span>
      ))}
    </Space>
  );
}
