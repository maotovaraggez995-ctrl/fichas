
const URL = "https://raw.githubusercontent.com/CesarMCuellarCha/apis/refs/heads/main/SENA-CTPI.matriculados.json";
const PASSWORD_CORRECTA = "adso3064975";
let datosAprendices = [];

const loginContainer = document.getElementById('login-container');
const mainContainer = document.getElementById('main-container');
const loginForm = document.getElementById('login-form');
const loginError = document.getElementById('login-error');
const userDisplay = document.getElementById('user-display');
const logoutBtn = document.getElementById('logout-btn');
const programaInfo = document.getElementById("programa-info");
const tabla = document.getElementById("tablaAprendices").querySelector("tbody");


async function cargarFichas() {
  try {
    const response = await fetch(URL, { cache: "no-store" });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const rawData = await response.json();
    console.log("Datos crudos recibidos:", rawData);

    datosAprendices = Array.isArray(rawData) ? rawData : [];

    if (datosAprendices.length === 0) {
      console.warn("No se recibieron datos de aprendices.");
      return;
    }

    const fichasUnicas = [...new Set(datosAprendices.map(a => a.FICHA))];
    console.log(`Fichas cargadas correctamente: ${fichasUnicas.length}`);

    // Llenar datalist
    const listaFichas = document.getElementById("listaFichas");
    listaFichas.innerHTML = "";

    fichasUnicas.forEach(ficha => {
      const option = document.createElement("option");
      option.value = ficha;
      listaFichas.appendChild(option);
    });

  } catch (error) {
    console.error("Error cargando fichas:", error);
    alert("Error al cargar fichas. Revisa la consola para más detalles.");
  }
}

function guardarDatosFicha(ficha, datosFicha) {
  localStorage.setItem("codigoFicha", ficha);
  localStorage.setItem("nombrePrograma", datosFicha.PROGRAMA);
  localStorage.setItem("nivelFormacion", datosFicha.NIVEL_DE_FORMACION);
  localStorage.setItem("estadoFicha", datosFicha.ESTADO_FICHA);
}

function mostrarFicha() {
  const inputFicha = document.getElementById("selectFicha");
  const codigoFicha = inputFicha.value.trim();

  if (!codigoFicha) {
    alert("Por favor selecciona una ficha válida.");
    return;
  }
  const aprendices = datosAprendices.filter(a => String(a.FICHA) === String(codigoFicha));

  tabla.innerHTML = "";

  if (aprendices.length === 0) {
    programaInfo.innerHTML = "<p>No se encontraron aprendices para esta ficha.</p>";
    return;
  }

  guardarDatosFicha(codigoFicha, aprendices[0]);

  programaInfo.innerHTML = `
    <p><strong>Código Ficha:</strong> ${aprendices[0].FICHA}</p>
    <p><strong>Programa:</strong> ${aprendices[0].PROGRAMA}</p>
    <p><strong>Nivel de Formación:</strong> ${aprendices[0].NIVEL_DE_FORMACION}</p>
    <p><strong>Estado de la Ficha:</strong> ${aprendices[0].ESTADO_FICHA}</p>
  `;

  aprendices.forEach(a => {
    const fila = document.createElement("tr");

    const estado = a.ESTADO_APRENDIZ ? a.ESTADO_APRENDIZ.trim().toLowerCase() : "";

    if (estado === "retiro voluntario") {
      fila.classList.add("retiro");
    }

    fila.innerHTML = `
      <td>${a.TIPO_DOCUMENTO}</td>
      <td>${a.NUMERO_DOCUMENTO}</td>
      <td>${a.NOMBRE}</td>
      <td>${a.PRIMER_APELLIDO}</td>
      <td>${a.SEGUNDO_APELLIDO || "-"}</td>
      <td>${a.ESTADO_APRENDIZ}</td>
    `;

    tabla.appendChild(fila);
  });

  console.log(`Mostrando ${aprendices.length} aprendices de la ficha ${codigoFicha}`);
}

loginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (password === PASSWORD_CORRECTA) {
    localStorage.setItem('username', username);
    mostrarPantallaPrincipal(username);
  } else {
    loginError.textContent = 'Contraseña incorrecta. La válida es: adso3064975';
  }
});

function mostrarPantallaPrincipal(username) {
  userDisplay.textContent = username;
  loginContainer.classList.add('hidden');
  mainContainer.classList.remove('hidden');
}

logoutBtn.addEventListener('click', () => {
  localStorage.clear();
  mainContainer.classList.add('hidden');
  loginContainer.classList.remove('hidden');
  loginForm.reset();
  loginError.textContent = '';
});

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM completamente cargado. Iniciando carga de fichas...");

  const savedUsername = localStorage.getItem('username');
  if (savedUsername) {
    mostrarPantallaPrincipal(savedUsername);
  }

  cargarFichas();
  document.getElementById("btnBuscar").addEventListener("click", mostrarFicha);
});
