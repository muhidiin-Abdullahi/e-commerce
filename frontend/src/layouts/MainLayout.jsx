import { Outlet } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const MainLayout = ({ navbarVariant = 'default', footerVariant = 'default', activeLink = '' }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar variant={navbarVariant} activeLink={activeLink} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer variant={footerVariant} />
    </div>
  );
};

export default MainLayout;
