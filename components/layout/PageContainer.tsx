import type { ReactNode } from 'react';

type PageContainerProps = {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
};

export function PageContainer({
  title,
  description,
  actions,
  children,
  className = '',
}: PageContainerProps) {
  const showHeader = Boolean(title || description || actions);

  return (
    <div className={`mx-auto w-full max-w-5xl px-4 py-4 ${className}`}>
      {showHeader ? (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title ? (
              <h1 className="text-xl font-bold text-slate-900">{title}</h1>
            ) : null}

            {description ? (
              <p className="mt-0.5 text-sm text-slate-500">{description}</p>
            ) : null}
          </div>

          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      ) : null}

      {children}
    </div>
  );
}
