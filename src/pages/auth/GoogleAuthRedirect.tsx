import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Activity } from 'lucide-react';

/**
 * Intermediate page that Google OAuth redirects to after a successful login.
 * The backend sets the auth cookie and redirects here.
 * This component forces an AuthContext refresh then navigates to home.
 */
export default function GoogleAuthRedirect() {
    const { refreshUser } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        refreshUser().then(() => {
            navigate('/', { replace: true });
        });
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 gap-4">
            <Activity className="h-12 w-12 text-emerald-600 animate-pulse" />
            <p className="text-stone-600 text-sm font-medium">Iniciando sesión con Google...</p>
        </div>
    );
}
