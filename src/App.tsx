import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './sidebar.css';
import UserRegistration from './components/UserRegistration';
import UserProfile from './components/UserProfile';

const SideBar = () => {
  return (
    <aside className="app-sidebar bg-dark">
      <div className="sidebar-brand">User Management</div>
      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          Cadastro
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}>
          Perfil
        </NavLink>
      </nav>
    </aside>
  );
};

function App() {
  return (
    <Router>
      <div className="app-layout">
        <SideBar />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<UserRegistration />} />
            <Route path="/profile" element={<UserProfile />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
