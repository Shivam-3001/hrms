import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import Card from '../components/Card';
import Button from '../components/Button';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import ErrorMessage from '../components/ErrorMessage';
import styles from './EmployeeDetailPage.module.css';

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ date: '', status: 'PRESENT' });
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [filterFrom, setFilterFrom] = useState('');
  const [filterTo, setFilterTo] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const attParams = {};
      if (filterFrom) attParams.fromDate = filterFrom;
      if (filterTo) attParams.toDate = filterTo;
      const [empRes, attRes] = await Promise.all([
        api.get(`/employees/${id}`),
        api.get(`/employees/${id}/attendance`, Object.keys(attParams).length ? attParams : undefined),
      ]);
      setEmployee(empRes);
      setAttendance(attRes);
    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setEmployee(null);
    setAttendance([]);
    setError(null);
    fetchData();
  }, [id]);

  useEffect(() => {
    if (!filterFrom && !filterTo) return;
    fetchData();
  }, [filterFrom, filterTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);
    try {
      await api.post(`/employees/${id}/attendance`, {
        date: formData.date,
        status: formData.status,
      });
      setFormData({ date: '', status: 'PRESENT' });
      setShowForm(false);
      await fetchData();
    } catch (err) {
      setSubmitError(err.message || 'Failed to mark attendance');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    try {
      return new Date(dateStr).toLocaleDateString('en-IN', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  if (loading) return <Loading message="Loading…" />;
  if (error && !employee) {
    return (
      <div className={styles.page}>
        <ErrorMessage message={error} onRetry={() => navigate('/')} />
        <Button variant="secondary" onClick={() => navigate('/')}>Back to employees</Button>
      </div>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const totalPresent = attendance.filter((a) => a.status === 'PRESENT').length;
  const totalAbsent = attendance.filter((a) => a.status === 'ABSENT').length;

  return (
    <div className={styles.page}>
      <div className={styles.pageHeader}>
        <Button variant="secondary" onClick={() => navigate('/')}>← Back to employees</Button>
      </div>

      <Card>
        <div className={styles.employeeInfo}>
          <h1 className={styles.employeeName}>{employee?.fullName}</h1>
          <dl className={styles.meta}>
            <div>
              <dt>Employee ID</dt>
              <dd>{employee?.employeeId}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{employee?.email}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{employee?.department}</dd>
            </div>
            {attendance.length > 0 && (
              <>
                <div>
                  <dt>Total present days</dt>
                  <dd className={styles.presentCount}>{totalPresent}</dd>
                </div>
                <div>
                  <dt>Total absent days</dt>
                  <dd className={styles.absentCount}>{totalAbsent}</dd>
                </div>
              </>
            )}
          </dl>
        </div>
      </Card>

      {error && <ErrorMessage message={error} onRetry={fetchData} />}

      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Attendance</h2>
        <Button onClick={() => { setShowForm(!showForm); setSubmitError(null); }}>
          {showForm ? 'Cancel' : 'Mark attendance'}
        </Button>
      </div>

      {showForm && (
        <Card title="Mark attendance">
          <form onSubmit={handleSubmit} className={styles.form}>
            {submitError && <ErrorMessage message={submitError} />}
            <div className={styles.formRow}>
              <label className={styles.label}>Date *</label>
              <input
                type="date"
                className={styles.input}
                value={formData.date}
                onChange={(e) => setFormData((d) => ({ ...d, date: e.target.value }))}
                required
                max={today}
              />
            </div>
            <div className={styles.formRow}>
              <label className={styles.label}>Status *</label>
              <select
                className={styles.input}
                value={formData.status}
                onChange={(e) => setFormData((d) => ({ ...d, status: e.target.value }))}
              >
                <option value="PRESENT">Present</option>
                <option value="ABSENT">Absent</option>
              </select>
            </div>
            <div className={styles.formActions}>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving…' : 'Save'}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card title={`Attendance records (${attendance.length})`}>
        <div className={styles.filterRow}>
          <label className={styles.filterLabel}>Filter by date</label>
          <div className={styles.filterInputs}>
            <input
              type="date"
              className={styles.input}
              value={filterFrom}
              onChange={(e) => setFilterFrom(e.target.value)}
              aria-label="From date"
            />
            <span className={styles.filterSep}>to</span>
            <input
              type="date"
              className={styles.input}
              value={filterTo}
              onChange={(e) => setFilterTo(e.target.value)}
              aria-label="To date"
            />
            <Button
              variant="secondary"
              type="button"
              onClick={() => { setFilterFrom(''); setFilterTo(''); }}
            >
              Clear
            </Button>
          </div>
        </div>
        {attendance.length === 0 ? (
          <EmptyState
            message={filterFrom || filterTo ? 'No attendance in this date range.' : 'No attendance records yet. Mark attendance to get started.'}
            action={!showForm && !filterFrom && !filterTo && <Button onClick={() => setShowForm(true)}>Mark attendance</Button>}
          />
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((rec) => (
                  <tr key={rec.id}>
                    <td>{formatDate(rec.date)}</td>
                    <td>
                      <span className={rec.status === 'PRESENT' ? styles.statusPresent : styles.statusAbsent}>
                        {rec.status}
                      </span>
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
