import { BrowserRouter } from 'react-router-dom';
import { AppDataProvider } from './context/AppDataContext.jsx';
import { AppRoutes } from './routes/AppRoutes.jsx';
import { ToastContainer } from './components/common/ToastContainer.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <AppDataProvider>
        <AppRoutes />
        <ToastContainer />
      </AppDataProvider>
    </BrowserRouter>
  );
}
