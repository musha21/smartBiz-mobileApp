import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { productApi } from '../api/productApi';
import { categoryApi } from '../api/categoryApi';

const InventoryContext = createContext();

export const InventoryProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await productApi.getProducts();
      setProducts(data || []);
    } catch (err) {
      setError('Failed to fetch products');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await categoryApi.getCategories();
      setCategories(data || []);
    } catch (err) {
      console.error('Failed to fetch categories:', err);
    }
  }, []);

  const addCategory = useCallback(async (categoryData) => {
    try {
      const newCategory = await categoryApi.createCategory(categoryData);
      setCategories(prev => [...prev, newCategory]);
      return newCategory;
    } catch (err) {
      console.error('Error adding category:', err);
      throw err;
    }
  }, []);

  const addProduct = useCallback(async (productData) => {
    try {
      const newProduct = await productApi.createProduct(productData);
      setProducts(prev => [...prev, newProduct]);
      return newProduct;
    } catch (err) {
      console.error('Error adding product:', err);
      throw err;
    }
  }, []);

  const archiveProduct = useCallback(async (productId) => {
    try {
      await productApi.archiveProduct(productId);
      setProducts(prev => prev.filter(p => p.id !== productId));
    } catch (err) {
      console.error('Error archiving product:', err);
      throw err;
    }
  }, []);

  const getBatches = useCallback(async (productId) => {
    try {
      return await productApi.fetchBatches(productId);
    } catch (err) {
      console.error('Error fetching batches:', err);
      throw err;
    }
  }, []);

  const addBatch = useCallback(async (batchData) => {
    try {
      const newBatch = await productApi.addBatch(batchData);
      // Update local product stock if necessary
      setProducts(prev => prev.map(p => {
        if (p.id === batchData.productId) {
          return { ...p, total_stock: (p.total_stock || 0) + batchData.qtyAvailable };
        }
        return p;
      }));
      return newBatch;
    } catch (err) {
      console.error('Error adding batch:', err);
      throw err;
    }
  }, []);

  const value = useMemo(() => ({
    products,
    categories,
    loading,
    error,
    fetchProducts,
    fetchCategories,
    addCategory,
    addProduct,
    archiveProduct,
    getBatches,
    addBatch,
  }), [products, categories, loading, error, fetchProducts, fetchCategories, addCategory, addProduct, archiveProduct, getBatches, addBatch]);


  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
