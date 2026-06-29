import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import Home from './pages/Home/Home.jsx';
import Login from './components/Login/Login';
import Register from './components/Register/Register';
import Booking from './components/Booking/Booking.jsx'
import ForgotPassword from './components/ForgotPassword/ForgotPassword';
import Dashboard from './Pages/Dashboard/Dashboard';
import AdminBarbero from './components/BarberManager/AdminBarbero.jsx'; 
import './App.css';

// Componente para rutas protegidas
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Validación de props
ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Rutas protegidas */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/adminbarbero" 
          element={
            <ProtectedRoute>
              <AdminBarbero />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
