import { prisma } from '../config/database.js';

export const getProducts = async (req, res) => {
  try {
    const includeInactive = req.query.all === 'true';
    const products = await prisma.product.findMany({
      where: includeInactive ? {} : { isActive: true },
      include: { category: true, inventory: true },
      orderBy: { name: 'asc' },
    });
    res.json({ data: products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProduct = async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { category: true, inventory: true },
    });
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json({ data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/** Busca producto por código de barras o SKU (para escáner plug & play) */
export const getProductByBarcode = async (req, res) => {
  try {
    const { barcode } = req.params;
    const product = await prisma.product.findFirst({
      where: {
        isActive: true,
        OR: [
          { barcode: barcode },
          { sku: barcode },
        ],
      },
      include: { category: true, inventory: true },
    });
    if (!product) return res.status(404).json({ message: 'Producto no encontrado' });
    res.json({ data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getProductsByCategory = async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      where: { categoryId: req.params.categoryId, isActive: true },
      include: { category: true, inventory: true },
      orderBy: { name: 'asc' },
    });
    res.json({ data: products });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const product = await prisma.product.create({
      data: req.body,
      include: { category: true },
    });
    await prisma.inventory.create({ data: { productId: product.id, quantity: 0 } });
    res.status(201).json({ data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProduct = async (req, res) => {
  try {
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data: req.body,
      include: { category: true, inventory: true },
    });
    res.json({ data: product });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    await prisma.product.update({
      where: { id: req.params.id },
      data: { isActive: false },
    });
    res.json({ message: 'Producto desactivado' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
