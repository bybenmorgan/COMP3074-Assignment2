import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { Button, Keyboard, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const Drawer = createDrawerNavigator();

function MainScreen() {
  const [hoursWorked, setHoursWorked] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [taxRate, setTaxRate] = useState('');
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  function calculatePay() {
    Keyboard.dismiss();
    setResults(null);
    setError('');

    const inputs = [
      { label: 'Hours worked', value: hoursWorked },
      { label: 'Hourly rate', value: hourlyRate },
      { label: 'Tax rate', value: taxRate },
    ];
    const values = [];

    for (const input of inputs) {
      const trimmedValue = input.value.trim();

      if (trimmedValue === '') {
        setError(`${input.label} is required.`);
        return;
      }

      const numericValue = Number(trimmedValue);

      if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(trimmedValue) || !Number.isFinite(numericValue)) {
        setError(`${input.label} must be a valid number.`);
        return;
      }

      if (numericValue < 0) {
        setError(`${input.label} must be zero or greater.`);
        return;
      }

      values.push(numericValue);
    }

    const [hours, rate, taxPercentage] = values;

    if (taxPercentage > 100) {
      setError('Tax rate must be between 0 and 100%.');
      return;
    }

    const regularPay = Math.min(hours, 40) * rate;
    const overtimePay = Math.max(hours - 40, 0) * rate * 1.5;
    const totalPay = regularPay + overtimePay;
    const tax = regularPay * (taxPercentage / 100);

    if (![regularPay, overtimePay, totalPay, tax].every(Number.isFinite)) {
      setError('These values are too large. Enter smaller hours or hourly rate.');
      return;
    }

    setResults({ regularPay, overtimePay, totalPay, tax });
  }

  return (
    <ScrollView
      style={styles.calculator}
      contentContainerStyle={styles.form}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, styles.calculatorTitle]}>Pay Calculator</Text>

      <Text style={styles.label}>Hours worked</Text>
      <TextInput
        style={styles.input}
        accessibilityLabel="Hours worked"
        keyboardType="decimal-pad"
        value={hoursWorked}
        onChangeText={setHoursWorked}
      />

      <Text style={styles.label}>Hourly rate ($)</Text>
      <TextInput
        style={styles.input}
        accessibilityLabel="Hourly rate ($)"
        keyboardType="decimal-pad"
        value={hourlyRate}
        onChangeText={setHourlyRate}
      />

      <Text style={styles.label}>Tax rate (%)</Text>
      <TextInput
        style={styles.input}
        accessibilityLabel="Tax rate (%)"
        keyboardType="decimal-pad"
        value={taxRate}
        onChangeText={setTaxRate}
      />

      <Button title="Calculate" onPress={calculatePay} color="#1D3557" />

      {error !== '' && (
        <Text style={styles.error} accessibilityRole="alert" accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}

      {results !== null && (
        <View style={styles.results}>
          <Text style={styles.resultsTitle}>Results</Text>
          {[
            ['Regular pay', results.regularPay],
            ['Overtime pay', results.overtimePay],
            ['Total pay', results.totalPay],
            ['Tax', results.tax],
          ].map(([label, amount]) => (
            <View key={label} style={styles.resultRow}>
              <Text style={styles.resultLabel}>{label}</Text>
              <Text style={styles.resultAmount}>${amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function AboutScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.name}>Benjamin Morgan</Text>
      <Text style={styles.studentId}>Student ID: 101579211</Text>
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <NavigationContainer>
        <Drawer.Navigator initialRouteName="Main">
          <Drawer.Screen name="Main" component={MainScreen} />
          <Drawer.Screen name="About" component={AboutScreen} />
        </Drawer.Navigator>
        <StatusBar style="dark" />
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  calculator: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  form: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 32,
  },
  calculatorTitle: {
    color: '#1D3557',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1D3557',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#64748B',
    borderRadius: 6,
    color: '#1D3557',
    fontSize: 18,
    padding: 12,
    marginBottom: 16,
  },
  error: {
    color: '#B91C1C',
    fontSize: 16,
    marginTop: 16,
  },
  results: {
    marginTop: 24,
  },
  resultsTitle: {
    color: '#1D3557',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  resultLabel: {
    fontSize: 18,
    color: '#1D3557',
    marginRight: 12,
  },
  resultAmount: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1D3557',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1D3557',
    textAlign: 'center',
  },
  studentId: {
    fontSize: 20,
    color: '#457B9D',
    marginTop: 15,
    textAlign: 'center',
  },
});
