import React, { useId, useState, ReactNode } from "react";

export interface AccordionDropdownProps {
  /** Accept strings OR JSX */
  title: ReactNode;
  required?: boolean;
  children: ReactNode;

  /** Uncontrolled: open on first render only */
  defaultOpen?: boolean;

  /** Controlled: pass `open` + `onOpenChange` to manage state from parent */
  open?: boolean;
  onOpenChange?: (next: boolean) => void;

  /** Optional id for aria linkage; otherwise auto-generated */
  id?: string;
}

interface AccordionItemProps {
  value?: string;
  children: ReactNode;
  onClick?: () => void;
}

const AccordionDropdown: React.FC<AccordionDropdownProps> = ({
  title,
  required = false,
  children,
  defaultOpen = false,
  open, // controlled
  onOpenChange,
  id,
}) => {
  const autoId = useId();
  const panelId = id ?? `accordion-${autoId}`;
  const headerId = `${panelId}-header`;

  const isControlled = typeof open === "boolean";
  const [internalOpen, setInternalOpen] = useState<boolean>(defaultOpen);
  const isOpen = isControlled ? (open as boolean) : internalOpen;

  const toggle = () => {
    if (isControlled) {
      onOpenChange?.(!open);
    } else {
      const next = !internalOpen;
      setInternalOpen(next);
      onOpenChange?.(next);
    }
  };

  return (
    <div className="my-2 border border-gray-200 rounded-lg overflow-hidden">
      <button
        type="button"
        id={headerId}
        aria-controls={panelId}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between py-5 px-3 bg-gray-100 hover:bg-gray-200 transition"
        onClick={toggle}
      >
        <span className="font-semibold text-lg text-gray-800">
          {title}
          {required && <span className="text-red-500"> *</span>}
        </span>
        <span
          className="w-8 h-8 flex items-center justify-center rounded-full shadow-sm bg-white"
          aria-hidden="true"
        >
          <span className="text-gray-700 text-sm">{isOpen ? "▲" : "▼"}</span>
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headerId}
        hidden={!isOpen}
        className="px-3 py-6 bg-white"
      >
        {children}
      </div>
    </div>
  );
};

export const AccordionItem: React.FC<AccordionItemProps> = ({
  children,
  onClick,
}) => (
  <div className="accordion-item" onClick={onClick}>
    {children}
  </div>
);

export default AccordionDropdown;
