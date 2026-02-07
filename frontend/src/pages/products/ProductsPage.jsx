import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../../services/productService';
import { ProductForm } from '../../components/products/ProductForm';
import { CategoryManager } from '../../components/products/CategoryManager';

export function ProductsPage() {
  const queryClient = useQueryClient();
  const [showInactive, setShowInactive] = useState(false);
  const [search, setSearch] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showCategories, setShowCategories] = useState(false);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', showInactive],
    queryFn: () => getProducts(showInactive),
  });

  const createMutation = useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setShowForm(false);
    },
    onError: (err) => alert(err.response?.data?.message || 'Error al crear'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateProduct(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
      setShowForm(false);
      setEditingProduct(null);
    },
    onError: (err) => alert(err.response?.data?.message || 'Error al actualizar'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['products'] }),
    onError: (err) => alert(err.response?.data?.message || 'Error al desactivar'),
  });

  const filteredProducts = products.filter(
    (p) =>
      p.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = (form) => {
    if (editingProduct) {
      updateMutation.mutate({ id: editingProduct.id, data: form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleDesactivar = (product) => {
    if (confirm(`¿Desactivar "${product.name}"? No aparecerá en ventas.`)) {
      deleteMutation.mutate(product.id);
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Productos</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, código o barras..."
            className="rounded border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-200"
          />
          <label className="flex items-center gap-1 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
              className="rounded"
            />
            Ver desactivados
          </label>
          <button
            onClick={() => setShowCategories(true)}
            className="rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            Categorías
          </button>
          <button
            onClick={() => {
              setEditingProduct(null);
              setShowForm(true);
            }}
            className="rounded bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            + Nuevo producto
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Cargando productos...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            {products.length === 0
              ? 'No hay productos. Crea uno para empezar.'
              : 'No hay resultados para tu búsqueda.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-600">Producto</th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-600">Cód. barras</th>
                  <th className="px-4 py-2 text-left text-xs font-medium uppercase text-gray-600">Categoría</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-600">Stock</th>
                  <th className="px-4 py-2 text-right text-xs font-medium uppercase text-gray-600">P. venta</th>
                  <th className="px-4 py-2 text-center text-xs font-medium uppercase text-gray-600">Estado</th>
                  <th className="px-4 py-2"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 bg-white">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className={!p.isActive ? 'bg-gray-50' : ''}>
                    <td className="px-4 py-3">
                      <div>
                        <span className="font-medium text-gray-900">{p.name}</span>
                        {p.sku && <span className="ml-1 text-xs text-gray-500">({p.sku})</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.barcode || '-'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{p.category?.name ?? '-'}</td>
                    <td className="px-4 py-3 text-right text-sm">{p.inventory?.quantity ?? 0}</td>
                    <td className="px-4 py-3 text-right font-medium">${Number(p.salePrice).toFixed(2)}</td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline rounded px-2 py-0.5 text-xs ${
                          p.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {p.isActive ? 'Activo' : 'Desactivado'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEdit(p)}
                          className="text-amber-600 hover:text-amber-800"
                          title="Editar"
                        >
                          ✎
                        </button>
                        {p.isActive && (
                          <button
                            onClick={() => handleDesactivar(p)}
                            className="text-red-600 hover:text-red-800"
                            title="Desactivar"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal formulario producto */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-auto rounded-lg bg-white p-6 shadow-xl">
            <h3 className="mb-4 text-lg font-bold text-gray-800">
              {editingProduct ? 'Editar producto' : 'Nuevo producto'}
            </h3>
            <ProductForm
              product={editingProduct}
              onSubmit={handleSubmit}
              onCancel={handleCloseForm}
            />
          </div>
        </div>
      )}

      {/* Modal categorías */}
      {showCategories && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-auto rounded-lg bg-white p-6 shadow-xl">
            <CategoryManager onClose={() => setShowCategories(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
