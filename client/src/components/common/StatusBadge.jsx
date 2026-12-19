import { FaCheckCircle, FaExclamationCircle, FaTools } from 'react-icons/fa';

const StatusBadge = ({ status, showIcon = true, large = false }) => {
    const style = large ? { padding: '6px 12px', fontSize: '0.85rem' } : undefined;
    const iconSize = large ? 12 : 10;

    switch (status) {
        case 'New':
            return (
                <span className="badge badge-new" style={style}>
                    {showIcon && <FaExclamationCircle size={iconSize} />} New
                </span>
            );
        case 'In Progress':
            return (
                <span className="badge badge-progress" style={style}>
                    {showIcon && <FaTools size={iconSize} />} In Progress
                </span>
            );
        case 'Resolved':
            return (
                <span className="badge badge-resolved" style={style}>
                    {showIcon && <FaCheckCircle size={iconSize} />} Resolved
                </span>
            );
        default:
            return (
                <span className="badge badge-slate" style={style}>
                    {status}
                </span>
            );
    }
};

export default StatusBadge;

