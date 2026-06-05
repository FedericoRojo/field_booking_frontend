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
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuth } from "../contexts/AuthContext";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Layout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const isAdmin = user?.role_id === "ADMIN";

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
    //{ name: "Turnos Fijos", href: "/admin/fixed-turns", icon: Calendar },
    { name: "Disponibilidad", href: "/admin/availability", icon: Activity },
  ];

  const links = isAdmin ? adminLinks : clientLinks;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-stone-200 flex-shrink-0 flex flex-col">
        <div className="p-6 border-b border-stone-200">
          <h1 className="text-xl font-bold tracking-tight text-emerald-700 flex items-center gap-2">
            <Activity className="w-6 h-6" />
            SportsBook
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
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 md:p-8 max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
