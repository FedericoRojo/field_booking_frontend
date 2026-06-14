import { useState } from 'react';
import { Pencil, X, Check, Loader2, User as UserIcon, Phone, Mail } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!user) {
    return (
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold text-stone-900">Perfil</h1>
        <p className="text-stone-600">Inicia sesión para ver tu cuenta.</p>
      </section>
    );
  }

  const handleEditClick = () => {
    setName(user.name);
    setPhone(user.phone ?? '');
    setError('');
    setSuccess(false);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
  };

  const handleSave = async () => {
    setError('');
    setSuccess(false);

    if (!name.trim()) {
      setError('El nombre es requerido.');
      return;
    }
    if (!phone.trim()) {
      setError('El teléfono es requerido.');
      return;
    }

    setSaving(true);
    try {
      await updateUser({ name: name.trim(), phone: phone.trim() });
      setSuccess(true);
      setIsEditing(false);
    } catch (err: any) {
      setError(err?.message ?? 'Error al guardar los cambios.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Perfil</h1>
          <p className="text-stone-600 mt-1">
            {isEditing ? 'Editá tus datos.' : 'Revisá tus datos.'}
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleEditClick}
            className="flex items-center gap-2 text-sm font-medium text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-4 py-2 rounded-xl transition-colors"
          >
            <Pencil className="w-4 h-4" />
            Editar
          </button>
        )}
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          Datos actualizados correctamente.
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
          <h2 className="text-sm uppercase tracking-wide text-stone-500 font-semibold">
            Datos del usuario
          </h2>

          {/* Nombre */}
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-xs font-medium text-stone-500 uppercase tracking-wide">
              <UserIcon className="w-3.5 h-3.5" />
              Nombre
            </label>
            {isEditing ? (
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                placeholder="Tu nombre"
                disabled={saving}
              />
            ) : (
              <p className="text-stone-900 font-medium text-sm">{user.name}</p>
            )}
          </div>

          {/* Email (solo lectura) */}
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-xs font-medium text-stone-500 uppercase tracking-wide">
              <Mail className="w-3.5 h-3.5" />
              Correo electrónico
            </label>
            <p className="text-stone-900 font-medium text-sm">{user.email}</p>
          </div>

          {/* Teléfono */}
          <div className="space-y-1">
            <label className="flex items-center gap-1.5 text-xs font-medium text-stone-500 uppercase tracking-wide">
              <Phone className="w-3.5 h-3.5" />
              Teléfono
            </label>
            {isEditing ? (
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                placeholder="Ej: 1123456789"
                disabled={saving}
              />
            ) : (
              <p className="text-stone-900 font-medium text-sm">
                {user.phone ?? <span className="text-stone-400 italic">No configurado</span>}
              </p>
            )}
          </div>

          {/* Acciones de edición */}
          {isEditing && (
            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 text-sm font-medium bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white px-4 py-2 rounded-xl transition-colors"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                {saving ? 'Guardando…' : 'Guardar'}
              </button>
              <button
                onClick={handleCancel}
                disabled={saving}
                className="flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-stone-800 bg-stone-100 hover:bg-stone-200 disabled:opacity-50 px-4 py-2 rounded-xl transition-colors"
              >
                <X className="w-4 h-4" />
                Cancelar
              </button>
            </div>
          )}
        </article>
      </div>
    </section>
  );
}
