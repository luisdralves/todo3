import { useMemo } from 'react';

const titles = [
  ` _____         _         _____  _____ 
|_   _|       | |       |____ ||  _  |
  | | ___   __| | ___       / /| |/' |
  | |/ _ \\ / _\` |/ _ \\      \\ \\|  /| |
  | | (_) | (_| | (_) | .___/ /\\ |_/ /
  \\_/\\___/ \\__,_|\\___/  \\____(_)\\___/ 
`,
  ` _____       _        ___   ___ 
|_   _|___ _| |___   |_  | |   |
  | | | . | . | . |  |_  |_| | |
  |_| |___|___|___|  |___|_|___|
`,
  `___            __     _ 
 |  _  _| _    __)   / \\
 | (_)(_|(_)   __) o \\_/
`,
];

export function useTitles(widthCh: number) {
  const title = useMemo(() => {
    for (const title of titles) {
      if (title.split('\n')[0].length <= widthCh) {
        return title;
      }
    }

    return 'Todo 3.0';
  }, [widthCh]);

  return title;
}
