// src/route/ProtectedRoute.tsx


import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { RootState } from '../redux/store';

const ProtectedRoute: React.FC = () => {
  const user  = useSelector((state: RootState) => state.login.user);
  const token = useSelector((state: RootState) => state.login.token);
  const location = useLocation();

  // if no auth, send to signin—but since "/signin" isn't under this route,
  // it'll hit PublicOnlyRoute instead
  if (!user || !token) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // otherwise render the nested routes
  return <Outlet />;
};

export default ProtectedRoute;
