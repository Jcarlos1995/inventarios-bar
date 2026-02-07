import { useEffect, useRef } from 'react';

/**
 * Recibo optimizado para impresora térmica 80mm.
 * Usa window.print() - selecciona la impresora térmica como destino.
 */
export function ReceiptPrint({ sale, onClose }) {
  const printRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      window.print();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  if (!sale) return null;

  const formatDate = (d) => {
    const dt = new Date(d);
    return dt.toLocaleString('es-MX', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  const formatMoney = (n) => `$${Number(n).toFixed(2)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] overflow-auto rounded-lg bg-white p-4 shadow-xl">
        <div ref={printRef} className="receipt-print">
          <div className="receipt-content">
            <div className="text-center text-xs">
              <h2 className="text-lg font-bold">INVENTARIOS BAR</h2>
              <p className="text-[10px] text-gray-500">Recibo de venta</p>
            </div>
            <div className="my-3 border-b border-dashed border-gray-400 text-[10px]">
              <p>Fecha: {formatDate(sale.createdAt)}</p>
              <p>Venta #: {sale.id.slice(-8).toUpperCase()}</p>
              <p>Cajero: {sale.user?.name || '-'}</p>
            </div>
            <div className="border-b border-dashed border-gray-400 py-2 text-[10px]">
              <div className="mb-1 flex justify-between font-semibold">
                <span>Producto</span>
                <span className="flex gap-6">
                  <span>Cant</span>
                  <span>Subtotal</span>
                </span>
              </div>
              {sale.items?.map((item) => (
                <div key={item.id} className="flex justify-between py-0.5">
                  <span className="flex-1 truncate">{item.product?.name}</span>
                  <span className="flex gap-4">
                    <span>{item.quantity}</span>
                    <span>{formatMoney(item.subtotal)}</span>
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-2 text-[10px]">
              <div className="flex justify-between">
                <span>Subtotal:</span>
                <span>{formatMoney(sale.total + (sale.discount || 0))}</span>
              </div>
              {sale.discount > 0 && (
                <div className="flex justify-between text-amber-600">
                  <span>Descuento:</span>
                  <span>-{formatMoney(sale.discount)}</span>
                </div>
              )}
              <div className="mt-1 flex justify-between border-t border-gray-800 pt-1 text-sm font-bold">
                <span>TOTAL:</span>
                <span>{formatMoney(sale.total)}</span>
              </div>
              <div className="mt-2 flex justify-between text-[9px]">
                <span>Pago:</span>
                <span>{sale.paymentType || 'EFECTIVO'}</span>
              </div>
            </div>
            <div className="mt-4 border-t border-dashed border-gray-400 pt-3 text-center text-[9px] text-gray-500">
              <p>¡Gracias por su compra!</p>
            </div>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2 print:hidden">
          <button
            onClick={() => window.print()}
            className="rounded bg-amber-600 px-4 py-2 text-white hover:bg-amber-700"
          >
            Imprimir de nuevo
          </button>
          <button
            onClick={onClose}
            className="rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}
