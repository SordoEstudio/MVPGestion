'use client';

import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter, usePathname } from "next/navigation";
import { LogOut, User, DollarSign, PieChart, LayoutDashboard, ShoppingCart, Users, Package, ScrollText, Tag, FileBarChart, PanelLeftClose, PanelLeft, Menu, X } from "lucide-react";
import Link from "next/link";
import { Toaster } from 'react-hot-toast';
import { CartProvider } from '@/contexts/CartContext';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { StoreProvider } from '@/contexts/StoreContext';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const navLink = (active: boolean, compact = false) =>
  `flex items-center gap-3 rounded-xl text-base font-semibold transition-colors ${
    compact ? 'px-3 py-2.5 justify-center' : 'px-3 py-3'
  } ${active ? 'bg-blue-50 text-blue-600' : 'text-gray-800 hover:bg-gray-100 active:bg-gray-100'}`;

const SIDEBAR_ITEMS_OWNER: { href: string; label: string; icon: React.ReactNode }[] = [
  { href: '/ventas', label: 'Ventas', icon: <DollarSign className="w-5 h-5 shrink-0" /> },
  { href: '/compras', label: 'Compras', icon: <ShoppingCart className="w-5 h-5 shrink-0" /> },
  { href: '/caja', label: 'Caja', icon: <PieChart className="w-5 h-5 shrink-0" /> },
  { href: '/personas', label: 'Personas', icon: <Users className="w-5 h-5 shrink-0" /> },
  { href: '/productos', label: 'Productos', icon: <Package className="w-5 h-5 shrink-0" /> },
  { href: '/movimientos', label: 'Movimientos', icon: <ScrollText className="w-5 h-5 shrink-0" /> },
  { href: '/categorias', label: 'Categorías', icon: <Tag className="w-5 h-5 shrink-0" /> },
  { href: '/reportes', label: 'Informes', icon: <FileBarChart className="w-5 h-5 shrink-0" /> },
  { href: '/dashboard', label: 'Panel', icon: <LayoutDashboard className="w-5 h-5 shrink-0" /> },
];

const MOBILE_BOTTOM_NAV: { href: string; label: string; icon: React.ReactNode }[] = [
  { href: '/ventas', label: 'Ventas', icon: <DollarSign className="w-6 h-6" /> },
  { href: '/compras', label: 'Compras', icon: <ShoppingCart className="w-6 h-6" /> },
  { href: '/caja', label: 'Caja', icon: <PieChart className="w-6 h-6" /> },
  { href: '/personas', label: 'Personas', icon: <Users className="w-6 h-6" /> },
];

function LayoutContent({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, profile, loading: authLoading } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarTooltip, setSidebarTooltip] = useState<{ label: string; x: number; y: number } | null>(null);

  const role = profile?.role === 'accountant' ? 'ACCOUNTANT' : profile?.role === 'store_user' ? 'OWNER' : null;
  const isAccountantArea = pathname?.startsWith('/accountant');
  const showSidebar = user && profile && pathname !== '/' && pathname !== '/login' && !(role === 'ACCOUNTANT' && isAccountantArea);
  const showMobileBottomNav = Boolean(showSidebar && role === 'OWNER');

  useEffect(() => {
    const saved = localStorage.getItem('sidebar_open');
    if (saved !== null) setSidebarOpen(saved === '1');
  }, []);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!authLoading && !user && pathname !== '/' && pathname !== '/login') {
      router.replace('/login');
    }
  }, [user, authLoading, pathname, router]);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileNavOpen]);

  const toggleSidebar = () => {
    const next = !sidebarOpen;
    setSidebarOpen(next);
    localStorage.setItem('sidebar_open', next ? '1' : '0');
  };

  const logout = async () => {
    const { supabase } = await import('@/lib/supabase');
    await supabase.auth.signOut();
    localStorage.removeItem('selected_client');
    router.replace('/login');
    router.refresh();
  };

  const handleNavItemMouseEnter = (e: React.MouseEvent, label: string) => {
    if (sidebarOpen) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setSidebarTooltip({
      label,
      x: rect.right + 8,
      y: rect.top + rect.height / 2,
    });
  };

  const handleNavItemMouseLeave = () => {
    setSidebarTooltip(null);
  };

  if (authLoading) return <html><body><div className="h-screen flex items-center justify-center text-gray-900">Cargando...</div></body></html>;

  if (user && !profile && pathname !== '/' && pathname !== '/login' && !pathname?.startsWith('/admin')) {
    return (
      <html lang="es">
        <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900`}>
          <div className="min-h-screen flex flex-col items-center justify-center p-4 text-center">
            <p className="text-gray-700 font-medium mb-2 text-lg">No tenés un perfil asignado.</p>
            <p className="text-base text-gray-500 mb-4">Contactá al administrador para que te asigne un comercio o rol.</p>
            <button
              onClick={logout}
              className="px-5 py-3 bg-gray-200 hover:bg-gray-300 rounded-xl text-base font-medium min-h-12"
            >
              Cerrar sesión
            </button>
          </div>
          <Toaster position="bottom-right" />
        </body>
      </html>
    );
  }

  const desktopPad = showSidebar
    ? (sidebarOpen ? 'md:pl-56' : 'md:pl-16')
    : '';
  // Ventas/Compras usan shell fixed sobre la bottom nav; el resto necesita padding inferior
  const fullBleedMobile = pathname === '/ventas' || pathname === '/compras';
  const mobileBottomPad = showMobileBottomNav && !fullBleedMobile
    ? 'pb-[calc(var(--mobile-nav-h)+env(safe-area-inset-bottom))] md:pb-0'
    : '';

  return (
    <html lang="es">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900`}>
        <StoreProvider>
        {showSidebar && (
          <>
            {/* Backdrop mobile */}
            {mobileNavOpen && (
              <button
                type="button"
                aria-label="Cerrar menú"
                className="fixed inset-0 z-40 bg-black/40 md:hidden"
                onClick={() => setMobileNavOpen(false)}
                data-print-hide
              />
            )}

            <aside
              className={`fixed top-0 left-0 z-50 h-[100dvh] bg-white border-r border-gray-200 flex flex-col transition-transform duration-200 md:transition-[width] md:duration-200 print:hidden
                w-[min(18rem,85vw)]
                ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full'}
                md:translate-x-0 md:z-40
                ${sidebarOpen ? 'md:w-56' : 'md:w-16'}
              `}
            >
              <div className={`flex h-16 items-center border-b border-gray-100 shrink-0 ${sidebarOpen ? 'justify-between px-3' : 'md:justify-center md:gap-1 md:px-1 justify-between px-3'}`}>
                <Link
                  href={role === 'OWNER' ? '/ventas' : '/accountant'}
                  className={`flex items-center min-w-0 shrink-0 gap-2`}
                  onClick={() => setMobileNavOpen(false)}
                >
                  <span className={`font-bold text-blue-600 ${sidebarOpen ? 'text-xl' : 'md:text-base text-xl'}`}>GS</span>
                  <span className={`font-bold text-gray-900 truncate ${sidebarOpen ? '' : 'md:hidden'}`}>Gestion Simple</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileNavOpen(false)}
                  className="md:hidden min-h-11 min-w-11 inline-flex items-center justify-center rounded-xl text-gray-600 hover:bg-gray-100"
                  aria-label="Cerrar menú"
                >
                  <X className="w-6 h-6" />
                </button>
                {sidebarOpen && (
                  <button
                    onClick={toggleSidebar}
                    className="hidden md:inline-flex p-2 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 shrink-0"
                    aria-label="Contraer menú"
                    title="Contraer menú"
                  >
                    <PanelLeftClose className="w-5 h-5" />
                  </button>
                )}
                {!sidebarOpen && (
                  <button
                    onClick={toggleSidebar}
                    className="hidden md:inline-flex p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 shrink-0"
                    aria-label="Expandir menú"
                    title="Expandir menú"
                  >
                    <PanelLeft className="w-4 h-4" />
                  </button>
                )}
              </div>
              <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-1">
                {role === 'OWNER' ? (
                  SIDEBAR_ITEMS_OWNER.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      title={item.label}
                      className={`${navLink(pathname === item.href, !sidebarOpen)} relative ${!sidebarOpen ? 'md:justify-center' : ''}`}
                      onClick={() => setMobileNavOpen(false)}
                      onMouseEnter={(e) => handleNavItemMouseEnter(e, item.label)}
                      onMouseLeave={handleNavItemMouseLeave}
                    >
                      {item.icon}
                      <span className={sidebarOpen ? '' : 'md:hidden'}>{item.label}</span>
                    </Link>
                  ))
                ) : (
                  <>
                    <Link
                      href="/accountant"
                      title="Dashboard"
                      className={`${navLink(pathname === '/accountant', !sidebarOpen)} relative`}
                      onClick={() => setMobileNavOpen(false)}
                      onMouseEnter={(e) => handleNavItemMouseEnter(e, 'Dashboard')}
                      onMouseLeave={handleNavItemMouseLeave}
                    >
                      <LayoutDashboard className="w-5 h-5 shrink-0" />
                      <span className={sidebarOpen ? '' : 'md:hidden'}>Dashboard</span>
                    </Link>
                    <Link
                      href="/accountant/clients"
                      title="Clientes"
                      className={`${navLink(pathname === '/accountant/clients', !sidebarOpen)} relative`}
                      onClick={() => setMobileNavOpen(false)}
                      onMouseEnter={(e) => handleNavItemMouseEnter(e, 'Clientes')}
                      onMouseLeave={handleNavItemMouseLeave}
                    >
                      <Users className="w-5 h-5 shrink-0" />
                      <span className={sidebarOpen ? '' : 'md:hidden'}>Clientes</span>
                    </Link>
                  </>
                )}
              </nav>
              {typeof document !== 'undefined' && sidebarTooltip && createPortal(
                <div
                  className="fixed z-[100] px-2 py-1 bg-gray-900 text-white text-xs font-medium rounded shadow-lg whitespace-nowrap pointer-events-none hidden md:block"
                  style={{
                    left: sidebarTooltip.x,
                    top: sidebarTooltip.y,
                    transform: 'translateY(-50%)',
                  }}
                >
                  {sidebarTooltip.label}
                </div>,
                document.body
              )}
              <div className="p-3 border-t border-gray-100 flex items-center justify-between gap-2 shrink-0 min-h-16">
                <div className={`flex items-center gap-2 px-3 py-2.5 bg-gray-100 rounded-xl text-sm font-bold text-gray-800 shrink-0 box-border ${sidebarOpen ? '' : 'md:px-2'}`}>
                  <User className="w-4 h-4 shrink-0" />
                  <span className={sidebarOpen ? '' : 'md:hidden'}>{role === 'OWNER' ? 'LOCAL' : 'CONTADOR'}</span>
                </div>
                <button
                  onClick={logout}
                  className="flex items-center justify-center shrink-0 min-h-11 min-w-11 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                  title="Cerrar Sesión"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </aside>
          </>
        )}

        {showMobileBottomNav && (
          <nav
            data-print-hide
            className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white border-t border-gray-200 flex items-stretch justify-around px-1 pt-1 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(0,0,0,0.06)]"
            style={{ minHeight: 'var(--mobile-nav-h)' }}
            aria-label="Navegación principal"
          >
            {MOBILE_BOTTOM_NAV.map((item) => {
              const active = pathname === item.href || pathname?.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex-1 flex flex-col items-center justify-center gap-0.5 min-h-14 rounded-xl mx-0.5 text-[11px] font-bold transition-colors ${
                    active ? 'text-blue-600 bg-blue-50' : 'text-gray-600 active:bg-gray-50'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className={`flex-1 flex flex-col items-center justify-center gap-0.5 min-h-14 rounded-xl mx-0.5 text-[11px] font-bold transition-colors ${
                mobileNavOpen ? 'text-blue-600 bg-blue-50' : 'text-gray-600 active:bg-gray-50'
              }`}
              aria-label="Abrir menú"
            >
              <Menu className="w-6 h-6" />
              <span>Menú</span>
            </button>
          </nav>
        )}

        <div className={`${showSidebar ? `${desktopPad} ${mobileBottomPad} min-h-screen transition-[padding] duration-200 print:pl-0 print:pb-0` : ''}`}>
          <CartProvider>
            {children}
          </CartProvider>
        </div>
        </StoreProvider>
        <Toaster position="bottom-center" containerClassName="mb-16 md:mb-0" />
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthProvider>
      <LayoutContent>{children}</LayoutContent>
    </AuthProvider>
  );
}
