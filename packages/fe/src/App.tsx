import { HomePage } from './components/pages/home';
import { LoginPage } from './components/pages/login';
import { WsProvider } from './context/ws/provider';

export const App = () => {
  const isLoggedIn = true;

  return (
    <>
      {isLoggedIn ?
        <WsProvider>
          <HomePage />
        </WsProvider>
      : <LoginPage />}
    </>
  );
};
