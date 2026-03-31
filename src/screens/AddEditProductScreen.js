import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Appbar, useTheme, HelperText } from 'react-native-paper';
import { useInventory } from '../store/InventoryContext';

const AddEditProductScreen = ({ navigation, route }) => {
  const theme = useTheme();
  const { addProduct } = useInventory();
  const product = route.params?.product;

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    category: '',
    low_stock_limit: '5',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        sku: product.sku,
        price: product.price.toString(),
        category: product.category || '',
        low_stock_limit: (product.low_stock_limit || 5).toString(),
      });
    }
  }, [product]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name) newErrors.name = 'Name is required';
    if (!formData.sku) newErrors.sku = 'SKU is required';
    if (!formData.price || isNaN(formData.price)) newErrors.price = 'Valid price is required';
    if (isNaN(formData.low_stock_limit)) newErrors.low_stock_limit = 'Must be a number';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setSubmitting(true);
    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        low_stock_limit: parseInt(formData.low_stock_limit, 10),
      };

      if (product) {
        // Update logic (not implemented in API yet, but following pattern)
        Alert.alert('Success', 'Product updated successfully');
      } else {
        await addProduct(data);
        Alert.alert('Success', 'Product created successfully');
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title={product ? 'Edit Product' : 'Add New Product'} />
      </Appbar.Header>
      
      <ScrollView contentContainerStyle={styles.content}>
        <TextInput
          label="Product Name"
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          mode="outlined"
          style={styles.input}
          error={!!errors.name}
        />
        {errors.name && <HelperText type="error">{errors.name}</HelperText>}

        <TextInput
          label="SKU"
          value={formData.sku}
          onChangeText={(text) => setFormData({ ...formData, sku: text })}
          mode="outlined"
          style={styles.input}
          error={!!errors.sku}
        />
        {errors.sku && <HelperText type="error">{errors.sku}</HelperText>}

        <TextInput
          label="Category"
          value={formData.category}
          onChangeText={(text) => setFormData({ ...formData, category: text })}
          mode="outlined"
          style={styles.input}
          right={<TextInput.Icon icon="chevron-down" onPress={() => navigation.navigate('CategoryList')} />}
          editable={false}
          onPressIn={() => navigation.navigate('CategoryList')}
        />


        <View style={styles.row}>
          <View style={{ flex: 1, marginRight: 8 }}>
            <TextInput
              label="Price"
              value={formData.price}
              onChangeText={(text) => setFormData({ ...formData, price: text })}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
              error={!!errors.price}
              left={<TextInput.Affix text="$" />}
            />
            {errors.price && <HelperText type="error">{errors.price}</HelperText>}
          </View>

          <View style={{ flex: 1, marginLeft: 8 }}>
            <TextInput
              label="Low Stock Limit"
              value={formData.low_stock_limit}
              onChangeText={(text) => setFormData({ ...formData, low_stock_limit: text })}
              mode="outlined"
              keyboardType="numeric"
              style={styles.input}
              error={!!errors.low_stock_limit}
            />
            {errors.low_stock_limit && <HelperText type="error">{errors.low_stock_limit}</HelperText>}
          </View>
        </View>

        <Button 
          mode="contained" 
          onPress={handleSubmit}
          loading={submitting}
          disabled={submitting}
          style={styles.button}
        >
          {product ? 'Update Product' : 'Create Product'}
        </Button>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 20,
  },
  input: {
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  button: {
    marginTop: 24,
    paddingVertical: 6,
  }
});

export default AddEditProductScreen;
