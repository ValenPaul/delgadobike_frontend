import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { colores } from "../datos";

const API = import.meta.env.VITE_API_URL;

export default function Catalogo({ productos, categorias = [], onAgregarAlCarrito }) {
  const [filtro, setFiltro] = useState("Todas");
  const [agregados, setAgregados] = useState({});
  // Envío cotizado por producto (1 unidad): { [id]: totalARS }.
  const [envios, setEnvios] = useState({});

  // Los filtros salen de GET /api/categorias (props desde App.jsx), siempre
  // empezando por "Todas", que es la que limpia el filtro.
  const filtros = ["Todas", ...categorias.map((c) => c.nombre)];

  // Color de una categoría para los estilos inline: el de la API si existe,
  // si no el respaldo de datos.js y por último el azul del tema. Nunca
  // undefined, así no se rompen los `${color}15` ni los stroke/fill del SVG.
  const colorDeCategoria = (nombre) => {
    const cat = categorias.find((c) => c.nombre === nombre);
    return (cat && cat.color) || colores[nombre] || "#0066FF";
  };

  // Cotizamos el envío de cada producto con POST /envios/cotizar y lo
  // cacheamos por id. Si cambia la lista de productos, volvemos a cotizar.
  // Si la llamada falla, simplemente no se muestra la línea "Envío $X".
  useEffect(() => {
    let cancelado = false;
    if (productos.length === 0) return;

    const cotizarProducto = async (producto) => {
      try {
        const res = await fetch(`${API}/envios/cotizar`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: [{ producto_id: producto.id, cantidad: 1 }] }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        return [producto.id, data.total];
      } catch {
        return null;
      }
    };

    Promise.all(productos.map(cotizarProducto)).then((resultados) => {
      if (cancelado) return;
      const mapa = {};
      resultados.filter(Boolean).forEach(([id, total]) => { mapa[id] = total; });
      setEnvios(mapa);
    });

    return () => { cancelado = true; };
  }, [productos]);

  const filtrados = filtro === "Todas"
    ? productos
    : productos.filter((p) => p.categoria === filtro);

  const handleAgregar = (producto) => {
    if (producto.stock === 0) return;
    onAgregarAlCarrito(producto);
    setAgregados((prev) => ({ ...prev, [producto.id]: true }));
    setTimeout(() => setAgregados((prev) => ({ ...prev, [producto.id]: false })), 1500);
  };

  return (
    <section className="catalogo" id="catalogo">
      <div className="catalogo-header">
        <div>
          <span className="catalogo-tag">Catálogo</span>
          <h2 className="catalogo-titulo">Nuestras bicicletas</h2>
        </div>
        <div className="filtros">
          {filtros.map((cat) => (
            <button
              key={cat}
              className={`filtro-btn ${filtro === cat ? "activo" : ""}`}
              onClick={() => setFiltro(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="productos-grid">
        {filtrados.map((producto) => {
          // Color de la categoría con fallback: nunca undefined (ver arriba).
          const colorCat = colorDeCategoria(producto.categoria);
          return (
          <div key={producto.id} className={`producto-card ${producto.stock === 0 ? "card-sin-stock" : ""}`}>
            <div className="producto-img" style={{ background: `${colorCat}15` }}>
              {producto.imagen_url
                ? <img src={producto.imagen_url} alt={producto.nombre} className="producto-foto" />
                : (
                  <svg viewBox="0 0 180 130" fill="none" className="producto-svg">
                    <circle cx="45" cy="88" r="32" stroke={producto.stock === 0 ? "#ccc" : colorCat} strokeWidth="6"/>
                    <circle cx="135" cy="88" r="32" stroke={producto.stock === 0 ? "#ccc" : colorCat} strokeWidth="6"/>
                    <circle cx="45" cy="88" r="5" fill={producto.stock === 0 ? "#ccc" : colorCat}/>
                    <circle cx="135" cy="88" r="5" fill={producto.stock === 0 ? "#ccc" : colorCat}/>
                    <line x1="45" y1="88" x2="82" y2="44" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                    <line x1="82" y1="44" x2="135" y2="88" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                    <line x1="82" y1="44" x2="45" y2="88" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                    <line x1="82" y1="44" x2="112" y2="38" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                    <line x1="112" y1="38" x2="135" y2="88" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                    <line x1="72" y1="44" x2="92" y2="44" stroke="#222" strokeWidth="6" strokeLinecap="round"/>
                    <circle cx="82" cy="44" r="5" fill={producto.stock === 0 ? "#ccc" : colorCat}/>
                    <line x1="109" y1="35" x2="116" y2="22" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                    <line x1="113" y1="22" x2="125" y2="24" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                    <line x1="113" y1="22" x2="101" y2="24" stroke="#222" strokeWidth="5" strokeLinecap="round"/>
                  </svg>
                )
              }
            </div>
            <div className="producto-info">
              <h3 className="producto-nombre">{producto.nombre}</h3>
              <DescripcionProducto texto={producto.descripcion} />
              <div className="producto-footer">
                <div className="producto-precio-bloque">
                  <span className="producto-precio">${producto.precio.toLocaleString("es-AR")}</span>
                  <span className="producto-envio">
                    🚚 Envío a calcular con tu ubicación
                  </span>
                </div>
                <button
                  className={`agregar-btn ${agregados[producto.id] ? "agregado" : ""} ${producto.stock === 0 ? "sin-stock-btn" : ""}`}
                  onClick={() => handleAgregar(producto)}
                  disabled={producto.stock === 0}
                >
                  {producto.stock === 0 ? "Sin stock" : agregados[producto.id] ? "✓ Agregado" : "Agregar"}
                </button>
              </div>
              {producto.stock > 0 && producto.stock <= 3 && (
                <p className="stock-aviso">⚡ Solo {producto.stock} en stock</p>
              )}
            </div>
          </div>
          );
        })}
      </div>
    </section>
  );
}

// Descripción del producto con control "Ver más..." / "Ver menos".
//
// El control solo se renderiza si el texto está realmente recortado: con la
// descripción colapsada medimos `scrollHeight > clientHeight` en un ref
// (la regla de -webkit-line-clamp: 3 vive en el @media 900px de index.css,
// así que en desktop no hay recorte y el botón nunca aparece). Si el texto
// está expandido no hay clamp que medir, así que comparamos la altura
// completa contra 3 líneas (alturas de línea computadas) y chequeamos que
// el breakpoint de recorte siga activo; con eso volvemos a medir también al
// redimensionar la ventana.
function DescripcionProducto({ texto }) {
  const [expandida, setExpandida] = useState(false);
  const [recortada, setRecortada] = useState(false);
  const refDesc = useRef(null);
  const refBtn = useRef(null);
  // Altura del botón antes de colapsar, para conservar el scroll del usuario.
  const topAntesDeColapsar = useRef(null);

  useEffect(() => {
    const medir = () => {
      const nodo = refDesc.current;
      if (!nodo) return;
      if (expandida) {
        const lineHeight = parseFloat(window.getComputedStyle(nodo).lineHeight);
        const lineas = lineHeight > 0 ? Math.round(nodo.scrollHeight / lineHeight) : 0;
        const recorteActivo = window.matchMedia("(max-width: 900px)").matches;
        setRecortada(recorteActivo && lineas > 3);
      } else {
        setRecortada(nodo.scrollHeight > nodo.clientHeight);
      }
    };

    medir();
    window.addEventListener("resize", medir);
    return () => window.removeEventListener("resize", medir);
  }, [texto, expandida]);

  // Al colapsar, el contenido por encima del botón encoge y todo lo de abajo
  // salta hacia arriba: compensamos el scroll para que el botón (y lo que el
  // usuario tenía debajo) quede exactamente donde estaba.
  useLayoutEffect(() => {
    if (topAntesDeColapsar.current == null) return;
    const btn = refBtn.current;
    if (btn) {
      const delta = btn.getBoundingClientRect().top - topAntesDeColapsar.current;
      if (delta) window.scrollBy(0, delta);
    }
    topAntesDeColapsar.current = null;
  }, [expandida]);

  const alternar = () => {
    if (expandida && refBtn.current) {
      topAntesDeColapsar.current = refBtn.current.getBoundingClientRect().top;
    }
    setExpandida((v) => !v);
  };

  return (
    <div className="producto-desc-bloque">
      <p className={`producto-desc ${expandida ? "expandida" : ""}`} ref={refDesc}>
        {texto}
      </p>
      {recortada && (
        <button
          type="button"
          className="producto-desc-toggle"
          ref={refBtn}
          aria-expanded={expandida}
          onClick={alternar}
        >
          {expandida ? "Ver menos" : "Ver más..."}
        </button>
      )}
    </div>
  );
}