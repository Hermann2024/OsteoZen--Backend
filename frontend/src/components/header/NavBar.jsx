import React from "react";
import { Link, NavLink } from "react-router-dom";
import "../../style/NavBar.css";
import logoMassage from "../../assets/logoMassage.png";

const NavBar = ({ role }) => {
  return (
    <nav className="navbar navbar-expand-lg fixed-top">
      <div className="container-fluid">
        <Link className="navbar-brand me-auto" to="/dashboard">
          <img src={logoMassage} alt="" />
          <span className="navbar-brand__word">OsteoZen</span>
        </Link>
        <div
          className="offcanvas offcanvas-end"
          tabIndex="-1"
          id="offcanvasNavbar"
          aria-labelledby="offcanvasNavbarLabel"
        >
          <div className="offcanvas-header">
            <Link className="offcanvas-title navbar-brand" id="offcanvasNavbarLabel" to="/dashboard">
              <img src={logoMassage} alt="OsteoZen" />
              <span>OsteoZen</span>
            </Link>
            <button
              type="button"
              className="btn-close"
              data-bs-dismiss="offcanvas"
              aria-label="Close"
            />
          </div>
          <div className="offcanvas-body">
            <ul className="navbar-nav justify-content-center flex-grow-1 pe-3">
              <li className="nav-item">
                <NavLink className="nav-link mx-lg-2" to="/dashboard">
                  Accueil
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link mx-lg-2" to="/organisation">
                  Mon cabinet
                </NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link mx-lg-2" to="/Profil">
                  Profil
                </NavLink>
              </li>
              {role === "PRATICIEN" && (
                <>
                  <li className="nav-item">
                    <NavLink className="nav-link mx-lg-2" to="/agenda">
                      Agenda
                    </NavLink>
                  </li>
                  <li className="nav-item">
                    <NavLink className="nav-link mx-lg-2" to="/List">
                      Patients
                    </NavLink>
                  </li>
                </>
              )}
              {role === "ADMIN" && (
                <li className="nav-item">
                  <NavLink className="nav-link mx-lg-2" to="/Admin">
                    Praticiens
                  </NavLink>
                </li>
              )}
              {role === "PRATICIEN" && (
                <li className="nav-item">
                  <NavLink className="nav-link mx-lg-2" to="/contact">
                    Contact
                  </NavLink>
                </li>
              )}
            </ul>
          </div>
        </div>
        <Link to="/Deconnexion" className="login-button">
          Déconnexion
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="offcanvas"
          data-bs-target="#offcanvasNavbar"
          aria-controls="offcanvasNavbar"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
      </div>
    </nav>
  );
};

export default NavBar;
