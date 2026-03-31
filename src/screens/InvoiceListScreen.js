import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl } from 'react-native';
import { 
  Appbar, 
  Searchbar, 
  SegmentedButtons, 
  Chip, 
  List, 
  FAB, 
  ActivityIndicator, 
  Text,
  useTheme
} from 'react-native-paper';
import { invoiceApi } from '../api/invoiceApi';

const InvoiceListScreen = ({ navigation }) => {
  const theme = useTheme();
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const fetchInvoices = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    
    try {
      const data = await invoiceApi.getInvoices();
      setInvoices(data || []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter(invoice => {
      const matchesSearch = 
        invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        invoice.customerName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'ALL' || 
        (invoice.status?.toUpperCase() === statusFilter);
      
      return matchesSearch && matchesStatus;
    });
  }, [invoices, searchQuery, statusFilter]);

  const getStatusColor = (status) => {
    switch (status?.toUpperCase()) {
      case 'PAID': return '#4CAF50'; // Green
      case 'UNPAID': return '#F44336'; // Red
      default: return '#9E9E9E'; // Gray
    }
  };

  const renderInvoiceItem = ({ item }) => (
    <List.Item
      title={`${item.invoiceNumber} - ${item.customerName}`}
      description={`Amount: $${(item.amount || item.totalAmount || 0).toFixed(2)} | Due: ${item.dueDate || 'N/A'}`}
      left={props => <List.Icon {...props} icon="file-document-outline" />}
      right={() => (
        <View style={styles.chipContainer}>
          <Chip 
            textStyle={{ color: 'white' }}
            style={{ backgroundColor: getStatusColor(item.status) }}
          >
            {item.status}
          </Chip>
        </View>
      )}
      onPress={() => console.log('View Invoice', item.id)}
    />
  );

  return (
    <View style={styles.container}>
      {/* Header components */}
      <View style={styles.header}>
        <Searchbar
          placeholder="Search number or customer"
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchbar}
        />
        
        <SegmentedButtons
          value={statusFilter}
          onValueChange={setStatusFilter}
          style={styles.segmentedButtons}
          buttons={[
            { value: 'ALL', label: 'ALL' },
            { value: 'UNPAID', label: 'UNPAID' },
            { value: 'PAID', label: 'PAID' },
          ]}
        />
      </View>

      {/* Invoice List */}
      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" />
        </View>
      ) : (
        <FlatList
          data={filteredInvoices}
          keyExtractor={item => item.id.toString()}
          renderItem={renderInvoiceItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchInvoices(true)}
            />
          }
          ListEmptyComponent={
            <View style={styles.listEmpty}>
              <Text variant="bodyLarge">No invoices found.</Text>
            </View>
          }
        />
      )}

      {/* Floating Action Button */}
      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        color="white"
        onPress={() => navigation.navigate('CreateInvoice')}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    padding: 12,
    gap: 12,
  },
  searchbar: {
    elevation: 2,
  },
  segmentedButtons: {
    marginBottom: 8,
  },
  chipContainer: {
    justifyContent: 'center',
    marginRight: 8,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listEmpty: {
    padding: 20,
    alignItems: 'center',
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});

export default InvoiceListScreen;
