import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import styles from './EmployeesPage.module.css';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ employeeId: '', fullName: '', email: '', department: '' });
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const fetchEmployees = async () => {
    setLoading(true);
    setError(null);
    try {
      const [empData, summaryData] = await Promise.all([
        api.get('/employees', { summary: 'true' }),
        api.get('/dashboard/summary'),
      ]);
      setEmployees(empData);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      await api.post('/employees', {
        employeeId: formData.employeeId.trim(),
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        department: formData.department.trim(),
      });
      setFormData({ employeeId: '', fullName: '', email: '', department: '' });
      setShowForm(false);
      await fetchEmployees();
    } catch (err) {
      setSubmitError(err.message || 'Failed to add employee');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, e) => {
    e.preventDefault();
    if (!window.confirm('Delete this employee? This will also remove their attendance records.')) return;
    setDeletingId(id);
    setError(null);
    try {
      await api.delete(`/employees/${id}`);
      setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete employee');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loading message="Loading employees…" />;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <h1 className={styles.pageTitle}>Employees</h1>
        <Button onClick={() => { setShowForm(!showForm); setSubmitError(null); }}>
          {showForm ? 'Cancel' : 'Add employee'}
        </Button>
      </div>

      {summary && (
        <div className={styles.dashboardSummary}>
          <div className={styles.summaryCard}>
            <span className={styles.summaryValue}>{summary.totalEmployees}</span>
            <span className={styles.summaryLabel}>Total employees</span>
          </div>
          <div className={styles.summaryCard}>
            <span className={styles.summaryValue}>{summary.totalAttendanceRecords}</span>
            <span className={styles.summaryLabel}>Attendance records</span>
          </div>
        </div>
      )}

      {error && <ErrorMessage message={error} onRetry={fetchEmployees} />}

      {showForm && (
        <Card title="New employee">
          <form onSubmit={handleSubmit} className={styles.form}>
            {submitError && <ErrorMessage message={submitError} />}
            <div className={styles.formRow}>
              <label className={styles.label}>Employee ID *</label>
              <input
                type="text"
                className={styles.input}
                value={formData.employeeId}
                onChange={(e) => setFormData((d) => ({ ...d, employeeId: e.target.value }))}
                required
                placeholder="e.g. EMP001"
              />
            </div>
            <div className={styles.formRow}>
              <label className={styles.label}>Full name *</label>
              <input
                type="text"
                className={styles.input}
                value={formData.fullName}
                onChange={(e) => setFormData((d) => ({ ...d, fullName: e.target.value }))}
                required
                placeholder="John Doe"
              />
            </div>
            <div className={styles.formRow}>
              <label className={styles.label}>Email *</label>
              <input
                type="email"
                className={styles.input}
                value={formData.email}
                onChange={(e) => setFormData((d) => ({ ...d, email: e.target.value }))}
                required
                placeholder="john@company.com"
              />
            </div>
            <div className={styles.formRow}>
              <label className={styles.label}>Department *</label>
              <input
                type="text"
                className={styles.input}
                value={formData.department}
                onChange={(e) => setFormData((d) => ({ ...d, department: e.target.value }))}
                required
                placeholder="Engineering"
              />
            </div>
            <div className={styles.formActions}>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Adding…' : 'Add employee'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card title={`All employees (${employees.length})`}>
        {employees.length === 0 ? (
          <EmptyState
            message="No employees yet. Add one to get started."
            action={!showForm && <Button onClick={() => setShowForm(true)}>Add employee</Button>}
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Present days</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.employeeId}</td>
                    <td>
                      <Link to={`/employees/${emp.id}`} className={styles.link}>
                        {emp.fullName}
                      </Link>
                    </td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td>{emp.totalPresentDays != null ? emp.totalPresentDays : '—'}</td>
                    <td>
                      <div className={styles.actions}>
                        <Link to={`/employees/${emp.id}`} className={styles.link}>Attendance</Link>
                        <Button
                          variant="danger"
                          onClick={(e) => handleDelete(emp.id, e)}
                          disabled={deletingId === emp.id}
                        >
                          {deletingId === emp.id ? 'Deleting…' : 'Delete'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
