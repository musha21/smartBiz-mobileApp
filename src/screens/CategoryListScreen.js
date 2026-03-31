import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, Alert } from 'react-native';
import { 
  Text, 
  List, 
  FAB, 
  Portal, 
  Dialog, 
  TextInput, 
  Button, 
  Appbar, 
  ActivityIndicator,
  useTheme,
  IconButton
} from 'react-native-paper';
import { useInventory } from '../store/InventoryContext';

const CategoryListScreen = ({ navigation }) => {
  const theme = useTheme();
  const { categories, fetchCategories, addCategory, loading } = useInventory();
  
  const [showDialog, setShowDialog] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAddCategory = async () => {
    if (!newCategory.name) return;
    
    setSaving(true);
    try {
      await addCategory(newCategory);
      setShowDialog(false);
      setNewCategory({ name: '', description: '' });
      Alert.alert('Success', 'Category added');
    } catch (error) {
      Alert.alert('Error', 'Failed to add category');
    } finally {
      setSaving(false);
    }
  };

  const renderCategory = ({ item }) => (
    <List.Item
      title={item.categoryName || item.name}
      description={item.description || 'No description'}
      left={props => <List.Icon {...props} icon="tag-outline" />}
      right={props => (
        <IconButton 
          icon="chevron-right" 
          onPress={() => console.log('Edit Category', item.id)} 
        />
      )}
      style={styles.listItem}
    />
  );

  return (
    <View style={styles.container}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="Product Categories" />
      </Appbar.Header>

      {loading && categories.length === 0 ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategory}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No categories found. Add one below!</Text>
          }
        />
      )}

      <FAB
        icon="plus"
        label="New Category"
        style={styles.fab}
        onPress={() => setShowDialog(true)}
      />

      <Portal>
        <Dialog visible={showDialog} onDismiss={() => setShowDialog(false)}>
          <Dialog.Title>Add New Category</Dialog.Title>
          <Dialog.Content>
            <TextInput
              label="Category Name"
              value={newCategory.name}
              onChangeText={text => setNewCategory({ ...newCategory, name: text })}
              mode="outlined"
              style={styles.input}
              autoFocus
            />
            <TextInput
              label="Description (Optional)"
              value={newCategory.description}
              onChangeText={text => setNewCategory({ ...newCategory, description: text })}
              mode="outlined"
              style={styles.input}
              multiline
              numberOfLines={2}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setShowDialog(false)}>Cancel</Button>
            <Button 
              onPress={handleAddCategory} 
              loading={saving} 
              disabled={saving || !newCategory.name}
            >
              Add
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
  listContent: {
    padding: 8,
    paddingBottom: 100,
  },
  listItem: {
    backgroundColor: 'white',
    marginVertical: 4,
    borderRadius: 8,
    elevation: 1,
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
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  input: {
    marginBottom: 12,
  }
});

export default CategoryListScreen;
