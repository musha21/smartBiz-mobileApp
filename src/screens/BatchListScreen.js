import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, Alert } from 'react-native';
import { 
  Text, 
  Card, 
  Appbar, 
  ActivityIndicator,
  useTheme,
  Divider,
  Searchbar
} from 'react-native-paper';
import { useInventory } from '../store/InventoryContext';

const BatchListScreen = ({ navigation, route }) => {
  const { productId, productName } = route.params;
  const theme = useTheme();
  const { getBatches } = useInventory();
  
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const loadBatches = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getBatches(productId);
      setBatches(data || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch batches');
    } finally {
      setLoading(false);
    }
  }, [productId, getBatches]);

  useEffect(() => {
    loadBatches();
  }, [loadBatches]);

  const filteredBatches = batches.filter(b => 
    b.batchNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderBatch = ({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.batchRow}>
          <View>
            <Text variant="titleMedium" style={styles.batchNumber}>{item.batchNumber}</Text>
            <Text variant="bodySmall">Received: {new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
          <View style={styles.qtyContainer}>
            <Text variant="headlineSmall" style={styles.qtyText}>{item.qtyAvailable}</Text>
            <Text variant="labelSmall">Available</Text>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Stock Batches" subtitle={productName} />
      </Appbar.Header>

      <View style={styles.content}>
        <Searchbar
          placeholder="Search Batch #"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.search}
        />

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" />
          </View>
        ) : (
          <FlatList
            data={filteredBatches}
            renderItem={renderBatch}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <Text style={styles.emptyText}>
                {searchQuery ? 'No batches match your search.' : 'No batch history found for this product.'}
              </Text>
            }
            refreshing={loading}
            onRefresh={loadBatches}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 12,
  },
  search: {
    marginBottom: 12,
    elevation: 2,
  },
  listContent: {
    paddingBottom: 20,
  },
  card: {
    marginBottom: 10,
    backgroundColor: 'white',
    borderRadius: 8,
    elevation: 2,
  },
  batchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  batchNumber: {
    fontWeight: 'bold',
  },
  qtyContainer: {
    alignItems: 'center',
  },
  qtyText: {
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#888',
  },
});

export default BatchListScreen;
