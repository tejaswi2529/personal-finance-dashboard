import React, { useState, useEffect } from 'react';
import { getTransactions, addTransaction, deleteTransaction } from '../services/api';

const Transactions = ({ onNavigate }) => {
  const [transactions, setTransactions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    accountId: '000000000000000000000001',
    amount: '',
    category: 'Dining',
    type: 'expense',
    notes: ''
  });

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await getTransactions();
      setTransactions(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await addTransaction({...form, amount: parseFloat(form.amount)});
      setForm({ accountId: '000000000000000000000001', amount: '', category: 'Dining', type: 'expense', notes: '' });
      setShowForm(false);
      fetchTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteTransaction(id);
      fetchTransactions();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.logo}>FinanceAI</h1>
        <div style={styles.headerRight}>
          <button style={styles.navBtn} onClick={() => onNavigate('dashboard')}>Dashboard</button>
          <button style={styles.addBtn} onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ Add Transaction'}
          </button>
        </div>
      </div>

      <div style={styles.main}>
        {/* Add Form */}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>New Transaction</h3>
            <form onSubmit={handleAdd}>
              <div style={styles.formGrid}>
                <div>
                  <label style={styles.label}>Amount</label>
                  <input
                    style={styles.input}
                    type="number"
                    placeholder="0.00"
                    value={form.amount}
                    onChange={(e) => setForm({...form, amount: e.target.value})}
                    required
                  />
                </div>
                <div>
                  <label style={styles.label}>Category</label>
                  <select
                    style={styles.input}
                    value={form.category}
                    onChange={(e) => setForm({...form, category: e.target.value})}
                  >
                    <option>Dining</option>
                    <option>Transport</option>
                    <option>Shopping</option>
                    <option>Entertainment</option>
                    <option>Utilities</option>
                    <option>Salary</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Type</label>
                  <select
                    style={styles.input}
                    value={form.type}
                    onChange={(e) => setForm({...form, type: e.target.value})}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
                <div>
                  <label style={styles.label}>Notes</label>
                  <input
                    style={styles.input}
                    type="text"
                    placeholder="Description..."
                    value={form.notes}
                    onChange={(e) => setForm({...form, notes: e.target.value})}
                  />
                </div>
              </div>
              <button style={styles.submitBtn} type="submit">Add Transaction</button>
            </form>
          </div>
        )}

        {/* Transactions List */}
        <div style={styles.listCard}>
          <h3 style={styles.formTitle}>All Transactions</h3>
          {transactions.length === 0 ? (
            <p style={styles.noData}>No transactions yet. Add one!</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Notes</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Amount</th>
                  <th style={styles.th}>Date</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t._id}>
                    <td style={styles.td}>{t.notes || '-'}</td>
                    <td style={styles.td}>{t.category}</td>
                    <td style={styles.td}>
                      <span style={{
                        color: t.type === 'income' ? '#1D9E75' : '#D85A30',
                        fontWeight: 'bold'
                      }}>
                        {t.type}
                      </span>
                    </td>
                    <td style={{
                      ...styles.td,
                      color: t.type === 'income' ? '#1D9E75' : '#D85A30',
                      fontWeight: 'bold'
                    }}>
                      {t.type === 'income' ? '+' : '-'}${t.amount}
                    </td>
                    <td style={styles.td}>
                      {new Date(t.date).toLocaleDateString()}
                    </td>
                    <td style={styles.td}>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => handleDelete(t._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', background: '#f0f2f5' },
  header: { background: 'white', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.1)' },
  logo: { margin: 0, color: '#185FA5', fontSize: '22px' },
  headerRight: { display: 'flex', gap: '12px' },
  navBtn: { padding: '8px 16px', background: '#185FA5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  addBtn: { padding: '8px 16px', background: '#1D9E75', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  main: { padding: '24px' },
  formCard: { background: 'white', padding: '24px', borderRadius: '12px', marginBottom: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  formTitle: { margin: '0 0 16px', fontSize: '16px', color: '#1a1a2e' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  label: { display: 'block', fontSize: '12px', color: '#666', marginBottom: '6px' },
  input: { width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' },
  submitBtn: { padding: '10px 24px', background: '#185FA5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px' },
  listCard: { background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '10px 8px', fontSize: '12px', color: '#666', borderBottom: '2px solid #eee' },
  td: { padding: '12px 8px', fontSize: '14px', borderBottom: '1px solid #eee' },
  deleteBtn: { padding: '4px 12px', background: '#ffebee', color: '#D85A30', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px' },
  noData: { color: '#999', textAlign: 'center', padding: '40px' }
};

export default Transactions; 
