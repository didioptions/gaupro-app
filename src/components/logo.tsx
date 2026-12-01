import Link from 'next/link';

export const Logo = () => (
  <Link href="/" aria-label="Gaupro Home" className="flex items-center gap-2 group">
    <div className="bg-primary text-primary-foreground p-1.5 rounded-lg shadow-sm">
      <span className="font-bold text-xl leading-none">GP</span>
    </div>
    <span className="text-2xl font-bold tracking-tighter text-foreground group-hover:text-primary transition-colors">
      Gaupro
    </span>
  </Link>
);
