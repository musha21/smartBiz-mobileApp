import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  StyleSheet, 
  View, 
  FlatList, 
  RefreshControl, 
  Alert,
  TouchableOpacity 
} from 'react-native';
import { 
  Card, 
  Text, 
  Searchbar, 
  FAB, 
  Badge, 
  useTheme, 
  ActivityIndicator,
  IconButton
} from 'react-native-paper';
import { Swipeable } from 'react-native-gesture-handler';
import { useInventory } from '../store/InventoryContext';

const ProductListScreen = ({ navigation }) => {
  const theme = useTheme();
  const { products, loading, fetchProducts, archiveProduct } = useInventory();
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  }, [fetchProducts]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter(product => 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [products, searchQuery]);

  const handleArchive = async (id) => {
    Alert.alert(
      'Archive Product',
      'Are you sure you want to archive this product?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Archive', 
          style: 'destructive',
          onPress: async () => {
            try {
              await archiveProduct(id);
            } catch (error) {
              Alert.alert('Error', 'Failed to archive product');
            }
          }
        }
      ]
    );
  };

  const renderRightActions = (id) => {
    return (
      <TouchableOpacity 
        style={styles.deleteAction} 
        onPress={() => handleArchive(id)}
      >
        <IconButton icon="archive-outline" iconColor="white" />
        <Text style={styles.actionText}>Archive</Text>
      </TouchableOpacity>
    );
  };

  const renderProductItem = ({ item }) => {
    const currentStock = item.availableStock ?? item.total_stock ?? 0;
    const isLowStock = currentStock <= (item.low_stock_limit || 0);
    
    return (
      <Swipeable renderRightActions={() => renderRightActions(item.id)}>
        <Card 
          style={styles.card} 
          onPress={() => navigation.navigate('ProductDetail', { productId: item.id })}
        >
          <Card.Content>
            <View style={styles.cardHeader}>
              <View style={{ flex: 1 }}>
                <Text variant="titleLarge" style={styles.productName}>{item.name}</Text>
                <Text variant="bodySmall" style={styles.sku}>SKU: {item.sku}</Text>
                {(item.categoryName || item.category) && (
                  <Text variant="bodySmall" style={styles.category}>{item.categoryName || item.category}</Text>
                )}
              </View>
              {isLowStock && (
                <Badge style={styles.badge} size={24}>Low</Badge>
              )}
            </View>
            
            <View style={styles.cardFooter}>
              <Text variant="headlineSmall" style={styles.price}>${(item.price || 0).toFixed(2)}</Text>
              <View style={styles.stockInfo}>
                <Text variant="bodyMedium" style={isLowStock ? { color: '#D32F2F', fontWeight: 'bold' } : {}}>
                  Available: {currentStock}
                </Text>
              </View>
            </View>

          </Card.Content>
        </Card>
      </Swipeable>
    );
  };

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Search by Name or SKU..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
      />

      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={item => item.id.toString()}
          renderItem={renderProductItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text variant="bodyLarge">No products found</Text>
            </View>
          }
        />
      )}

      <FAB
        icon="plus"
        label="Add Product"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="white"
        onPress={() => navigation.navigate('AddEditProduct')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchbar: {
    margin: 16,
    elevation: 2,
    backgroundColor: 'white',
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 80,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
    backgroundColor: 'white',
    borderRadius: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  productName: {
    fontWeight: 'bold',
  },
  sku: {
    color: '#666',
    marginTop: 2,
  },
  category: {
    color: '#888',
    fontStyle: 'italic',
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 8,
  },
  price: {
    fontWeight: 'bold',
    color: '#2e7d32',
  },
  stockInfo: {
    alignItems: 'flex-end',
  },
  badge: {
    backgroundColor: '#F44336',
    color: 'white',
    alignSelf: 'center',
    paddingHorizontal: 8,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  empty: {
    alignItems: 'center',
    marginTop: 50,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  deleteAction: {
    backgroundColor: '#F44336',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '92%',
    marginTop: 4,
    borderRadius: 8,
    marginRight: 16,
  },
  actionText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  }
});

export default ProductListScreen;
