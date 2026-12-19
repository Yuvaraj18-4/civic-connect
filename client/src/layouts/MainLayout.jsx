import Sidebar from '../components/layout/Sidebar';

const MainLayout = ({ children }) => (
    <div className="app-layout">
        <Sidebar />
        <div className="main-content">
            <div className="page-container">{children}</div>
        </div>
    </div>
);

export default MainLayout;

