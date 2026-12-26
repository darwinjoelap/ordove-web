const porId = id => document.getElementById(id);
const productos = {
  salud: {
    nombre: 'Salud', titulo: 'Tu consulta,',
    descripcion: porId('descripcion').textContent,
    vista: 'Agenda y resumen del día en Ordo Salud'
  },
  lab: {
    nombre: 'Lab', titulo: 'Tu laboratorio,',
    descripcion: 'Ordo Lab está en fase piloto. Solicita acceso anticipado para evaluar el flujo de órdenes y muestras con datos ficticios, sin uso clínico.',
    vista: 'Órdenes y estado de las muestras en Ordo Lab'
  },
  gestion: {
    nombre: 'Gestión', titulo: 'Tu negocio,',
    descripcion: 'Con el acceso multiusuario de Ordo Gestión, tu equipo puede controlar el inventario, preparar presupuestos y registrar ventas en dólares y bolívares.',
    vista: 'Ventas, ingresos y presupuestos en Ordo Gestión'
  }
};

const flotante = document.querySelector('.whatsapp');
const selector = document.querySelector('.selector');
const escena = document.querySelector('.escena');
const enlace = porId('solicitar');
const captura = porId('captura');
const ampliar = porId('ampliar');
const visor = porId('visor');
ampliar.addEventListener('click', evento => {
  if (!visor.showModal || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  evento.preventDefault();
  porId('vista-titulo').textContent = captura.alt;
  porId('vista-grande').src = captura.src;
  porId('vista-grande').alt = captura.alt + ' con datos de ejemplo';
  visor.showModal();
  visor.querySelector('.vista-scroll').scrollTo(0, 0);
});
visor.addEventListener('click', evento => {
  if (evento.target === visor) visor.close();
});

const base = enlace.href.split('?')[0];

function mostrarProducto(clave) {
  const producto = productos[clave];
  for (const boton of selector.children) {
    boton.setAttribute('aria-pressed', boton.dataset.producto === clave);
  }
  porId('titular').textContent = producto.titulo;
  porId('descripcion').textContent = producto.descripcion;
  const piloto = clave === 'lab';
  const destino = piloto ? porId('acceso-lab').href
    : base + '?text=' + encodeURIComponent('Hola, quiero una demo de Ordo ' + producto.nombre);
  for (const accion of [enlace, porId('accion-menu')]) {
    accion.href = destino;
    accion.querySelector('span').textContent = piloto ? 'Pedir acceso' : 'Pedir demo';
  }
  actualizarAcceso();
  captura.src = '/assets/img/panel-' + clave + '.webp';
  captura.alt = producto.vista;
  ampliar.href = captura.src;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    escena.animate([{ opacity: .6, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 240);
  }
}

for (const boton of selector.children) {
  boton.addEventListener('click', () => mostrarProducto(boton.dataset.producto));
}
selector.hidden = false;

const abrir = porId('abrir');
const menu = porId('menu');
function cambiarMenu(visible) {
  abrir.setAttribute('aria-expanded', visible);
  menu.classList.toggle('abierto', visible);
}
document.documentElement.classList.add('js');
abrir.addEventListener('click', () => {
  cambiarMenu(!menu.classList.contains('abierto'));
  if (menu.classList.contains('abierto')) menu.querySelector('a').focus();
});
document.addEventListener('click', evento => {
  if (!abrir.contains(evento.target)) cambiarMenu(false);
});
document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && menu.classList.contains('abierto')) {
    cambiarMenu(false);
    abrir.focus();
  }
});
document.addEventListener('focusin', evento => {
  if (!evento.target.closest('.encabezado')) cambiarMenu(false);
});
porId('anio').textContent = new Date().getFullYear();

// En móviles, deja libre la portada y el contacto mientras sus botones están a la vista.
const contacto = porId('demo');
const medida = porId('a-medida');
const asesoria = porId('asesoria');
function actualizarAcceso() {
  const zona = medida.getBoundingClientRect();
  const destino = zona.top < window.innerHeight / 2 && zona.bottom > window.innerHeight / 2
    ? asesoria.href : enlace.href;
  if (flotante.href !== destino) flotante.href = destino;
  flotante.classList.toggle('visible',
    enlace.getBoundingClientRect().bottom < 70 &&
    contacto.getBoundingClientRect().top > window.innerHeight);
}
window.addEventListener('scroll', actualizarAcceso, { passive: true });
window.addEventListener('resize', actualizarAcceso);
actualizarAcceso();

const proyecto = porId('proyecto');
const solicitud = porId('solicitud');
porId('proponer').addEventListener('click', evento => {
  if (!proyecto.showModal || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  evento.preventDefault();
  proyecto.showModal();
});
porId('cerrar-proyecto').addEventListener('click', () => proyecto.close());
const descripcion = solicitud.elements.descripcion;
descripcion.addEventListener('input', () => descripcion.setCustomValidity(''));

function mensajeProyecto(datos) {
  const campos = {
    nombre: 'Nombre', empresa: 'Empresa', telefono: 'WhatsApp', correo: 'Correo',
    sector: 'Sector', tipo: 'Solución', descripcion: 'Proyecto'
  };
  const lineas = ['Hola, me interesa Ordo a Medida.'];
  for (const [campo, etiqueta] of Object.entries(campos)) {
    const valor = datos.get(campo)?.trim();
    if (valor) lineas.push(etiqueta + ': ' + valor);
  }
  return lineas.join('\n');
}

solicitud.addEventListener('submit', evento => {
  evento.preventDefault();
  if (!descripcion.value.trim()) {
    descripcion.setCustomValidity('Describe brevemente qué quieres resolver.');
    descripcion.reportValidity();
    return;
  }
  const mensaje = mensajeProyecto(new FormData(solicitud));
  window.open(base + '?text=' + encodeURIComponent(mensaje), '_blank', 'noopener,noreferrer');
});
