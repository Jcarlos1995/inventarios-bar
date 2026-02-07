import { useState, useEffect } from 'react';
import { getCategories } from '../../services/categoryService';
import { createCategory } from '../../services/categoryService';

const UNITS = [
  { value: 'UNIT', label: 'Unidad' },
  { value: 'BOTTLE', label: 'Botella' },
  { value: 'LITER', label: 'Litro' },
  { value: 'ML', label: 'Mililitro' },
  { value: 'CASE', label: 'Caja' },
];

export function ProductForm({ product, onSubmit, onCancel }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [form, setForm] = useState({
    name: '',
    sku: '',
    barcode: '',
    description: '',
    categoryId: '',
    unit: 'UNIT',
    costPrice: 0,
    salePrice: 0,
    minStock: 0,
  });

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name ?? '',
        sku: product.sku ?? '',
        barcode: product.barcode ?? '',
        description: product.description ?? '',
        categoryId: product.categoryId ?? '',
        unit: product.unit ?? 'UNIT',
        costPrice: Number(product.costPrice) ?? 0,
        salePrice: Number(product.salePrice) ?? 0,
        minStock: Number(product.minStock) ?? 0,
      });
    } else {
      setForm({
        name: '',
        sku: '',
        barcode: '',
        description: '',
        categoryId: categories[0]?.id ?? '',
        unit: 'UNIT',
        costPrice: 0,
        salePrice: 0,
        minStock: 0,
      });
    }
  }, [product, categories]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === 'costPrice' || name === 'salePrice' || name === 'minStock' ? Number(value) || 0 : value,
    }));
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    try {
      const cat = await createCategory({ name: newCategoryName.trim() });
      setCategories((prev) => [...prev, cat]);
      setForm((prev) => ({ ...prev, categoryId: cat.id }));
      setNewCategoryName('');
      setShowNewCategory(false);
    } catch (err) {
      alert(err.response?.data?.message || 'Error al crear categoría');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      alert('El nombre es obligatorio');
      return;
    }
    let categoryId = form.categoryId;
    if (categoryId === '__new__' && newCategoryName.trim()) {
      try {
        const cat = await createCategory({ name: newCategoryName.trim() });
        categoryId = cat.id;
        setCategories((prev) => [...prev, cat]);
      } catch (err) {
        alert(err.response?.data?.message || 'Error al crear categoría');
        return;
      }
    } else if (!categoryId || categoryId === '__new__') {
      alert('Selecciona o crea una categoría');
      return;
    }
    onSubmit({
      ...form,
      categoryId,
      sku: form.sku?.trim() || null,
      barcode: form.barcode?.trim() || null,
      description: form.description?.trim() || null,
    });
  };

  if (loading) return <div className="p-4 text-center text-gray-500">Cargando categorías...</div>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Nombre *</label>
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
          placeholder="Ej: Corona 355ml"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">SKU</label>
          <input
            type="text"
            name="sku"
            value={form.sku}
            onChange={handleChange}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            placeholder="Código interno"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Código de barras</label>
          <input
            type="text"
            name="barcode"
            value={form.barcode}
            onChange={handleChange}
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
            placeholder="EAN/UPC para escáner"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Categoría *</label>
        <div className="mt-1 flex gap-2">
          <select
            name="categoryId"
            value={form.categoryId}
            onChange={(e) => {
              if (e.target.value === '__new__') {
                setShowNewCategory(true);
              } else {
                handleChange(e);
                setShowNewCategory(false);
              }
            }}
            required
            className="flex-1 rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          >
            <option value="">Seleccionar...</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
            <option value="__new__">+ Nueva categoría</option>
          </select>
        </div>
        {showNewCategory && (
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="Nombre de la categoría"
              className="flex-1 rounded border border-gray-300 px-3 py-2"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="rounded bg-amber-600 px-3 py-2 text-white hover:bg-amber-700"
            >
              Crear
            </button>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Unidad de medida</label>
        <select
          name="unit"
          value={form.unit}
          onChange={handleChange}
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
        >
          {UNITS.map((u) => (
            <option key={u.value} value={u.value}>
              {u.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">Precio costo</label>
          <input
            type="number"
            name="costPrice"
            value={form.costPrice || ''}
            onChange={handleChange}
            min="0"
            step="0.01"
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Precio venta *</label>
          <input
            type="number"
            name="salePrice"
            value={form.salePrice || ''}
            onChange={handleChange}
            min="0"
            step="0.01"
            required
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700">Stock mínimo</label>
          <input
            type="number"
            name="minStock"
            value={form.minStock || ''}
            onChange={handleChange}
            min="0"
            className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700">Descripción</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          rows="2"
          className="mt-1 w-full rounded border border-gray-300 px-3 py-2 focus:border-amber-500 focus:outline-none"
        />
      </div>

      <div className="flex justify-end gap-2 border-t pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="rounded border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-50"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="rounded bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"
        >
          {product ? 'Guardar' : 'Crear producto'}
        </button>
      </div>
    </form>
  );
}
