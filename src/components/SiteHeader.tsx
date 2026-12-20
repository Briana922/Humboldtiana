import Link from "next/link";
import { LogIn, LayoutDashboard, Send } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getLocale } from "@/lib/i18n-server";
import { dict } from "@/lib/i18n";
import { Logo } from "./Logo";
import { DesktopNav, MobileNav } from "./Nav";
import { SearchBar } from "./SearchBar";
import { LanguageSwitcher } from "./LanguageSwitcher";

export async function SiteHeader() {
  const [user, locale] = await Promise.all([getCurrentUser(), getLocale()]);
  const t = dict[locale];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur lg:static">
      {/* Barra de utilidades */}
      <div className="hidden bg-forest-900 text-white/70 md:block">
        <div className="container flex h-9 items-center justify-between text-[12px]">
          <p>
            {t.top.openAccess} <span className="mx-1.5 text-gold-soft">·</span> {t.top.license}{" "}
            <span className="mx-1.5 text-gold-soft">·</span> {t.top.peerReview}
          </p>
          <ul className="flex items-center divide-x divide-white/15">
            <li className="px-3"><Link href="/biodiversidad" className="hover:text-white hover:underline">{t.top.biodiversity}</Link></li>
            <li className="px-3"><Link href="/mapa" className="hover:text-white hover:underline">{t.top.map}</Link></li>
            <li className="px-3"><Link href="/buscar" className="hover:text-white hover:underline">{t.top.advancedSearch}</Link></li>
            <li className="px-3">
              {user ? (
                <Link href="/panel" className="inline-flex items-center gap-1.5 font-medium text-gold-soft hover:underline">
                  <LayoutDashboard className="h-3.5 w-3.5" />{t.top.panel} · {user.name.split(" ")[0]}
                </Link>
              ) : (
                <Link href="/ingresar" className="inline-flex items-center gap-1.5 font-medium text-gold-soft hover:underline">
                  <LogIn className="h-3.5 w-3.5" />{t.top.signIn}
                </Link>
              )}
            </li>
            <li className="pl-3">
              <LanguageSwitcher locale={locale} />
            </li>
          </ul>
        </div>
      </div>

      {/* Cabecera de la revista */}
      <div className="container flex h-16 items-center justify-between gap-3 sm:gap-6 lg:h-[92px]">
        <Logo />
        <div className="hidden items-center gap-3 lg:flex">
          <SearchBar variant="header" placeholder={t.top.searchPlaceholder} />
          <Link href="/envio" className="btn-primary h-10"><Send className="h-4 w-4" />{t.top.submit}</Link>
        </div>
        <MobileNav signedIn={!!user} userName={user?.name} locale={locale} />
      </div>

      {/* Navegación principal */}
      <div className="hidden border-t border-line lg:block">
        <div className="container"><DesktopNav locale={locale} /></div>
      </div>
    </header>
  );
}
