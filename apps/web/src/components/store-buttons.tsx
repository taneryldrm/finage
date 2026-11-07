import { SITE } from '@/lib/site';

/** Figma WEB-01 "Tanıtım" store buttons. Disabled until the store listings exist. */
export function StoreButtons() {
  const items = [
    { small: 'İndir', label: 'App Store', href: SITE.stores.appStore },
    { small: 'Edinin', label: 'Google Play', href: SITE.stores.googlePlay },
  ];
  return (
    <div className="stores">
      {items.map((s) => (
        <a key={s.label} className="store" href={s.href ?? '#'} aria-disabled={!s.href} title={s.href ? undefined : 'Çok yakında'}>
          <span className="t-meta">{s.small}</span>
          <span className="t-row-strong">{s.label}</span>
        </a>
      ))}
    </div>
  );
}
