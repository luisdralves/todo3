import { ConnectingPage } from './components/pages/connecting';
import { DisconnectedPage } from './components/pages/disconnected';
import { HomePage } from './components/pages/home';
import { LoginPage } from './components/pages/login';
import { useWs } from './context/ws';
import { useTitles } from './hooks/use-titles';
import { useWidth } from './hooks/use-width';

export const App = () => {
  const { state } = useWs();
  const { widthCh, columns } = useWidth();
  const title = useTitles(widthCh);

  return (
    <div style={{ width: `${widthCh}ch`, margin: '0 auto' }}>
      <h1 style={{ textAlign: 'center' }}>{title}</h1>
      {state.connectionStatus === 'connected' && <HomePage columns={columns} widthCh={widthCh} />}
      {state.connectionStatus === 'unauthorized' && <LoginPage widthCh={widthCh} />}
      {state.connectionStatus === 'connecting' && <ConnectingPage />}
      {state.connectionStatus === 'disconnected' && <DisconnectedPage />}
    </div>
  );
};
