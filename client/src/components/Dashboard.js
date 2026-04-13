import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getTransactions } from '../services/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#185FA5', '#1D9E75', '#D85A30', '#534AB7', '#854F0B', '#D4537E'];

const Dashboard = ({ onNavigate }) => {
  const { user, logoutUser } = useAuth();
  const [transactions, setTransactions] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await getTransactions();
        setTransactions(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const savings = totalIncome - totalExpense;

  const categoryData = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      const existing = acc.find(a => a.name === t.category);
      if (existing) existing.value += t.amount;
      else acc.push({ name: t.category, value: t.amount });
      return acc;
    }, []);

  const barData = [
    { name: 'Income', amount: totalIncome },
    { name: 'Expenses', amount: totalExpense },
    { name: 'Savings', amount: savings }
  ];

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.logo}>FinanceAI</h1>
        <div style={styles.headerRight}>
          <span style={styles.welcome}>Hi, {user?.name}!</span>
          <button style={styles.navBtn} onClick={() => onNavigate('transactions')}>Transactions</button>
          <button style={styles.logoutBtn} onClick={logoutUser}>Logout</button>
        </div>
      </div>

      <div style={styles.main}>
        {/* Metric Cards */}
        <div style={styles.cards}>
          <div style={styles.card}>
            <p style={styles.cardLabel}>Total Income</p>
            <p style={styles.cardValue}>${totalIncome.toFixed(2)}</p>
          </div>
          <div style={styles.card}>
            <p style={styles.cardLabel}>Total Expenses</p>
            <p style={styles.cardValue}>${totalExpense.toFixed(2)}</p>
          </div>
          <div style={{...styles.card, background: savings >= 0 ? '#e8f5e9' : '#ffebee'}}>
            <p style={styles.cardLabel}>Net Savings</p>
            <p style={{...styles.cardValue, color: savings >= 0 ? '#1D9E75' : '#D85A30'}}>
              ${savings.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Charts */}
        <div style={styles.charts}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Overview</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{fontSize: 12}}/>
                <YAxis tick={{fontSize: 12}}/>
                <Tooltip />
                <Bar dataKey="amount" fill="#185FA5" radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>Spending by Category</h3>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70}>
                    {categoryData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p style={styles.noData}>No expense data yet</p>
            )}
          </div>
        </div>

        {/* Recent Transactions */}
        <div style={styles.chartCard}>
          <div style={styles.tableHeader}>
            <h3 style={styles.chartTitle}>Recent Transactions</h3>
            <button style={styles.navBtn} onClick={() => onNavigate('transactions')}>
              + Add Transaction
            </button>
          </div>
          {transactions.length === 0 ? (
            <p style={styles.noData}>No transactions yet. Add one!</p>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Description</th>
                  <th style={styles.th}>Category</th>
                  <th style={styles.th}>Type</th>
                  <th style={styles.th}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.slice(0, 5).map(t => (
                  <tr key={t._id}>
                    <td style={styles.td}>{t.notes || t.category}</td>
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
  headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  welcome: { fontSize: '14px', color: '#666' },
  navBtn: { padding: '8px 16px', background: '#185FA5', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  logoutBtn: { padding: '8px 16px', background: '#D85A30', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' },
  main: { padding: '24px' },
  cards: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' },
  card: { background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  cardLabel: { margin: '0 0 8px', fontSize: '13px', color: '#666' },
  cardValue: { margin: 0, fontSize: '24px', fontWeight: 'bold', color: '#1a1a2e' },
  charts: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' },
  chartCard: { background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.08)' },
  chartTitle: { margin: '0 0 16px', fontSize: '15px', color: '#1a1a2e' },
  tableHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { textAlign: 'left', padding: '8px', fontSize: '12px', color: '#666', borderBottom: '1px solid #eee' },
  td: { padding: '10px 8px', fontSize: '14px', borderBottom: '1px solid #eee' },
  noData: { color: '#999', textAlign: 'center', padding: '20px' }
};

export default Dashboard;