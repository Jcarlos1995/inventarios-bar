import { prisma } from '../config/database.js';

export const getSales = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const sales = await prisma.sale.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true } },
        items: { include: { product: { select: { name: true, barcode: true } } } },
      },
    });
    res.json({ data: sales });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSale = async (req, res) => {
  try {
    const sale = await prisma.sale.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, name: true } },
        items: { include: { product: true } },
      },
    });
    if (!sale) return res.status(404).json({ message: 'Venta no encontrada' });
    res.json({ data: sale });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSalesByDate = async (req, res) => {
  try {
    const { start, end } = req.query;
    const sales = await prisma.sale.findMany({
      where: {
        createdAt: {
          gte: start ? new Date(start) : new Date(new Date().setHours(0, 0, 0, 0)),
          lte: end ? new Date(end) : new Date(),
        },
      },
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { name: true } }, items: true },
    });
    res.json({ data: sales });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSale = async (req, res) => {
  try {
    const { items, discount = 0, paymentType, notes } = req.body;
    const userId = req.user.id;

    if (!items?.length) {
      return res.status(400).json({ message: 'La venta debe tener al menos un producto' });
    }

    const total = items.reduce(
      (sum, i) => sum + Number(i.quantity) * Number(i.unitPrice),
      0
    );
    const finalTotal = Math.max(0, Number(total) - Number(discount || 0));

    const sale = await prisma.$transaction(async (tx) => {
      const saleCreated = await tx.sale.create({
        data: {
          userId,
          total: finalTotal,
          discount: Number(discount || 0),
          paymentType: paymentType || 'CASH',
          notes: notes || null,
        },
      });

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          include: { inventory: true },
        });
        if (!product) throw new Error(`Producto ${item.productId} no encontrado`);

        const qty = parseInt(item.quantity);
        const price = Number(item.unitPrice);
        const inventoryQty = product.inventory?.quantity ?? 0;

        if (inventoryQty < qty) {
          throw new Error(`Stock insuficiente de ${product.name} (hay ${inventoryQty}, pediste ${qty})`);
        }

        await tx.saleItem.create({
          data: {
            saleId: saleCreated.id,
            productId: product.id,
            quantity: qty,
            unitPrice: price,
            subtotal: qty * price,
          },
        });

        const newQty = inventoryQty - qty;
        await tx.inventory.upsert({
          where: { productId: product.id },
          create: { productId: product.id, quantity: newQty },
          update: { quantity: newQty },
        });

        await tx.inventoryLog.create({
          data: {
            productId: product.id,
            userId,
            type: 'SALE',
            quantity: -qty,
            previousQty: inventoryQty,
            newQty,
            saleId: saleCreated.id,
          },
        });
      }

      return tx.sale.findUnique({
        where: { id: saleCreated.id },
        include: {
          user: { select: { name: true } },
          items: { include: { product: { select: { name: true, barcode: true } } } },
        },
      });
    });

    res.status(201).json({ data: sale });
  } catch (error) {
    if (error.message?.includes('Stock insuficiente') || error.message?.includes('no encontrado')) {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: error.message });
  }
};
