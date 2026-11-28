/**
 * HeroUI compatibility layer.
 *
 * The application was originally written against a different glass component
 * kit. This module keeps the same ergonomic prop names while rendering real
 * HeroUI v3 components underneath, so every button, field, overlay, tab and
 * badge in the product is a HeroUI primitive.
 */
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  Alert as HAlert,
  Avatar as HAvatar,
  AvatarGroup as HAvatarGroup,
  Breadcrumbs as HBreadcrumbs,
  Button as HButton,
  Card as HCard,
  Checkbox as HCheckbox,
  Chip,
  Description,
  Disclosure,
  DisclosureGroup,
  Drawer as HDrawer,
  Dropdown,
  FieldError,
  Input,
  Label,
  ListBox,
  Meter as HMeter,
  Modal,
  NumberField as HNumberField,
  Pagination as HPagination,
  Popover as HPopover,
  ProgressBar,
  Radio,
  RadioGroup as HRadioGroup,
  SearchField as HSearchField,
  Select as HSelect,
  Separator,
  Skeleton as HSkeleton,
  Slider as HSlider,
  Spinner as HSpinner,
  Switch as HSwitch,
  Tabs as HTabs,
  TextArea,
  TextField as HTextField,
  ToggleButton as HToggleButton,
  Toolbar as HToolbar,
  Tooltip as HTooltip,
} from "@heroui/react";

const cx = (...values: Array<string | undefined | false>) => values.filter(Boolean).join(" ");

const buttonVariant: Record<string, string> = {
  primary: "primary",
  secondary: "secondary",
  quiet: "ghost",
  ghost: "ghost",
  danger: "danger",
  "danger-soft": "danger-soft",
  tertiary: "tertiary",
  outline: "outline",
};
const buttonSize: Record<string, string> = { small: "sm", sm: "sm", medium: "md", md: "md", large: "lg", lg: "lg" };
const colorMap: Record<string, string> = {
  accent: "accent",
  positive: "success",
  success: "success",
  warning: "warning",
  danger: "danger",
  default: "default",
  info: "accent",
};
const statusMap: Record<string, string> = {
  positive: "success",
  success: "success",
  accent: "accent",
  warning: "warning",
  danger: "danger",
  info: "accent",
};

/* ------------------------------------------------------------------ */
/* Toast system                                                        */
/* ------------------------------------------------------------------ */

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: string;
  duration?: number;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastRecord extends ToastOptions {
  id: number;
}

const ToastContext = createContext<{ toast: (options: ToastOptions) => void }>({
  toast: () => undefined,
});

export function useToast() {
  return useContext(ToastContext);
}

export function GlassSystemProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastRecord[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = Date.now() + Math.random();
      setItems((current) => [{ ...options, id }, ...current].slice(0, 5));
      const duration = options.duration === 0 ? 0 : options.duration ?? 4200;
      if (duration > 0) window.setTimeout(() => dismiss(id), duration);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-4 right-4 z-[120] flex w-[min(340px,calc(100vw-32px))] flex-col gap-2"
        aria-live="polite"
      >
        {items.map((item) => (
          <HAlert
            key={item.id}
            className="pointer-events-auto rounded-xl border border-[color:var(--hairline-strong)] !bg-[color:var(--overlay)] !text-[var(--foreground)] shadow-xl"
            status={(statusMap[item.tone ?? "info"] ?? "accent") as never}
          >
            <HAlert.Indicator />
            <HAlert.Content>
              <HAlert.Title className="text-[11.5px] font-semibold">{item.title}</HAlert.Title>
              {item.description && (
                <HAlert.Description className="text-[10.5px] text-muted">
                  {item.description}
                </HAlert.Description>
              )}
              <div className="mt-1.5 flex items-center gap-2">
                {item.actionLabel && (
                  <HButton
                    size="sm"
                    variant="ghost"
                    className="!h-6 !px-2 !text-[10px]"
                    onPress={() => {
                      item.onAction?.();
                      dismiss(item.id);
                    }}
                  >
                    {item.actionLabel}
                  </HButton>
                )}
                <HButton
                  size="sm"
                  variant="ghost"
                  isIconOnly
                  aria-label="Dismiss notification"
                  className="!size-6"
                  onPress={() => dismiss(item.id)}
                >
                  <span aria-hidden="true">×</span>
                </HButton>
              </div>
            </HAlert.Content>
          </HAlert>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

export const Button = forwardRef<HTMLButtonElement, any>(function Button(
  { variant, size, leadingIcon, trailingIcon, children, className, disabled, isDisabled, ...rest },
  ref,
) {
  return (
    <HButton
      ref={ref}
      variant={(buttonVariant[variant ?? "primary"] ?? "primary") as never}
      size={(buttonSize[size ?? "medium"] ?? "sm") as never}
      isDisabled={disabled ?? isDisabled}
      className={cx("!rounded-lg !text-[11px] !font-medium", className)}
      {...rest}
    >
      {leadingIcon && <span className="inline-flex shrink-0 items-center">{leadingIcon}</span>}
      {children}
      {trailingIcon && <span className="inline-flex shrink-0 items-center">{trailingIcon}</span>}
    </HButton>
  );
});

export const IconButton = forwardRef<HTMLButtonElement, any>(function IconButton(props, ref) {
  return <Button ref={ref} isIconOnly {...props} />;
});

export function ToggleButton({ pressed, onPressedChange, isSelected, onChange, ...rest }: any) {
  return (
    <HToggleButton
      isSelected={pressed ?? isSelected}
      onChange={(value: boolean) => (onPressedChange ?? onChange)?.(value)}
      className={cx("!rounded-lg", rest.className)}
      {...rest}
    />
  );
}

export function Toolbar({ label, children, className, ...rest }: any) {
  return (
    <HToolbar aria-label={label} className={cx("flex flex-wrap items-center gap-1.5", className)} {...rest}>
      {children}
    </HToolbar>
  );
}

/* ------------------------------------------------------------------ */
/* Data display                                                        */
/* ------------------------------------------------------------------ */

export function Card({ eyebrow, title, description, children, className, ...rest }: any) {
  return (
    <HCard
      className={cx(
        "!rounded-2xl !border !border-[color:var(--hairline)] !bg-[rgb(var(--ink-rgb)/0.025)] !p-3.5 !shadow-none",
        className,
      )}
      {...rest}
    >
      {(eyebrow || title || description) && (
        <HCard.Header>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          {title && <HCard.Title className="text-[13px] font-semibold">{title}</HCard.Title>}
          {description && <HCard.Description className="text-[11px] text-muted">{description}</HCard.Description>}
        </HCard.Header>
      )}
      <HCard.Content className={eyebrow || title || description ? "!p-0" : "!p-0"}>
        {children}
      </HCard.Content>
    </HCard>
  );
}

export function Stat({ label, value, change, hint, className }: any) {
  return (
    <div
      className={cx(
        "rounded-xl border border-[color:var(--hairline)] bg-[rgb(var(--ink-rgb)/0.03)] px-3 py-2.5",
        className,
      )}
    >
      <p className="text-[9.5px] font-medium uppercase tracking-[0.11em] text-[rgb(var(--ink-rgb)/0.42)]">
        {label}
      </p>
      <p className="num mt-1.5 text-[20px] font-medium leading-none text-[rgb(var(--ink-rgb)/0.92)]">{value}</p>
      {(change || hint) && (
        <p className="mt-1 text-[10px] text-[rgb(var(--ink-rgb)/0.45)]">{change ?? hint}</p>
      )}
    </div>
  );
}

export function ChipBadge({ children, tone, color, ...rest }: any) {
  return (
    <Chip color={(colorMap[tone ?? color] ?? "default") as never} variant="soft" size="sm" {...rest}>
      {children}
    </Chip>
  );
}
export const Badge = ChipBadge;

export function Avatar({ name = "", size, className, ...rest }: any) {
  const initials = name
    .split(" ")
    .map((part: string) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <HAvatar
      size={(size === "large" ? "lg" : size === "small" ? "sm" : "md") as never}
      className={cx("border border-[color:var(--hairline)] text-[10px]", className)}
      {...rest}
    >
      <HAvatar.Fallback>{initials || "?"}</HAvatar.Fallback>
    </HAvatar>
  );
}

export function AvatarGroup({ children, className, ...rest }: any) {
  return (
    <HAvatarGroup className={cx("flex -space-x-2", className)} {...rest}>
      {children}
    </HAvatarGroup>
  );
}

export function Alert({
  title,
  description,
  tone,
  children,
  className,
  dismissible,
  action,
  onDismiss,
  ...rest
}: any) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  return (
    <HAlert
      className={cx("rounded-xl border border-[color:var(--hairline)]", className)}
      status={(statusMap[tone ?? "info"] ?? "accent") as never}
      {...rest}
    >
      <HAlert.Indicator />
      <HAlert.Content>
        {title && <HAlert.Title className="text-[11.5px] font-semibold">{title}</HAlert.Title>}
        {description && <HAlert.Description className="text-[10.5px] text-muted">{description}</HAlert.Description>}
        {children}
        {action && <div className="mt-2">{action}</div>}
      </HAlert.Content>
      {dismissible && (
        <HButton
          size="sm"
          variant="ghost"
          isIconOnly
          aria-label="Dismiss banner"
          className="!size-6"
          onPress={() => {
            setVisible(false);
            onDismiss?.();
          }}
        >
          <span aria-hidden="true">×</span>
        </HButton>
      )}
    </HAlert>
  );
}

export function Banner({ title, description, tone, children, className, ...rest }: any) {
  return (
    <Alert title={title} description={description} tone={tone ?? "warning"} className={className} {...rest}>
      {children}
    </Alert>
  );
}

export function Skeleton({ width, height, className, ...rest }: any) {
  return (
    <HSkeleton
      className={cx("block rounded-md", className)}
      style={{ width, height: height ?? 12, ...(rest.style ?? {}) }}
      {...rest}
    />
  );
}

export function Spinner({ label, className, ...rest }: any) {
  return (
    <div className="flex items-center gap-2">
      <HSpinner className={className} {...rest} />
      {label && <span className="text-[10.5px] text-[rgb(var(--ink-rgb)/0.5)]">{label}</span>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Form fields                                                         */
/* ------------------------------------------------------------------ */

export function TextField({
  label,
  hint,
  error,
  defaultValue,
  value,
  onChange,
  className,
  children,
  ...rest
}: any) {
  return (
    <HTextField
      className={cx("flex w-full flex-col gap-1", className)}
      defaultValue={defaultValue}
      value={value}
      onChange={onChange}
      isInvalid={!!error}
      {...rest}
    >
      {label && <Label className="!text-[10px] !font-medium !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>}
      {children ?? <Input className="!h-9 !rounded-lg !text-[11.5px]" />}
      {hint && !error && <Description className="!text-[9.5px] !text-[rgb(var(--ink-rgb)/0.38)]">{hint}</Description>}
      {error && <FieldError className="!text-[9.5px]">{error}</FieldError>}
    </HTextField>
  );
}

export function Textarea({ label, hint, rows, className, defaultValue, value, onChange, ...rest }: any) {
  return (
    <HTextField className={cx("flex w-full flex-col gap-1", className)} defaultValue={defaultValue} value={value} onChange={onChange} {...rest}>
      {label && <Label className="!text-[10px] !font-medium !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>}
      <TextArea className="!min-h-[72px] !rounded-lg !text-[11.5px]" style={{ minHeight: rows ? rows * 18 : undefined }} />
      {hint && <Description className="!text-[9.5px] !text-[rgb(var(--ink-rgb)/0.38)]">{hint}</Description>}
    </HTextField>
  );
}

export function NumberField({ label, value, onValueChange, min, max, step, className, ...rest }: any) {
  return (
    <HNumberField
      className={cx("flex w-full flex-col gap-1", className)}
      value={value}
      onChange={onValueChange}
      minValue={min}
      maxValue={max}
      step={step}
      {...rest}
    >
      {label && <Label className="!text-[10px] !font-medium !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>}
      <HNumberField.Group className="!h-9 !rounded-lg">
        <HNumberField.DecrementButton />
        <HNumberField.Input className="!h-9 !text-[11.5px]" />
        <HNumberField.IncrementButton />
      </HNumberField.Group>
    </HNumberField>
  );
}

export function SearchField({ label, value, onValueChange, placeholder, className, ...rest }: any) {
  return (
    <HSearchField className={cx("flex w-full flex-col gap-1", className)} value={value} onChange={onValueChange} {...rest}>
      {label && <Label className="!text-[10px] !font-medium !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>}
      <HSearchField.Group className="!h-9 !rounded-lg">
        <HSearchField.SearchIcon />
        <HSearchField.Input className="!h-9 !text-[11.5px]" placeholder={placeholder} />
        <HSearchField.ClearButton />
      </HSearchField.Group>
    </HSearchField>
  );
}

export function Select({
  label,
  value,
  defaultValue,
  onChange,
  onValueChange,
  options = [],
  placeholder,
  className,
  ...rest
}: any) {
  const notify = (next: string) => {
    if (onChange) onChange({ currentTarget: { value: next }, target: { value: next } });
    onValueChange?.(next);
  };
  return (
    <HSelect
      className={cx("flex w-full flex-col gap-1", className)}
      selectedKey={value !== undefined ? String(value) : undefined}
      defaultSelectedKey={defaultValue !== undefined ? String(defaultValue) : undefined}
      onSelectionChange={(key) => key != null && notify(String(key))}
      {...rest}
    >
      {label && <Label className="!text-[10px] !font-medium !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>}
      <HSelect.Trigger className="!h-9 !rounded-lg !text-[11.5px]">
        <HSelect.Value />
        <HSelect.Indicator />
      </HSelect.Trigger>
      <HSelect.Popover>
        <ListBox>
          {options.map((option: any) => (
            <ListBox.Item key={String(option.value)} id={String(option.value)} textValue={String(option.label)}>
              {option.label}
            </ListBox.Item>
          ))}
        </ListBox>
      </HSelect.Popover>
    </HSelect>
  );
}

export function Switch({
  label,
  description,
  checked,
  defaultChecked,
  onCheckedChange,
  className,
  ...rest
}: any) {
  return (
    <HSwitch
      className={cx("flex flex-row-reverse items-center justify-between gap-3 py-1", className)}
      isSelected={checked}
      defaultSelected={defaultChecked}
      onChange={onCheckedChange}
      {...rest}
    >
      <HSwitch.Control>
        <HSwitch.Thumb />
      </HSwitch.Control>
      <HSwitch.Content>
        {label && <Label className="!text-[11px] !font-medium !text-[rgb(var(--ink-rgb)/0.78)]">{label}</Label>}
        {description && <Description className="!text-[9.5px] !text-[rgb(var(--ink-rgb)/0.38)]">{description}</Description>}
      </HSwitch.Content>
    </HSwitch>
  );
}

export function Checkbox({ label, description, checked, defaultChecked, onChange, className, ...rest }: any) {
  return (
    <HCheckbox
      className={cx("flex flex-col items-start gap-0.5 py-1", className)}
      isSelected={checked}
      defaultSelected={defaultChecked}
      onChange={onChange}
      {...rest}
    >
      <HCheckbox.Content>
        <HCheckbox.Control>
          <HCheckbox.Indicator />
        </HCheckbox.Control>
        {label}
      </HCheckbox.Content>
      {description && <Description className="!text-[9.5px] !text-[rgb(var(--ink-rgb)/0.38)]">{description}</Description>}
    </HCheckbox>
  );
}

export function RadioGroup({ label, value, onValueChange, items = [], className, ...rest }: any) {
  return (
    <HRadioGroup
      className={cx("flex flex-col gap-1.5", className)}
      value={value}
      onChange={onValueChange}
      {...rest}
    >
      {label && <Label className="!text-[10px] !font-medium !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>}
      {items.map((item: any) => (
        <Radio key={String(item.value)} value={String(item.value)}>
          <Radio.Content>
            <Radio.Control>
              <Radio.Indicator />
            </Radio.Control>
            {item.label}
          </Radio.Content>
          {item.description && <Description className="!text-[9.5px] !text-[rgb(var(--ink-rgb)/0.38)]">{item.description}</Description>}
        </Radio>
      ))}
    </HRadioGroup>
  );
}

export function Slider({
  label,
  value,
  unit,
  min = 0,
  max = 100,
  step = 1,
  valueText,
  onChange,
  className,
  ...rest
}: any) {
  return (
    <div className={cx("flex flex-col gap-1", className)}>
      <div className="flex items-baseline justify-between gap-2">
        {label && <span className="text-[11px] font-medium text-[rgb(var(--ink-rgb)/0.75)]">{label}</span>}
        <span className="num text-[10px] text-[rgb(var(--ink-rgb)/0.45)]">
          {valueText ?? `${value}${unit ?? ""}`}
        </span>
      </div>
      <HSlider
        value={value}
        minValue={min}
        maxValue={max}
        step={step}
        onChange={(next: number | number[]) => onChange?.({ target: { value: Array.isArray(next) ? next[0] : next } })}
        aria-label={label}
        {...rest}
      >
        <HSlider.Track>
          <HSlider.Fill />
          <HSlider.Thumb />
        </HSlider.Track>
      </HSlider>
    </div>
  );
}

export function Progress({ label, value, max = 100, className, ...rest }: any) {
  return (
    <ProgressBar
      className={cx("flex flex-col gap-1", className)}
      value={Math.round((value / max) * 100)}
      aria-label={label}
      {...rest}
    >
      {label && (
        <div className="flex items-baseline justify-between">
          <Label className="!text-[10.5px] !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>
          <span className="num text-[10px] text-[rgb(var(--ink-rgb)/0.45)]">
            {value}/{max}
          </span>
        </div>
      )}
      <ProgressBar.Track>
        <ProgressBar.Fill />
      </ProgressBar.Track>
    </ProgressBar>
  );
}

export function Meter({ label, value, min = 0, max = 100, className, ...rest }: any) {
  return (
    <HMeter className={cx("w-full", className)} value={value} minValue={min} maxValue={max} aria-label={label} {...rest}>
      <Label className="!text-[10.5px] !text-[rgb(var(--ink-rgb)/0.7)]">{label}</Label>
      <HMeter.Output />
      <HMeter.Track>
        <HMeter.Fill />
      </HMeter.Track>
    </HMeter>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

export function Tabs({ items, value, onValueChange, label, children, className, ...rest }: any) {
  const { defaultValue, ...tabRest } = rest;
  if (!items) {
    return (
      <HTabs className={cx("hero-tabs", className)} defaultSelectedKey={defaultValue} {...tabRest}>
        {children}
      </HTabs>
    );
  }
  return (
    <HTabs
      className={cx("hero-tabs", className)}
      selectedKey={value}
      defaultSelectedKey={defaultValue}
      onSelectionChange={(key) => key != null && onValueChange?.(String(key))}
      {...tabRest}
    >
      <HTabs.ListContainer>
        <HTabs.List aria-label={label}>
          {items.map((item: any) => (
            <HTabs.Tab key={String(item.value)} id={String(item.value)}>
              {item.label}
              <HTabs.Indicator />
            </HTabs.Tab>
          ))}
        </HTabs.List>
      </HTabs.ListContainer>
      {items.map((item: any) => (
        <HTabs.Panel key={String(item.value)} id={String(item.value)} className="pt-4">
          {item.content}
        </HTabs.Panel>
      ))}
    </HTabs>
  );
}

export function SegmentedControl({ items = [], value, onValueChange, className, ...rest }: any) {
  return (
    <div className={cx("segmented inline-flex flex-wrap", className)} role="group" {...rest}>
      {items.map((item: any) => (
        <HButton
          key={String(item.value)}
          variant="ghost"
          size="sm"
          className={cx(
            "!h-7 !rounded-lg !px-2.5 !text-[10.5px]",
            value === item.value && "!bg-[color:color-mix(in_srgb,var(--theme-primary)_18%,transparent)] !text-[var(--ink)]",
          )}
          aria-pressed={value === item.value}
          onPress={() => onValueChange?.(item.value)}
        >
          {item.icon && <span className="inline-flex shrink-0 items-center">{item.icon}</span>}
          {item.label}
        </HButton>
      ))}
    </div>
  );
}

export function Breadcrumbs({ items = [], className, ...rest }: any) {
  return (
    <HBreadcrumbs className={cx("text-[10.5px]", className)} {...rest}>
      {items.map((item: any, index: number) => (
        <HBreadcrumbs.Item key={`${item.label}-${index}`} href={item.href}>
          {item.label}
        </HBreadcrumbs.Item>
      ))}
    </HBreadcrumbs>
  );
}

export function Pagination({ page, count, onPageChange, className, ...rest }: any) {
  const pages = Array.from({ length: Math.max(1, count) }, (_, index) => index + 1);
  return (
    <HPagination className={cx("justify-center", className)} {...rest}>
      <HPagination.Content>
        <HPagination.Item>
          <HPagination.Previous isDisabled={page <= 1} onPress={() => onPageChange(Math.max(1, page - 1))}>
            <HPagination.PreviousIcon />
          </HPagination.Previous>
        </HPagination.Item>
        {pages.map((item) => (
          <HPagination.Item key={item}>
            <HPagination.Link isActive={item === page} onPress={() => onPageChange(item)}>
              {item}
            </HPagination.Link>
          </HPagination.Item>
        ))}
        <HPagination.Item>
          <HPagination.Next isDisabled={page >= count} onPress={() => onPageChange(Math.min(count, page + 1))}>
            <HPagination.NextIcon />
          </HPagination.Next>
        </HPagination.Item>
      </HPagination.Content>
    </HPagination>
  );
}

export function Accordion({ items = [], multiple, defaultOpenIds = [], headingLevel, className, ...rest }: any) {
  const [open, setOpen] = useState<string[]>(defaultOpenIds);
  const toggle = (id: string, expanded: boolean) => {
    setOpen((current) => {
      if (multiple) return expanded ? [...new Set([...current, id])] : current.filter((item) => item !== id);
      return expanded ? [id] : [];
    });
  };
  return (
    <DisclosureGroup className={cx("space-y-1.5", className)} {...rest}>
      {items.map((item: any) => {
        const id = String(item.id);
        const expanded = open.includes(id);
        return (
          <Disclosure key={id} isExpanded={expanded} onExpandedChange={(next) => toggle(id, next)}>
            <Disclosure.Heading>
              <Disclosure.Trigger className="!w-full !justify-between !rounded-lg !text-[11.5px] !font-medium">
                {item.title}
                <Disclosure.Indicator />
              </Disclosure.Trigger>
            </Disclosure.Heading>
            <Disclosure.Content>
              <Disclosure.Body className="!text-[11px] !text-[rgb(var(--ink-rgb)/0.55)]">{item.content}</Disclosure.Body>
            </Disclosure.Content>
          </Disclosure>
        );
      })}
    </DisclosureGroup>
  );
}

export function Stepper({ items = [], current = 0, onStepChange, className, ...rest }: any) {
  return (
    <div className={cx("flex flex-wrap items-center gap-1.5", className)} {...rest}>
      {items.map((item: any, index: number) => (
        <button
          key={`${item.label}-${index}`}
          type="button"
          onClick={() => onStepChange?.(index)}
          className="flex items-center gap-1.5"
          aria-label={`Step ${index + 1}: ${item.label}`}
        >
          <span
            className="grid size-5 place-items-center rounded-full border font-mono text-[9px]"
            style={{
              borderColor: index <= current ? "color-mix(in srgb, var(--theme-primary) 55%, transparent)" : "var(--hairline)",
              background: index === current ? "var(--theme-primary)" : "transparent",
              color: index === current ? "#fff" : "var(--muted)",
            }}
          >
            {index < current ? "✓" : index + 1}
          </span>
          <span className="text-[10.5px] text-[rgb(var(--ink-rgb)/0.65)]">{item.label}</span>
          {index < items.length - 1 && <Separator orientation="vertical" className="!mx-1 !h-4" />}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overlays                                                            */
/* ------------------------------------------------------------------ */

function DialogShell({ open, onClose, title, description, children, triggerLabel, size }: any) {
  const body = (
    <>
      <Modal.Header>
        <Modal.Heading className="text-[15px] font-semibold">{title}</Modal.Heading>
        {description && <p className="mt-1 text-[11px] text-muted">{description}</p>}
      </Modal.Header>
      <Modal.Body className="text-[12px]">{children}</Modal.Body>
    </>
  );
  if (triggerLabel) {
    return (
      <Modal>
        <Button variant="secondary" size="small">{triggerLabel}</Button>
        <Modal.Backdrop>
          <Modal.Container size={size ?? "md"}>
            <Modal.Dialog className="!rounded-2xl !border !border-[color:var(--hairline)] !bg-[color:var(--overlay)]">
              <Modal.CloseTrigger />
              {body}
            </Modal.Dialog>
          </Modal.Container>
        </Modal.Backdrop>
      </Modal>
    );
  }
  return (
    <Modal.Backdrop isOpen={open} onOpenChange={(next) => !next && onClose?.()}>
      <Modal.Container size={size ?? "md"}>
        <Modal.Dialog className="!rounded-2xl !border !border-[color:var(--hairline)] !bg-[color:var(--overlay)]">
          <Modal.CloseTrigger />
          {body}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

export function Dialog(props: any) {
  return <DialogShell {...props} />;
}

export function Drawer({ open, onClose, title, description, children, triggerLabel, placement }: any) {
  const body = (
    <>
      <HDrawer.Header>
        <HDrawer.Heading className="text-[15px] font-semibold">{title}</HDrawer.Heading>
        {description && <p className="mt-1 text-[11px] text-muted">{description}</p>}
      </HDrawer.Header>
      <HDrawer.Body className="text-[12px]">{children}</HDrawer.Body>
    </>
  );
  if (triggerLabel) {
    return (
      <HDrawer>
        <Button variant="secondary" size="small">{triggerLabel}</Button>
        <HDrawer.Backdrop>
          <HDrawer.Content placement={placement ?? "right"}>
            <HDrawer.Dialog className="!bg-[color:var(--overlay)]">
              <HDrawer.CloseTrigger />
              {body}
            </HDrawer.Dialog>
          </HDrawer.Content>
        </HDrawer.Backdrop>
      </HDrawer>
    );
  }
  return (
    <HDrawer.Backdrop isOpen={open} onOpenChange={(next) => !next && onClose?.()}>
      <HDrawer.Content placement={placement ?? "right"}>
        <HDrawer.Dialog className="!bg-[color:var(--overlay)]">
          <HDrawer.CloseTrigger />
          {body}
        </HDrawer.Dialog>
      </HDrawer.Content>
    </HDrawer.Backdrop>
  );
}

export function Popover({ label, trigger, children, placement, className, ...rest }: any) {
  return (
    <HPopover {...rest}>
      <HPopover.Trigger>{trigger}</HPopover.Trigger>
      <HPopover.Content className={cx("!rounded-xl !border !border-[color:var(--hairline)] !bg-[color:var(--overlay)]", className)} placement={placement}>
        <HPopover.Dialog>
          {label && <HPopover.Heading className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{label}</HPopover.Heading>}
          {children}
        </HPopover.Dialog>
      </HPopover.Content>
    </HPopover>
  );
}

export function MenuItem({ children, onClick, destructive, ...rest }: any) {
  return (
    <Dropdown.Item
      id={rest.id}
      textValue={typeof children === "string" ? children : String(rest.textValue ?? "")}
      variant={destructive ? "danger" : undefined}
      {...rest}
    >
      {children}
    </Dropdown.Item>
  );
}

export function Menu({ trigger, children, label, ...rest }: any) {
  const items = (Array.isArray(children) ? children : [children]).filter(Boolean);
  const handlers = new Map<string, () => void>();
  const prepared = items.map((child: any, index: number) => {
    const id = child?.props?.id ?? `menu-item-${index}`;
    if (child?.props?.onClick) handlers.set(id, child.props.onClick);
    return child?.props
      ? { ...child, props: { ...child.props, id } }
      : child;
  });
  return (
    <Dropdown>
      {trigger}
      <Dropdown.Popover>
        <Dropdown.Menu aria-label={label} onAction={(key) => handlers.get(String(key))?.()} {...rest}>
          {prepared}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}

export function Tooltip({ label, content, placement, children, className, ...rest }: any) {
  return (
    <HTooltip delay={0} {...rest}>
      <HTooltip.Trigger>{children}</HTooltip.Trigger>
      <HTooltip.Content
        showArrow
        placement={placement ?? "top"}
        className={cx("!rounded-lg !bg-[color:var(--overlay)] !text-[11px]", className)}
      >
        {label ?? content}
      </HTooltip.Content>
    </HTooltip>
  );
}

export function FileDropzone({ label, onFiles, className, maxSizeBytes, accept, multiple, ...rest }: any) {
  return (
    <label
      className={cx(
        "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed border-[color:var(--hairline-strong)] px-4 py-6 text-center transition hover:border-[color:var(--theme-primary)]",
        className,
      )}
    >
      <input
        type="file"
        className="sr-only"
        accept={accept}
        multiple={multiple}
        onChange={(event) => onFiles?.(Array.from(event.target.files ?? []))}
        {...rest}
      />
      <span className="text-[11px] font-medium text-[rgb(var(--ink-rgb)/0.75)]">{label ?? "Drop files or click to browse"}</span>
      <Button variant="secondary" size="small" tabIndex={-1}>Choose files</Button>
    </label>
  );
}
