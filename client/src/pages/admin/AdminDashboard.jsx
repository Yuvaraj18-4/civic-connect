import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fetchIssues as getIssues } from '../../services/issueService';
import { fetchAnalytics as getAnalytics, updateIssueStatus, updateIssueDepartment } from '../../services/adminService';
import { DEPARTMENTS } from '../../config/constants';
import { Bar, Doughnut } from 'react-chartjs-2';
import { 
    Chart as ChartJS, 
    CategoryScale, 
    LinearScale, 
    BarElement, 
    Title, 
    Tooltip, 
    Legend, 
    ArcElement 
} from 'chart.js';
import { 
    FaShieldAlt, 
    FaClipboardList, 
    FaCheckCircle, 
    FaUsers, 
    FaExclamationCircle, 
    FaExclamationTriangle,
    FaEye,
    FaSearch
} from 'react-icons/fa';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        totalReports: 0,
        resolutionRate: 0,
        activeCitizens: 0,
        pendingAction: 0
    });
    const [issues, setIssues] = useState([]);
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [searchTerm, setSearchTerm] = useState('');
    const [updateNotice, setUpdateNotice] = useState('');
    const [errorNotice, setErrorNotice] = useState('');
    const [loading, setLoading] = useState(true);
    const [chartData, setChartData] = useState({
        status: null,
        category: null
    });

    const departments = DEPARTMENTS;

    const calculateStats = (data) => {
        const total = data.length;
        const resolved = data.filter(i => i.status === 'Resolved').length;
        const pending = data.filter(i => i.status === 'New' || i.status === 'In Progress').length;

        setStats(prev => ({
            ...prev,
            totalReports: total,
            resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
            pendingAction: pending
        }));
    };

    const prepareChartData = (data) => {
        // Status Counts
        const statusCounts = { 'New': 0, 'In Progress': 0, 'Resolved': 0 };
        data.forEach(issue => {
            if (statusCounts[issue.status] !== undefined) {
                statusCounts[issue.status]++;
            }
        });

        const statusChart = {
            labels: ['New', 'In Progress', 'Resolved'],
            datasets: [{
                label: 'Issues',
                data: [statusCounts['New'], statusCounts['In Progress'], statusCounts['Resolved']],
                backgroundColor: ['#6366f1', '#f59e0b', '#10b981'],
                borderRadius: 6,
                barThickness: 36,
            }]
        };

        // Category Counts
        const categoryCounts = {};
        data.forEach(issue => {
            categoryCounts[issue.category] = (categoryCounts[issue.category] || 0) + 1;
        });

        const categoryChart = {
            labels: Object.keys(categoryCounts),
            datasets: [{
                data: Object.values(categoryCounts),
                backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#64748b'],
                borderWidth: 0,
            }]
        };

        setChartData({
            status: statusChart,
            category: categoryChart
        });
    };

    const fetchDashboardData = useCallback(async () => {
        try {
            setLoading(true);
            setErrorNotice('');
            const [issuesRes, analyticsRes] = await Promise.all([
                getIssues(),
                getAnalytics()
            ]);
            const data = Array.isArray(issuesRes.data) ? issuesRes.data : [];
            setIssues(data);
            calculateStats(data);
            prepareChartData(data);

            if (analyticsRes.data) {
                setStats(prev => ({
                    ...prev,
                    totalReports: analyticsRes.data.totalIssues,
                    resolutionRate: analyticsRes.data.resolutionRate,
                    activeCitizens: analyticsRes.data.totalCitizens ?? prev.activeCitizens,
                    pendingAction: analyticsRes.data.pendingIssues
                }));
            }
        } catch (error) {
            console.error('Error loading admin dashboard:', error);
            setErrorNotice(error.response?.data?.error || 'Failed to load dashboard data.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const handleStatusUpdate = async (id, newStatus) => {
        setErrorNotice('');
        try {
            await updateIssueStatus(id, newStatus);
            const updated = issues.map(i => i.id === id ? { ...i, status: newStatus } : i);
            setIssues(updated);
            calculateStats(updated);
            prepareChartData(updated);
            setUpdateNotice(`Report #${id} status updated to ${newStatus}. Citizen notified.`);
            setTimeout(() => setUpdateNotice(''), 4000);
        } catch (error) {
            console.error('Status update failed:', error);
            setErrorNotice(error.response?.data?.error || 'Failed to update status.');
        }
    };

    const handleDepartmentUpdate = async (id, newDept) => {
        setErrorNotice('');
        try {
            await updateIssueDepartment(id, newDept);
            const updated = issues.map(i => i.id === id ? { ...i, department: newDept } : i);
            setIssues(updated);
            setUpdateNotice(`Report #${id} routed to ${newDept}.`);
            setTimeout(() => setUpdateNotice(''), 4000);
        } catch (error) {
            console.error('Department assignment failed:', error);
            setErrorNotice(error.response?.data?.error || 'Failed to assign department.');
        }
    };

    const filteredIssues = issues.filter(issue => {
        const matchesStatus = statusFilter === 'ALL' || issue.status === statusFilter;
        const q = searchTerm.toLowerCase();
        const matchesSearch = !searchTerm || (
            issue.title?.toLowerCase().includes(q) ||
            issue.description?.toLowerCase().includes(q) ||
            issue.location?.toLowerCase().includes(q) ||
            issue.department?.toLowerCase().includes(q)
        );
        return matchesStatus && matchesSearch;
    });

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: '#0f172a',
                padding: 10,
                cornerRadius: 8
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                grid: { color: '#f1f5f9' },
                ticks: { stepSize: 1, color: '#64748b' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#64748b' }
            }
        }
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: window.innerWidth < 640 ? 'bottom' : 'right',
                labels: {
                    usePointStyle: true,
                    boxWidth: 8,
                    padding: 12,
                    color: '#475569',
                    font: { size: 11 }
                }
            }
        },
        cutout: '70%'
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Executive Dashboard Header */}
            <div className="page-header">
                <div className="page-header-content">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.4rem' }}>
                        <span style={{ 
                            padding: '3px 10px', 
                            background: 'var(--primary-50)', 
                            color: 'var(--primary-700)', 
                            borderRadius: 'var(--radius-full)', 
                            fontSize: '0.75rem', 
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px'
                        }}>
                            <FaShieldAlt size={10} /> City Official Console
                        </span>
                        <span style={{ 
                            padding: '3px 10px', 
                            background: 'var(--success-bg)', 
                            color: 'var(--success-text)', 
                            borderRadius: 'var(--radius-full)', 
                            fontSize: '0.75rem', 
                            fontWeight: 700 
                        }}>
                            🟢 Operational Live
                        </span>
                    </div>

                    <h1 className="page-title">Municipal Command & Triage</h1>
                    <p className="page-description">
                        Monitor live citizen submissions, route departmental work orders, and supervise civic resolution benchmarks.
                    </p>
                </div>

                <div className="page-actions">
                    <Link to="/issues" className="btn btn-secondary btn-sm">
                        View Citizen Portal
                    </Link>
                </div>
            </div>

            {updateNotice && (
                <div className="alert alert-success" style={{ margin: 0 }}>
                    <FaCheckCircle size={14} /> {updateNotice}
                </div>
            )}

            {errorNotice && (
                <div className="alert alert-danger" style={{ margin: 0 }}>
                    <FaExclamationTriangle size={14} /> {errorNotice}
                </div>
            )}

            {/* KPI Metric Cards */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', 
                gap: '1.25rem' 
            }}>
                {/* Total Reports */}
                <div className="stat-card" style={{ borderLeft: '4px solid var(--primary-600)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div className="stat-card-title">Total Submissions</div>
                            <div className="stat-card-value">{stats.totalReports}</div>
                        </div>
                        <div style={{ padding: '8px', background: 'var(--primary-50)', color: 'var(--primary-600)', borderRadius: '8px' }}>
                            <FaClipboardList size={18} />
                        </div>
                    </div>
                    <div className="stat-card-meta">Recorded across all wards</div>
                </div>

                {/* Resolution Rate */}
                <div className="stat-card" style={{ borderLeft: '4px solid var(--success-main)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div className="stat-card-title">Resolution Rate</div>
                            <div className="stat-card-value" style={{ color: 'var(--success-main)' }}>
                                {stats.resolutionRate}%
                            </div>
                        </div>
                        <div style={{ padding: '8px', background: 'var(--success-bg)', color: 'var(--success-main)', borderRadius: '8px' }}>
                            <FaCheckCircle size={18} />
                        </div>
                    </div>
                    <div style={{ height: '6px', background: 'var(--slate-100)', borderRadius: '3px', marginTop: '0.75rem', overflow: 'hidden' }}>
                        <div style={{ width: `${stats.resolutionRate}%`, height: '100%', background: 'var(--success-main)', borderRadius: '3px' }} />
                    </div>
                </div>

                {/* Active Citizens */}
                <div className="stat-card" style={{ borderLeft: '4px solid #3b82f6' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div className="stat-card-title">Active Citizens</div>
                            <div className="stat-card-value">{stats.activeCitizens}</div>
                        </div>
                        <div style={{ padding: '8px', background: '#eff6ff', color: '#2563eb', borderRadius: '8px' }}>
                            <FaUsers size={18} />
                        </div>
                    </div>
                    <div className="stat-card-meta">Registered community members</div>
                </div>

                {/* Pending Triage */}
                <div className="stat-card" style={{ borderLeft: '4px solid var(--warning-main)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div className="stat-card-title">Pending Action</div>
                            <div className="stat-card-value" style={{ color: 'var(--warning-main)' }}>
                                {stats.pendingAction}
                            </div>
                        </div>
                        <div style={{ padding: '8px', background: 'var(--warning-bg)', color: 'var(--warning-main)', borderRadius: '8px' }}>
                            <FaExclamationCircle size={18} />
                        </div>
                    </div>
                    <div className="stat-card-meta">Requires routing or resolution</div>
                </div>
            </div>

            {/* Interactive Charts Section */}
            <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', 
                gap: '1.5rem' 
            }}>
                <div className="card card-padding">
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--slate-800)' }}>
                        Status Distribution Overview
                    </h3>
                    <div style={{ height: '260px' }}>
                        {chartData.status && <Bar data={chartData.status} options={chartOptions} />}
                    </div>
                </div>

                <div className="card card-padding">
                    <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--slate-800)' }}>
                        Reports by Civic Category
                    </h3>
                    <div style={{ height: '260px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {chartData.category && <Doughnut data={chartData.category} options={doughnutOptions} />}
                    </div>
                </div>
            </div>

            {/* Issue Triage Table */}
            <div className="card" style={{ overflow: 'hidden' }}>
                <div style={{ 
                    padding: '1.25rem 1.5rem', 
                    borderBottom: '1px solid var(--border-color)', 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    flexWrap: 'wrap', 
                    gap: '12px' 
                }}>
                    <div>
                        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, margin: '0 0 2px 0' }}>
                            Report Triage & Dispatch Console
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--slate-500)', margin: 0 }}>
                            Review issues, assign municipal departments, and broadcast status milestones.
                        </p>
                    </div>

                    {/* Filter Tabs */}
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {['ALL', 'New', 'In Progress', 'Resolved'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setStatusFilter(tab)}
                                style={{
                                    padding: '5px 12px',
                                    borderRadius: 'var(--radius-full)',
                                    border: '1px solid',
                                    borderColor: statusFilter === tab ? 'var(--primary-600)' : 'var(--slate-300)',
                                    background: statusFilter === tab ? 'var(--primary-600)' : 'white',
                                    color: statusFilter === tab ? 'white' : 'var(--slate-600)',
                                    fontSize: '0.8rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                {tab === 'ALL' ? 'All Reports' : tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Search Bar inside Table Header */}
                <div style={{ padding: '0.75rem 1.5rem', background: 'var(--slate-50)', borderBottom: '1px solid var(--border-color)' }}>
                    <div style={{ position: 'relative', maxWidth: '420px' }}>
                        <FaSearch size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--slate-400)' }} />
                        <input
                            type="text"
                            className="form-control"
                            style={{ paddingLeft: '34px', padding: '0.45rem 0.75rem 0.45rem 32px', fontSize: '0.85rem' }}
                            placeholder="Filter triage list by issue title, location..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Mobile Touch Scroll Indicator */}
                <div className="table-scroll-hint">
                    ← Swipe horizontally to review all table columns & actions →
                </div>

                {/* Responsive Table */}
                <div className="table-container" style={{ border: 'none', borderRadius: 0 }}>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Report Details</th>
                                <th>Category</th>
                                <th>Location</th>
                                <th>Department Assignment</th>
                                <th>Status Update</th>
                                <th style={{ textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--slate-400)' }}>
                                        Loading municipal reports...
                                    </td>
                                </tr>
                            ) : filteredIssues.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--slate-400)' }}>
                                        No reports found matching the selected filters.
                                    </td>
                                </tr>
                            ) : (
                                filteredIssues.map(issue => (
                                    <tr key={issue.id}>
                                        <td style={{ fontWeight: 700, color: 'var(--slate-400)' }}>
                                            #{issue.id}
                                        </td>
                                        <td style={{ maxWidth: '260px' }}>
                                            <Link 
                                                to={`/issues/${issue.id}`} 
                                                style={{ fontWeight: 700, color: 'var(--slate-900)' }}
                                            >
                                                {issue.title}
                                            </Link>
                                            <div style={{ 
                                                fontSize: '0.8rem', 
                                                color: 'var(--slate-500)', 
                                                marginTop: '3px',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }}>
                                                {issue.description}
                                            </div>
                                        </td>
                                        <td>
                                            <span style={{ 
                                                padding: '2px 8px', 
                                                background: 'var(--slate-100)', 
                                                borderRadius: 'var(--radius-sm)',
                                                fontSize: '0.75rem',
                                                fontWeight: 700,
                                                color: 'var(--slate-700)'
                                            }}>
                                                {issue.category}
                                            </span>
                                        </td>
                                        <td style={{ fontSize: '0.85rem', color: 'var(--slate-600)', maxWidth: '140px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {issue.location || 'Not provided'}
                                        </td>
                                        <td>
                                            <select
                                                className="form-select"
                                                value={issue.department || 'Other'}
                                                onChange={(e) => handleDepartmentUpdate(issue.id, e.target.value)}
                                                style={{ padding: '4px 8px', fontSize: '0.825rem' }}
                                            >
                                                {departments.map(d => (
                                                    <option key={d} value={d}>{d}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <select
                                                className="form-select"
                                                value={issue.status}
                                                onChange={(e) => handleStatusUpdate(issue.id, e.target.value)}
                                                style={{
                                                    padding: '4px 8px',
                                                    fontSize: '0.825rem',
                                                    fontWeight: 700,
                                                    color: issue.status === 'Resolved' ? 'var(--success-text)' : issue.status === 'In Progress' ? 'var(--warning-text)' : 'var(--info-text)',
                                                    backgroundColor: issue.status === 'Resolved' ? 'var(--success-bg)' : issue.status === 'In Progress' ? 'var(--warning-bg)' : 'var(--info-bg)'
                                                }}
                                            >
                                                <option value="New">New</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Resolved">Resolved</option>
                                            </select>
                                        </td>
                                        <td style={{ textAlign: 'right' }}>
                                            <Link 
                                                to={`/issues/${issue.id}`}
                                                className="btn btn-secondary btn-sm"
                                                style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                                            >
                                                <FaEye size={11} /> View
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
