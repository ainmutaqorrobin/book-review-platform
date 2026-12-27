import { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}

export default function PageHeader({
  title,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
          {title}
        </h1>
        {description && (
          <div className="mt-1 text-muted-foreground">{description}</div>
        )}
      </div>
      {actions}
    </div>
  );
}
