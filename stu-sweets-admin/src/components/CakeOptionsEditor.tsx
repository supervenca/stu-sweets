import { Button, ColorPicker, Input, Space, Typography } from "antd";
import type { CakeColorOption, CakeFlavorOption } from "../types/cakeConfig.types";
import { LANGS, emptyName } from "../shared/utils/translations";

const { Text } = Typography;

type CakeOptionsEditorProps<T extends CakeFlavorOption> = {
  title: string;
  options: T[];
  onChange: (next: T[]) => void;
  // Colors also get a swatch color (hex) for the storefront.
  withColor?: boolean;
};

const DEFAULT_HEX = "#FFFFFF";

// Editable list of translated cake options (flavors / colors).
export function CakeOptionsEditor<T extends CakeFlavorOption>({
  title,
  options,
  onChange,
  withColor,
}: CakeOptionsEditorProps<T>) {
  const update = (index: number, patch: Partial<CakeColorOption>) =>
    onChange(options.map((o, i) => (i === index ? { ...o, ...patch } : o)));

  const add = () =>
    onChange([
      ...options,
      (withColor ? { ...emptyName(), hex: DEFAULT_HEX } : emptyName()) as T,
    ]);

  const remove = (index: number) =>
    onChange(options.filter((_, i) => i !== index));

  return (
    <div style={{ marginBottom: 16 }}>
      <Text strong>{title}</Text>

      <Space direction="vertical" size={8} style={{ width: "100%", marginTop: 4 }}>
        {options.map((option, index) => (
          // New options have no id yet; inputs are controlled, so an index key is safe.
          <Space key={option.id ?? `new-${index}`} wrap align="center">
            {withColor && (
              <ColorPicker
                disabledAlpha
                value={(option as CakeFlavorOption & Partial<CakeColorOption>).hex ?? DEFAULT_HEX}
                onChange={(color) =>
                  update(index, { hex: color.toHexString().toUpperCase() })
                }
              />
            )}

            {LANGS.map(({ suffix, label }) => {
              const field = `name${suffix}` as const;
              return (
                <Input
                  key={field}
                  style={{ width: 150 }}
                  prefix={<Text type="secondary">{label}</Text>}
                  value={option[field]}
                  maxLength={50}
                  onChange={(e) => update(index, { [field]: e.target.value })}
                />
              );
            })}

            <Button danger size="small" onClick={() => remove(index)}>
              ✕
            </Button>
          </Space>
        ))}

        <Button size="small" onClick={add}>
          + Add
        </Button>
      </Space>
    </div>
  );
}
