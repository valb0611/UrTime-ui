import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Register from './layouts/authentication/Register';
import LandingPage from './layouts/landing';
import Login from './layouts/authentication/Login';
import Dashboard from './layouts/dashboard';
import Schedule from './layouts/Schedule';
import Perfil from './layouts/Perfil';
import ProtectedRoute from './components/ProtectedRoute'; 
import StudyMode from './layouts/StudyMode';
import GoogleLoginTest from './layouts/GoogleLoginTest';
import ToDo from './layouts/ToDo'; 
import Stats from './layouts/Stats'; 
import WellNess from './layouts/Wellness';
import Programs from './layouts/Programs';



function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/google-login-test" element={<GoogleLoginTest />} />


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
          path="/schedule"
          element={
            <ProtectedRoute>
              <Schedule />
            </ProtectedRoute>
          }
        />

        <Route
          path="/studymode"
          element={
            <ProtectedRoute>
              <StudyMode />
            </ProtectedRoute>
          }
        />

        <Route
          path="/toDo"
          element={
            <ProtectedRoute>
              <ToDo />
            </ProtectedRoute>
          }
        />

        <Route
          path="/stats"
          element={
            <ProtectedRoute>
              <Stats />
            </ProtectedRoute>
          }
        />

        <Route 
          path="/bienestar" 
          element={
          <ProtectedRoute>
            <WellNess />
          </ProtectedRoute>
          }/>

        <Route 
          path="/programas" 
          element={
          <ProtectedRoute>
            <Programs />
          </ProtectedRoute>
          }/>

        <Route 
          path="/perfil" 
          element={
          <ProtectedRoute>
            <Perfil />
          </ProtectedRoute>
          }/>
      </Routes>
    </Router>
  );
}

export default App;
