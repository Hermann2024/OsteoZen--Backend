import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import Patient from "./components/modulePatient/Patient";
import ListPatient from "./components/modulePatient/ListPatient";
import Accueil from "./components/Accueil/Accueil";
import Deconnexion from "./components/module deconnexion/Deconnexion";
import Profil from "./components/module profil/Profil";
import Error from "./components/module erreur/Error";
import Login from "./components/Login/Login";
import { StorageProvider } from "./components/StorageContext";
import PatientForm from "./components/modulePatient/PatientForm";
import ListPraticien from "./components/module Admin/ListPraticien";
import CreatePraticien from "./components/module Admin/CreatePraticien";
import UpdatePraticien from "./components/module Admin/UpdatePraticien";
import ResetPassword from "./components/Login/ResetPassword";
import Forgot from "./components/Login/Forgot";
import Contact from "./components/Contact/Contact";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import Landing from "./components/saas/Landing";
import Signup from "./components/saas/Signup";
import Organisation from "./components/saas/Organisation";
import Agenda from "./components/Agenda/Agenda";

function App() {
  return (
    <StorageProvider>
      <div className="app-shell">
        <Router>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/forgot" element={<Forgot />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Accueil />
                </ProtectedRoute>
              }
            />
            <Route
              path="/organisation"
              element={
                <ProtectedRoute>
                  <Organisation />
                </ProtectedRoute>
              }
            />
            <Route
              path="/contact"
              element={
                <ProtectedRoute roles={["PRATICIEN"]}>
                  <Contact />
                </ProtectedRoute>
              }
            />
            <Route
              path="/Profil"
              element={
                <ProtectedRoute>
                  <Profil />
                </ProtectedRoute>
              }
            />
            <Route
              path="/CreateNewPatient"
              element={
                <ProtectedRoute roles={["PRATICIEN"]}>
                  <PatientForm />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agenda"
              element={
                <ProtectedRoute roles={["PRATICIEN"]}>
                  <Agenda />
                </ProtectedRoute>
              }
            />
            <Route
              path="/List"
              element={
                <ProtectedRoute roles={["PRATICIEN"]}>
                  <ListPatient />
                </ProtectedRoute>
              }
            />
            <Route
              path="/patient/:id"
              element={
                <ProtectedRoute roles={["PRATICIEN"]}>
                  <Patient />
                </ProtectedRoute>
              }
            />
            <Route
              path="/Admin"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <ListPraticien />
                </ProtectedRoute>
              }
            />
            <Route
              path="/create"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <CreatePraticien />
                </ProtectedRoute>
              }
            />
            <Route
              path="/update/:id"
              element={
                <ProtectedRoute roles={["ADMIN"]}>
                  <UpdatePraticien />
                </ProtectedRoute>
              }
            />
            <Route path="/Deconnexion" element={<Deconnexion />} />
            <Route path="/error" element={<Error />} />
            <Route path="*" element={<Error />} />
          </Routes>
        </Router>
      </div>
    </StorageProvider>
  );
}

export default App;
