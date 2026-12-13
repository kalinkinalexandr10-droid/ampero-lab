"use client";

import { usePathname } from "next/navigation";

/** Разделы сайта. Под открытым горит «лампочка», как на включённой педали. */
export function MainNav({ items }: { items: { href: string; label: string }[] }) {
  const path = usePathname();

  return (
    <nav className="order-last w-full overflow-x-auto md:order-none md:w-auto">
      <ul className="flex gap-1">
        {items.map((item) => (
          <li key={item.href} className="flex-1 md:flex-none">
            <a
              href={item.href}
              aria-current={path.startsWith(item.href) ? "page" : undefined}
              className="group flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-md px-3 font-mono text-[0.8125rem] whitespace-nowrap text-muted hover:bg-raised hover:text-text aria-[current=page]:text-text"
            >
              {item.label}
              <span
                aria-hidden="true"
                className="h-0.5 w-5 rounded-full bg-border group-aria-[current=page]:bg-accent group-aria-[current=page]:shadow-[0_0_8px_var(--accent)]"
              />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
