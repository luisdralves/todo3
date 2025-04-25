import { HomePage } from './components/pages/home';
import { LoginPage } from './components/pages/login';
import { useWs } from './context/ws';
import { useTitles } from './hooks/use-titles';
import { useWidth } from './hooks/use-width';

export const App = () => {
  const { connectionStatus } = useWs();
  const { widthCh, columns } = useWidth();
  const title = useTitles(widthCh);

  return (
    <>
      <h1 style={{ textAlign: 'center' }}>{title}</h1>
      {connectionStatus === 'connected' && <HomePage columns={columns} widthCh={widthCh} />}
      {connectionStatus === 'disconnected' && <LoginPage />}
      {connectionStatus === 'connecting' && <div>Connecting...</div>}
    </>
  );
};
