import { useNavigate } from 'react-router-dom';
import '../assets/css/NavigationBar.css';


const NavBar = () => {
  const navigate = useNavigate();
 

  // Manejar cierre de sesión
  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };
   const handlelanding = () => {
    localStorage.removeItem('token');
    navigate('/');
  };





  return (
    <>
    <div className="NavBar">
      
    <h2 onClick={handlelanding}>UrTime</h2>
    <button className="logout-button-outer" onClick={handleLogout}>
        Cerrar Sesión
      </button>
    </div>
      

     
    </>
  );
};

export default NavBar;
