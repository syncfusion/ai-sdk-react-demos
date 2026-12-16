import { createRoot } from 'react-dom/client';
import { registerLicense } from '@syncfusion/ej2-base';
import App from './App';
import './browser/main.css';
import './browser/shell.css';
import { initTheme } from './browser/theme';

const license = import.meta.env.VITE_SYNCFUSION_LICENSE_KEY || import.meta.env.SYNCFUSION_LICENSE_KEY;
if (license) registerLicense(license);
initTheme();
createRoot(document.getElementById('root')!).render(<App />);
