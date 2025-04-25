import { Button } from '../../atoms/button';
import { useWs } from '../../../context/ws';
import styles from './styles.module.css';

export const DisconnectedPage = () => {
  const { connectWebSocket } = useWs();

  return (
    <>
      <h2 className={styles.title}>Disconnected</h2>

      <Button className={styles.button} hasBorder onClick={() => connectWebSocket()}>
        Retry
      </Button>
    </>
  );
};
