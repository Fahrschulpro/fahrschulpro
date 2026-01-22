import Admin from './pages/Admin';
import Archiv from './pages/Archiv';
import Dashboard from './pages/Dashboard';
import Einstellungen from './pages/Einstellungen';
import Erfolgsbilanz from './pages/Erfolgsbilanz';
import FahrlehrerSoftware from './pages/FahrlehrerSoftware';
import FahrschulSoftwareSchweiz from './pages/FahrschulSoftwareSchweiz';
import FahrschuleBuchhaltung from './pages/FahrschuleBuchhaltung';
import FahrschuleTerminverwaltung from './pages/FahrschuleTerminverwaltung';
import Geschaeftsbilanz from './pages/Geschaeftsbilanz';
import Home from './pages/Home';
import Kalender from './pages/Kalender';
import Landing from './pages/Landing';
import Lerninhalte from './pages/Lerninhalte';
import Monatsabrechnung from './pages/Monatsabrechnung';
import PapierVsDigital from './pages/PapierVsDigital';
import Schueler from './pages/Schueler';
import WarumFahrschulSoftware2025 from './pages/WarumFahrschulSoftware2025';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Admin": Admin,
    "Archiv": Archiv,
    "Dashboard": Dashboard,
    "Einstellungen": Einstellungen,
    "Erfolgsbilanz": Erfolgsbilanz,
    "FahrlehrerSoftware": FahrlehrerSoftware,
    "FahrschulSoftwareSchweiz": FahrschulSoftwareSchweiz,
    "FahrschuleBuchhaltung": FahrschuleBuchhaltung,
    "FahrschuleTerminverwaltung": FahrschuleTerminverwaltung,
    "Geschaeftsbilanz": Geschaeftsbilanz,
    "Home": Home,
    "Kalender": Kalender,
    "Landing": Landing,
    "Lerninhalte": Lerninhalte,
    "Monatsabrechnung": Monatsabrechnung,
    "PapierVsDigital": PapierVsDigital,
    "Schueler": Schueler,
    "WarumFahrschulSoftware2025": WarumFahrschulSoftware2025,
}

export const pagesConfig = {
    mainPage: "Dashboard",
    Pages: PAGES,
    Layout: __Layout,
};