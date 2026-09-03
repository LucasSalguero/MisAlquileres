interface HeaderProps {
  title: string;
  subtitle?: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="border-b border-gray-200 bg-white px-4 py-4 sm:px-6 sm:py-5 lg:px-8">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold text-gray-900 sm:text-xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-xs text-gray-500 sm:text-sm">{subtitle}</p>}
      </div>
    </header>
  );
}
