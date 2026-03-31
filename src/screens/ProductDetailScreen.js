import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, ScrollView, FlatList, Alert } from 'react-native';
import { 
  Text, 
  Card, 
  DataTable, 
  FAB, 
  Portal, 
  Dialog, 
  TextInput, 
  Button, 
  Appbar, 
  ActivityIndicator,
  useTheme,
  Divider,
  IconButton
} from 'react-native-paper';
import { useInventory } from '../store/InventoryContext';

const ProductDetailScreen = ({ navigation, route }) => {
  const { productId } = route.params;
  const theme = useTheme();
  const { products, getBatches, addBatch } = useInventory();
  
  const [product, setProduct] = useState(null);
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBatchDialog, setShowBatchDialog] = useState(false);
  const [newBatch, setNewBatch] = useState({ number: '', qty: '' });
  const [addingBatch, setAddingBatch] = useState(false);

  const fetchProductDetails = useCallback(async () => {
    setLoading(true);
    try {
      const foundProduct = products.find(p => p.id === productId);
      setProduct(foundProduct);
      
      const batchList = await getBatches(productId);
      setBatches(batchList || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch product details');
    } finally {
      setLoading(false);
    }
  }, [productId, products, getBatches]);

  useEffect(() => {
    fetchProductDetails();
  }, [fetchProductDetails]);

  const handleAddBatch = async () => {
    if (!newBatch.number || !newBatch.qty) {
      Alert.alert('Error', 'Please enter both batch number and quantity');
      return;
    }

    setAddingBatch(true);
    try {
      await addBatch({
        productId,
        batchNumber: newBatch.number,
        qtyAvailable: parseInt(newBatch.qty, 10),
      });
      setShowBatchDialog(false);
      setNewBatch({ number: '', qty: '' });
      fetchProductDetails(); // Refresh
      Alert.alert('Success', 'Batch added successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to add batch');
    } finally {
      setAddingBatch(false);
    }
  };

  if (loading && !product) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.centered}>
        <Text>Product not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={product.name} subtitle={product.sku} />
        <Appbar.Action icon="pencil" onPress={() => navigation.navigate('AddEditProduct', { product })} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Card style={styles.infoCard}>
          <Card.Content>
            <View style={styles.infoRow}>
              <View>
                <Text variant="labelLarge" style={styles.label}>Category</Text>
                <Text variant="bodyLarge">{product.categoryName || product.category || 'N/A'}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text variant="labelLarge" style={styles.label}>Price</Text>
                <Text variant="headlineSmall" style={styles.price}>${(product.price || 0).toFixed(2)}</Text>
              </View>
            </View>
            
            <Divider style={styles.divider} />
            
            <View style={styles.infoRow}>
              <View>
                <Text variant="labelLarge" style={styles.label}>Low Stock Limit</Text>
                <Text variant="bodyLarge">{product.low_stock_limit}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text variant="labelLarge" style={styles.label}>Total Stock</Text>
                <Text variant="headlineSmall" style={(product.availableStock || product.total_stock || 0) <= product.low_stock_limit ? styles.lowStockText : styles.stockText}>
                  {product.availableStock ?? product.total_stock ?? 0}
                </Text>
              </View>
            </View>

          </Card.Content>
        </Card>

        <View style={styles.sectionHeader}>
          <Text variant="titleLarge" style={styles.sectionTitle}>Batch History</Text>
          <Button 
            mode="text" 
            onPress={() => navigation.navigate('BatchList', { productId: product.id, productName: product.name })}
          >
            Manage All
          </Button>
        </View>

        
        <Card style={styles.batchCard}>
          <DataTable>
            <DataTable.Header>
              <DataTable.Title>Batch #</DataTable.Title>
              <DataTable.Title numeric>Qty</DataTable.Title>
              <DataTable.Title numeric>Date</DataTable.Title>
            </DataTable.Header>

            {batches.map((batch) => (
              <DataTable.Row key={batch.id}>
                <DataTable.Cell>{batch.batchNumber}</DataTable.Cell>
                <DataTable.Cell numeric>{batch.qtyAvailable}</DataTable.Cell>
                <DataTable.Cell numeric>
                  {new Date(batch.createdAt).toLocaleDateString()}
                </DataTable.Cell>
              </DataTable.Row>
            ))}

            {batches.length === 0 && (
              <DataTable.Row>
                <DataTable.Cell style={{ justifyContent: 'center' }}>No batches found</DataTable.Cell>
              </DataTable.Row>
            )}
          </DataTable>
        </Card>
      </ScrollView>

      <FAB
        icon="plus-box"
        label="Add Stock"
        style={styles.fab}
        onPress={() => setShowBatchDialog(true)}
      />

      <Portal>
        <Dialog visible={showBatchDialog} onDismiss={() => setShowBatchDialog(false)}>
          <Dialog.Title>Add New Stock Arrival</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Batch Number"
              value={newBatch.number}
              onChangeText={text => setNewBatch({ ...newBatch, number: text })}
              mode="outlined"
              style={styles.dialogInput}
              autoFocus
            />
            <TextInput
              label="Quantity"
              value={newBatch.qty}
              onChangeText={text => setNewBatch({ ...newBatch, qty: text })}
              mode="outlined"
              keyboardType="numeric"
              style={styles.dialogInput}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowBatchDialog(false)}>Cancel</Button>
            <Button 
              onPress={handleAddBatch} 
              loading={addingBatch} 
              disabled={addingBatch || !newBatch.number || !newBatch.qty}
            >
              Add Batch
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
  },
  infoCard: {
    marginBottom: 20,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    color: '#666',
    marginBottom: 4,
  },
  price: {
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  stockText: {
    fontWeight: 'bold',
  },
  lowStockText: {
    fontWeight: 'bold',
    color: '#D32F2F',
  },
  divider: {
    marginVertical: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontWeight: 'bold',
  },

  batchCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    overflow: 'hidden',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  dialogInput: {
    marginBottom: 12,
  }
});

export default ProductDetailScreen;
