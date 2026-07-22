import { useState, useEffect } from "react";
import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import {
  Calendar,
  LayoutDashboard,
  Settings,
  User as UserIcon,
  Link2,
  LogOut,
  Activity,
  LogIn,
  PlusCircle,
  BarChart,
  Wallet,
  Cog,
  Menu,
  X
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuth } from "../contexts/AuthContext";
import { useTenant } from "../contexts/TenantContext";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { loading, error, tenant } = useTenant();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isAdmin = user?.role_id === "ADMIN";

  // Cerrar menú móvil al cambiar de ruta
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const clientLinks = [
    { name: "Reservar Cancha", href: "/", icon: Calendar },
    { name: "Mis Reservas", href: "/dashboard", icon: UserIcon },
    { name: "Perfil", href: "/profile", icon: Link2 },
  ];

  const adminLinks = [
    { name: "Horarios", href: "/admin", icon: LayoutDashboard },
    { name: "Métricas", href: "/admin/metrics", icon: BarChart },
    { name: "Reserva Manual", href: "/admin/manual-booking", icon: PlusCircle },
    { name: "Recursos", href: "/admin/resources", icon: Settings },
    { name: "Disponibilidad", href: "/admin/availability", icon: Activity },
    { name: "Pagos", href: "/admin/payments", icon: Wallet },
    { name: "Configuración", href: "/admin/settings", icon: Cog },
  ];

  const links = isAdmin ? adminLinks : clientLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Activity className="w-8 h-8 text-emerald-600 animate-pulse" />
          <p className="text-stone-500 font-medium">Cargando plataforma...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-red-100 max-w-md text-center">
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Activity className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-stone-900 mb-2">Error de conexión</h2>
          <p className="text-stone-600 mb-6">No se pudo conectar con el servidor para obtener la configuración del sitio.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-stone-900 text-white rounded-lg text-sm font-medium hover:bg-stone-800 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans flex flex-col md:flex-row relative">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-white border-b border-stone-200 sticky top-0 z-30">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-emerald-700 flex items-center gap-2">
            <Activity className="w-6 h-6" />
            {tenant?.profile.name}
          </h1>
          <p className="text-xs text-stone-500 mt-1 uppercase tracking-wider font-semibold">
            {isAdmin ? "Portal de Administrador" : "Portal de Cliente"}
          </p>
        </div>
        <button
          onClick={() => {
            const willOpen = !isMobileMenuOpen;
            setIsMobileMenuOpen(willOpen);
            if (willOpen) {
              window.scrollTo({ top: 0, behavior: "smooth" });
            }
          }}
          className="p-2 text-stone-600 hover:bg-stone-100 rounded-lg transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside 
        className={cn(
          "w-full md:w-64 bg-white md:border-r border-stone-200 flex-shrink-0 flex-col md:relative z-20",
          "md:flex", // Siempre visible en desktop
          isMobileMenuOpen ? "flex border-b shadow-sm" : "hidden" // Toggle en móvil
        )}
      >
        <div className="hidden md:block p-6 border-b border-stone-200">
          <h1 className="text-xl font-bold tracking-tight text-emerald-700 flex items-center gap-2">
            <Activity className="w-6 h-6" />
            {tenant?.profile.name}
          </h1>
          <p className="text-xs text-stone-500 mt-1 uppercase tracking-wider font-semibold">
            {isAdmin ? "Portal de Administrador" : "Portal de Cliente"}
          </p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.href;
            return (
              <Link
                key={link.name}
                to={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900",
                )}
              >
                <Icon
                  className={cn(
                    "w-5 h-5",
                    isActive ? "text-emerald-600" : "text-stone-400",
                  )}
                />
                {link.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-stone-200">
          {user ? (
            <div className="space-y-2">
              <div className="px-3 py-2 text-sm font-medium text-stone-900 truncate">
                {user.name}
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 transition-colors"
              >
                <LogOut className="w-5 h-5 text-stone-400" />
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 transition-colors"
            >
              <LogIn className="w-5 h-5 text-stone-400" />
              Iniciar Sesión
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto w-full">
        <div className="p-4 md:p-8 max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
