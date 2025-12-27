import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router-dom';
import { RootState } from '../redux/store';

const PublicOnlyRoute = () => {
  const user = useSelector((state: RootState) => state.login.user);
  const token = useSelector((state: RootState) => state.login.token);

 

  if (user && token) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default PublicOnlyRoute;