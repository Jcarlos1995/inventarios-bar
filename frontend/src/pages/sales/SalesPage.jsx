import { useState, useRef, useEffect } from 'react';
import { useMutation } from '@tanstack/react-query';
import { getProductByBarcode } from '../../services/productService';
import { createSale } from '../../services/saleService';
import { useAuthStore } from '../../store/authStore';
import { ReceiptPrint } from '../../components/sales/ReceiptPrint';

export function SalesPage() {
  const { user } = useAuthStore();
  const barcodeInputRef = useRef(null);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [cart, setCart] = useState([]);
  const [error, setError] = useState('');
  const [lastSale, setLastSale] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const [paymentType, setPaymentType] = useState('CASH');

  const createSaleMutation = useMutation({
    mutationFn: createSale,
    onSuccess: (data) => {
      setLastSale(data);
      setShowReceipt(true);
      setCart([]);
      setError('');
      barcodeInputRef.current?.focus();
    },
    onError: (err) => setError(err.response?.data?.message || 'Error al registrar venta'),
  });

  useEffect(() => {
    barcodeInputRef.current?.focus();
  }, []);

  const handleBarcodeSubmit = async (e) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;

    setBarcodeInput('');
    setError('');

    try {
      const product = await getProductByBarcode(code);
      const price = Number(product.salePrice);
      const stock = product.inventory?.quantity ?? 0;

      if (stock < 1) {
        setError(`${product.name}: sin stock`);
        return;
      }

      setCart((prev) => {
        const existing = prev.find((c) => c.productId === product.id);
        if (existing) {
          if (existing.quantity >= stock) {
            setError(`${product.name}: stock máximo ${stock}`);
            return prev;
          }
          return prev.map((c) =>
            c.productId === product.id
              ? { ...c, quantity: c.quantity + 1, subtotal: (c.quantity + 1) * price }
              : c
          );
        }
        return [...prev, { productId: product.id, product, quantity: 1, unitPrice: price, subtotal: price }];
      });
    } catch (err) {
      setError(err.response?.status === 404 ? 'Producto no encontrado' : 'Error al buscar producto');
    }

    barcodeInputRef.current?.focus();
  };

  const updateQuantity = (productId, delta) => {
    setCart((prev) => {
      return prev
        .map((c) => {
          if (c.productId !== productId) return c;
          const newQty = Math.max(0, c.quantity + delta);
          if (newQty === 0) return null;
          return { ...c, quantity: newQty, subtotal: newQty * c.unitPrice };
        })
        .filter(Boolean);
    });
    setError('');
  };

  const removeItem = (productId) => updateQuantity(productId, -999);

  const subtotal = cart.reduce((sum, c) => sum + c.subtotal, 0);
  const total = subtotal;

  const handleCheckout = () => {
    if (cart.length === 0) {
      setError('Agrega productos al carrito');
      return;
    }
    createSaleMutation.mutate({
      items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity, unitPrice: c.unitPrice })),
      discount: 0,
      paymentType,
    });
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleBarcodeSubmit(e);
    }
  };

  return (
    <div className="flex h-full gap-6">
      {/* Panel principal - escáner y carrito */}
      <div className="flex flex-1 flex-col">
        <h2 className="mb-4 text-2xl font-bold text-gray-800">Ventas</h2>

        {/* Input para lector de código de barras - plug & play */}
        <form onSubmit={handleBarcodeSubmit} className="mb-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">Escanea o escribe código:</label>
            <input
              ref={barcodeInputRef}
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Pasa el código de barras..."
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
              autoFocus
            />
            <button
              type="submit"
              className="rounded-lg bg-amber-600 px-4 py-2 font-medium text-white hover:bg-amber-700"
            >
              Agregar
            </button>
          </div>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </form>

        {/* Carrito */}
        <div className="flex flex-1 flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
          <div className="border-b border-gray-200 bg-gray-50 px-4 py-2">
            <h3 className="font-semibold text-gray-800">Carrito ({cart.length} productos)</h3>
          </div>
          <div className="flex-1 overflow-auto p-4">
            {cart.length === 0 ? (
              <p className="text-center text-gray-500">Escanea productos para agregar</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 text-left text-gray-600">
                    <th className="pb-2">Producto</th>
                    <th className="pb-2 text-right">Cant</th>
                    <th className="pb-2 text-right">P.Unit</th>
                    <th className="pb-2 text-right">Subtotal</th>
                    <th className="w-24 pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {cart.map((item) => (
                    <tr key={item.productId} className="border-b border-gray-100">
                      <td className="py-2">{item.product?.name}</td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => updateQuantity(item.productId, -1)}
                            className="h-6 w-6 rounded bg-gray-200 hover:bg-gray-300"
                          >
                            -
                          </button>
                          <span className="min-w-[2ch]">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, 1)}
                            className="h-6 w-6 rounded bg-gray-200 hover:bg-gray-300"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="text-right">${Number(item.unitPrice).toFixed(2)}</td>
                      <td className="text-right font-medium">${Number(item.subtotal).toFixed(2)}</td>
                      <td>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-red-600 hover:text-red-800"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <div className="border-t border-gray-200 bg-gray-50 p-4">
            <div className="mb-3 flex items-center gap-2">
              <label className="text-sm text-gray-600">Pago:</label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="rounded border border-gray-300 px-2 py-1 text-sm"
              >
                <option value="CASH">Efectivo</option>
                <option value="CARD">Tarjeta</option>
                <option value="TRANSFER">Transferencia</option>
                <option value="MIXED">Mixto</option>
              </select>
            </div>
            <div className="mb-3 flex justify-between text-lg font-bold">
              <span>Total:</span>
              <span>${total.toFixed(2)}</span>
            </div>
            <button
              onClick={handleCheckout}
              disabled={cart.length === 0 || createSaleMutation.isPending}
              className="w-full rounded-lg bg-green-600 py-3 font-medium text-white hover:bg-green-700 disabled:bg-gray-400"
            >
              {createSaleMutation.isPending ? 'Procesando...' : 'Cobrar e imprimir recibo'}
            </button>
          </div>
        </div>
      </div>

      {/* Modal recibo */}
      {showReceipt && lastSale && (
        <ReceiptPrint sale={lastSale} onClose={() => setShowReceipt(false)} />
      )}
    </div>
  );
}
