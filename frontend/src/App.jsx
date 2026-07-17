import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import Home from './Pages/Home/Home.jsx';
import Login from './components/Login/Login';
import Register from './components/Register/Register';
import Booking from './components/Booking/Booking.jsx'
import ForgotPassword from './components/ForgotPassword/ForgotPassword';
import Dashboard from './Pages/Dashboard/Dashboard';
import Profile from './Pages/Profile/Profile.jsx';
import MyAppointments from './Pages/MyAppointments/MyAppointments.jsx';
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
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Rutas protegidas */}
        <Route 
          path="/booking" 
          element={
            <ProtectedRoute>
              <Booking />
            </ProtectedRoute>
          } 
        />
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
        <Route 
          path="/profile" 
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/mis-citas" 
          element={
            <ProtectedRoute>
              <MyAppointments />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
