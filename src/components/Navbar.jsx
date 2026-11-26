import { useState } from "react";

export default function Navbar({ cantidadItems, onAbrirCarrito, onInicio, onNosotros, onContacto }) {
  // Menú hamburguesa: estado local, solo se usa en mobile (≤480px)
  const [menuAbierto, setMenuAbierto] = useState(false);

  // Navega y cierra el panel en el mismo paso
  const irA = (navegar) => () => {
    setMenuAbierto(false);
    navegar();
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <button className="logo" onClick={irA(onInicio)}>
          <img
            src="https://res.cloudinary.com/qojnuqqz/image/upload/v1794568285/delgadobike/logo-sin-fondo-delgadobike-1_msck1e.png"
            alt="Delgado Bike Online"
            className="logo-img"
          />
        </button>
        <div className="nav-links">
          <button className="nav-link" onClick={irA(onInicio)}>Catálogo</button>
          <button className="nav-link" onClick={irA(onNosotros)}>Nosotros</button>
          <button className="nav-link" onClick={irA(onContacto)}>Contacto</button>
        </div>
        <button
          className="nav-menu-btn"
          onClick={() => setMenuAbierto((abierto) => !abierto)}
          aria-label={menuAbierto ? "Cerrar menú de navegación" : "Abrir menú de navegación"}
          aria-expanded={menuAbierto}
          aria-controls="nav-panel"
        >
          <svg
            width="24" height="24" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2"
            strokeLinecap="round" aria-hidden="true"
          >
            {menuAbierto
              ? <path d="M6 6l12 12M18 6L6 18" />
              : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        <button className="carrito-btn" onClick={irA(onAbrirCarrito)}>
          <svg width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
            <line x1="3" y1="6" x2="21" y2="6"/>
            <path d="M16 10a4 4 0 01-8 0"/>
          </svg>
          <span className={`carrito-badge ${cantidadItems === 0 ? "badge-vacio" : ""}`}>
            {cantidadItems}
          </span>
        </button>
      </div>
      {menuAbierto && (
        <div className="nav-panel" id="nav-panel">
          <button className="nav-link" onClick={irA(onInicio)}>Catálogo</button>
          <button className="nav-link" onClick={irA(onNosotros)}>Nosotros</button>
          <button className="nav-link" onClick={irA(onContacto)}>Contacto</button>
        </div>
      )}
    </nav>
  );
}
