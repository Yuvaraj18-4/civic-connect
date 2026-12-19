const PageLoader = ({ message = 'Loading Civic Connect...' }) => (
    <div style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
        color: 'var(--slate-500)',
    }}>
        <div style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            border: '3px solid var(--slate-200)',
            borderTopColor: 'var(--primary-600)',
            animation: 'spin 0.8s linear infinite',
        }} />
        <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{message}</span>
        <style>{`
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `}</style>
    </div>
);

export default PageLoader;

