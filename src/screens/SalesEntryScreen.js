import React, { useState, useEffect, useCallback } from 'react';
import { 
  StyleSheet, 
  View, 
  FlatList, 
  TouchableOpacity, 
  ScrollView,
  Alert
} from 'react-native';
import { 
  TextInput, 
  Button, 
  List, 
  IconButton, 
  Text, 
  useTheme, 
  Card,
  Divider,
  ActivityIndicator,
} from 'react-native-paper';
import { productApi } from '../api/productApi';
import { invoiceApi } from '../api/invoiceApi';

const SalesEntryScreen = ({ navigation }) => {
  const theme = useTheme();
  const [allProducts, setAllProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const data = await productApi.getProducts();
    setAllProducts(data || []);
  };

  const addToCart = (product, quantity = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...product, quantity }];
    });
  };

  const updateQuantity = (id, delta) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(0, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmit = async () => {
    if (cart.length === 0) {
      Alert.alert('Error', 'Cart is empty');
      return;
    }

    setLoading(true);
    const result = await invoiceApi.createInvoice({
      customerName: 'Quick Sale',
      date: new Date().toISOString().split('T')[0],
      items: cart,
      totalAmount: totalAmount,
      status: 'PAID'
    });

    setLoading(false);
    if (result.success) {
      Alert.alert('Success', 'Invoice created successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    }
  };

  const filteredProducts = allProducts.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Sales Entry" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          label="Search Product"
          value={searchQuery}
          onChangeText={setSearchQuery}
          mode="outlined"
          style={styles.search}
          right={<TextInput.Icon icon="magnify" />}
        />

        {searchQuery.length > 0 && (
          <Card style={styles.resultsCard}>
            {filteredProducts.slice(0, 5).map(product => (
              <List.Item
                key={product.id}
                title={product.name}
                description={`$${(product.price || 0).toFixed(2)} - Stock: ${product.availableStock ?? product.total_stock ?? product.stock ?? 0}`}
                onPress={() => {
                  addToCart(product);
                  setSearchQuery('');
                }}
                left={props => <List.Icon {...props} icon="plus-circle-outline" />}
              />
            ))}
          </Card>
        )}

        <Text variant="titleMedium" style={styles.sectionTitle}>Selected Items</Text>
        {cart.length === 0 ? (
          <Text style={styles.emptyText}>No items added. Use search to add products.</Text>
        ) : (
          cart.map(item => (
            <Card key={item.id} style={styles.itemCard}>
              <View style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text variant="bodyLarge" style={{ fontWeight: 'bold' }}>{item.name}</Text>
                  <Text variant="bodySmall">${(item.price || 0).toFixed(2)} each</Text>
                </View>
                <View style={styles.qtyControls}>
                  <IconButton icon="minus-circle-outline" size={20} onPress={() => updateQuantity(item.id, -1)} />
                  <Text variant="bodyLarge">{item.quantity}</Text>
                  <IconButton icon="plus-circle-outline" size={20} onPress={() => updateQuantity(item.id, 1)} />
                </View>
                <Text variant="bodyLarge" style={styles.itemTotal}>
                  ${((item.price || 0) * (item.quantity || 0)).toFixed(2)}
                </Text>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <Card style={styles.footer}>
        <View style={styles.totalRow}>
          <Text variant="headlineSmall">Total:</Text>
          <Text variant="headlineSmall" style={{ color: theme.colors.primary, fontWeight: 'bold' }}>
            ${(totalAmount || 0).toFixed(2)}
          </Text>
        </View>
        <Button 
          mode="contained" 
          onPress={handleSubmit} 
          loading={loading}
          disabled={loading || cart.length === 0}
          style={styles.submitBtn}
        >
          Submit Sale
        </Button>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 16,
    paddingBottom: 200,
  },
  search: {
    marginBottom: 8,
  },
  resultsCard: {
    marginBottom: 16,
    elevation: 4,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 8,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    color: '#888',
    fontStyle: 'italic',
  },
  itemCard: {
    marginBottom: 8,
    padding: 8,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  itemTotal: {
    width: 70,
    textAlign: 'right',
    fontWeight: 'bold',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    elevation: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  submitBtn: {
    paddingVertical: 6,
  }
});

export default SalesEntryScreen;
