import { useState, useEffect } from 'react';
import { getCategories, createCategory, deleteCategory } from '../../services/categoryService';

export function CategoryManager({ onClose }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');

  const load = () => getCategories().then(setCategories).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (!newName.trim()) return;
    try {
      await createCategory({ name: newName.trim() });
      setNewName('');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear categoría');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Eliminar esta categoría?')) return;
    try {
      await deleteCategory(id);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'No se puede eliminar');
    }
  };

  return (
    <div className="w-full max-w-md">
      <h3 className="mb-4 text-lg font-bold text-gray-800">Categorías</h3>
      <form onSubmit={handleAdd} className="mb-4 flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Nueva categoría"
          className="flex-1 rounded border border-gray-300 px-3 py-2"
        />
        <button type="submit" className="rounded bg-amber-600 px-4 py-2 text-white hover:bg-amber-700">
          Agregar
        </button>
      </form>
      {error && <p className="mb-2 text-sm text-red-600">{error}</p>}
      {loading ? (
        <p className="text-gray-500">Cargando...</p>
      ) : (
        <ul className="space-y-2">
          {categories.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between rounded border border-gray-200 bg-gray-50 px-3 py-2"
            >
              <span>{c.name}</span>
              <button
                onClick={() => handleDelete(c.id)}
                className="text-sm text-red-600 hover:text-red-800"
              >
                Eliminar
              </button>
            </li>
          ))}
          {categories.length === 0 && (
            <p className="text-gray-500">No hay categorías. Crea una para empezar.</p>
          )}
        </ul>
      )}
      <div className="mt-4 flex justify-end">
        <button
          onClick={onClose}
          className="rounded bg-gray-200 px-4 py-2 text-gray-700 hover:bg-gray-300"
        >
          Cerrar
        </button>
      </div>
    </div>
  );
}
