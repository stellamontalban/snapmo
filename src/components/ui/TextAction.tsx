import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface BaseProps {
  children: ReactNode;
  className?: string;
}

type Props = BaseProps & (
  | { href: string; onClick?: never; disabled?: never }
  | { href?: never; onClick: () => void; disabled?: boolean }
);

const baseClassName = "inline-flex min-h-8 items-center justify-center rounded-md border border-border px-1 py-1 text-xs font-medium leading-5 text-foreground transition-colors hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40";

export default function TextAction({ children, className, ...props }: Props) {
  const styles = cn(baseClassName, className);

  if ("href" in props && props.href) {
    return <Link href={props.href} className={styles}>{children}</Link>;
  }

  return (
    <button type="button" onClick={props.onClick} disabled={props.disabled} className={styles}>
      {children}
    </button>
  );
}
