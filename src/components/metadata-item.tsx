import { cloneElement, type ReactNode, type ReactElement } from "react";

export function MetadataItem({
  children,
  icon,
  label,
}: {
  children?: ReactNode;
  icon?: ReactElement<{ className?: string }>;
  label: ReactNode;
}) {
  const scaledIcon = icon ? cloneElement(icon, { className: "h-5 w-5" }) : null;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 font-bold text-primary">
        {scaledIcon}
        <>{label}:</>
      </div>
      <div>{children}</div>
    </div>
  );
}
