import { createRoot } from 'react-dom/client';
import '@fontsource/alegreya-sans/400.css';
import '@fontsource/alegreya-sans/700.css';
import '@fontsource/limelight/400.css';
import './ui/style.css';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(<App />);
