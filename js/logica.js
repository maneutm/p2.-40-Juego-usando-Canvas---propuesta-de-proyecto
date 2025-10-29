// para pantalla de carga
const pantallaCarga = document.getElementById('pantallaCarga');
const btnSi = document.getElementById('btnSi');
const btnNo = document.getElementById('btnNo');
const juego = document.getElementById('juego');
let juegoiniciado=false;
//canvas
const canvas = document.getElementById('lienzo');
const ctx = canvas.getContext('2d');
//marcador
const marcadorElem = document.querySelector('.marcador');
const vidasElem = document.querySelector('.vidas');

let puntos = 0;
let vidas = 5;
let tiempoAcumulado = 0;
let ultimoTiempo = 0;
let inmunidad = 0;

function ajustarCanvas() {
    // El canvas ocupa el ancho disponible del contenedor .area
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}
window.addEventListener('resize', () => {
    ajustarCanvas();
    dibujar(); // redibujar al redimensionar
});
ajustarCanvas();

//pantalla de inicio
const musica = document.getElementById('musicaFondo');
musica.volume = 0.5;


btnSi.addEventListener('click', () => {
    alert("Instrucciones:\n- Usa las flechas para moverte sobre la carretera \n evita los obstaculos y obten la mayor puntuacion por cada segundo dobrevivido");
    pantallaCarga.style.display = 'none';
    juego.style.display = 'flex';
    ajustarCanvas();
    dibujar();
    const musica = document.getElementById('musicaFondo');
    musica.volume = 0.5; // opcional, ajustar volumen (0.0 a 1.0)
    musica.play();

    // Variables de juego
    let puntos = 0;
    let vidas = 5;
    let tiempoAcumulado = 0; // para marcador
    let ultimoTiempo = performance.now();

    function actualizarMarcador(delta) {
        tiempoAcumulado += delta;
        if (tiempoAcumulado >= 1000) { // cada 1 segundo
            puntos += 10;
            tiempoAcumulado -= 1000;
            marcadorElem.textContent = puntos;
            vidasElem.textContent = vidas;
        }
    }

function loopJuego(now) {
    const escX = canvas.width / 1000;
    const escY = canvas.height / 1000;
    
    const delta = now - ultimoTiempo;
    ultimoTiempo = now;

    // Reducir tiempo de inmunidad
    if (inmunidad > 0) inmunidad -= delta;

    // Mover obstáculos (basado en delta para que no sean tan rápidos)
    const velocidad = 200; // px por segundo
    for (const obs of obstaculos) {
        obs.x -= (velocidad * delta) / 1000;
    }

    // Eliminar obstáculos que ya salieron y crear nuevos
    for (let i = obstaculos.length - 1; i >= 0; i--) {
        if (obstaculos[i].x + obstaculos[i].ancho < 0) {
            obstaculos.splice(i, 1);
        }
    }
    while (obstaculos.length < Maxobstaculos) {
        crearObstaculo();
    }

    // Detectar colisiones solo si no está en inmunidad
    if (inmunidad <= 0) {
        for (const obs of obstaculos) {
            if (hayColision(autoState, obs)) {
                vidas--;
                autoState.x = 0;
                autoState.y = 565;
                autoState.dir = 'normal';
                inmunidad = 3000; // 500ms de inmunidad
                break;
            }
        }
    }

    // Actualizar marcador
    actualizarMarcador(delta);

    // Dibujar todo
    dibujar();

    // Continuar loop
    if (vidas > 0) requestAnimationFrame(loopJuego);
    else Juegoterminado();
}

    requestAnimationFrame(loopJuego);
});


btnNo.addEventListener('click', () => {
    
    pantallaCarga.innerHTML = "<h1>¡vuelva pronto!</h1>";
});

// imagenes
const fondo = new Image();
fondo.src = "imagenes/carreterafondo.png";

const semaforo = new Image();
semaforo.src = "imagenes/semaforo.png";

const pare = new Image();
pare.src = "imagenes/pare.png";

const nopase = new Image();
nopase.src = "imagenes/nopase.png";

const señaldetrafico = new Image();
señaldetrafico.src = "imagenes/señaldetrafico.png";

const señaldetrafico2 = new Image();
señaldetrafico2.src = "imagenes/señaldetrafico2.png";

const auto = new Image();
auto.src = "imagenes/autonormal-removebg-preview.png";

const autoArriba = new Image();
autoArriba.src = "imagenes/haciaarriba-removebg-preview.png";

const autoAbajo = new Image();
autoAbajo.src = "imagenes/haciaabajo-removebg-preview.png";


//ajuste por default
let fondoCargado = false;
let semaforoCargado = false;
let nopaseCargado = false;
let pareCargado = false;
let señaldetraficoCargado = false;
let señaldetrafico2Cargado = false;
let autoCargado = false;
let autoAbajoCargado = false;
let autoArribaCargado=false;

fondo.onload = () => { fondoCargado = true; dibujar(); };
/*semaforo.onload = () => { semaforoCargado = true; dibujar(); };
pare.onload = () => { pareCargado = true; dibujar(); };
nopase.onload = () => { nopaseCargado = true; dibujar(); };
señaldetrafico.onload = () => { señaldetraficoCargado = true; dibujar(); };
*/
señaldetrafico2.onload = () => { señaldetrafico2Cargado = true; dibujar(); };
auto.onload = () => { autoCargado = true; dibujar(); };

const escX = canvas.width / 1000;
const escY = canvas.height / 1000;
const autoState = {
    x: 0,
    y: 565,
    ancho: 80,
    alto: 45,
    dir: 'normal' // 'normal', 'up', 'down'
};

//posiciones por defecto
const obstaculos =[
    {img:pare,x:960,y:565,ancho:40,alto:40}, //carril 1
    {img:nopase,x:960,y:630,ancho:40,alto:40 }, //carril2
    {img:señaldetrafico,x:700,y:705,ancho:40,alto:40}, //carril3
    {img:señaldetrafico2,x:700,y:780,ancho:40,alto:40 }//carril4
];
const posiciony=[565,630,705,780];//posicion de los carriles
const Maxobstaculos=3; //para controlar que almenos exista un carril por donde podra pasar el auto
const paso = 3;


// función para crear un obstáculo
function crearObstaculo() {
    //some(o => o.y === y) verifica si hay un obtaculo en el carril
    const disponible = posiciony.filter(y => !obstaculos.some(o => o.y === y));
    //posiciony.filter(y => !obstaculos.some(o => o.y === y) devuleve los carriles sin obstaculos

    // si no hay un carril de los 3 que existen disponibles, entonces no crea el objeto
    if (disponible.length === 0) return;

//si existe un carril disponible se genera un numero entre los carriles libres
    const yElegido = disponible[Math.floor(Math.random() * disponible.length)];

    const imgOpciones = [pare, nopase, señaldetrafico, señaldetrafico2];
    //se eligen imagenes de manera aleatoria para ponerlas en el carril 
    const img = imgOpciones[Math.floor(Math.random() * imgOpciones.length)];

    obstaculos.push({
        img,
        x: 1000,  // empieza fuera de pantalla
        y: yElegido,
        ancho: 40,
        alto: 40
    });
}
// mover obstáculos al detectar flecha
function moverObstaculos() {
    for (const obs of obstaculos) {
        obs.x -= 5; //para simular el efecto de que sale de la pantalla
    }

    // eliminar obstáculos que ya se salieron y crear nuevos
    for (let i = obstaculos.length - 1; i >= 0; i--) { 
        // se revisa si el obstaculo ya salio del lienzo
        if (obstaculos[i].x + obstaculos[i].ancho < 0) {
            obstaculos.splice(i, 1);
        }
    }

    // mantener máximo 3 obstáculos
    while (obstaculos.length < Maxobstaculos) {
        crearObstaculo();
    }
}

// Ajustar canvas al tamaño del contenedor
function ajustarCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}
window.addEventListener('resize', () => {
    ajustarCanvas();
    dibujar();
});
ajustarCanvas();

// Movimiento con flechas
window.addEventListener('keydown', (e) => {
      // Prevenir que la página se mueva
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
        e.preventDefault();
    }

    juegoiniciado=true;

    const escX = canvas.width / 1000;
    const escY = canvas.height / 1000;
    switch(e.key) {
        case 'ArrowLeft':
            if (autoState.x * escX > 0) autoState.x -= paso;
            autoState.dir = 'normal';
            break;
        case 'ArrowRight':
            if (autoState.x * escX < 920) autoState.x += paso;
            autoState.dir = 'normal';
            break;
        case 'ArrowUp':
            if (autoState.y > 565) autoState.y -= paso;
            if (autoState.x < 920) autoState.x += paso;
            autoState.dir = 'up';
            break;
        case 'ArrowDown':
            if (autoState.y < 780) autoState.y += paso;
            if (autoState.x < 920) autoState.x += paso;
            autoState.dir = 'down';
            break;
    }
});
//detecccion de colisiones
function hayColision(auto, obstaculo) {
    const escX = canvas.width / 1000;
    const escY = canvas.height / 1000;

    const ax = auto.x * escX;
    const ay = auto.y * escY;
    const aw = auto.ancho * escX;
    const ah = auto.alto * escY;

    const ox = obstaculo.x * escX;
    const oy = obstaculo.y * escY;
    const ow = obstaculo.ancho * escX;
    const oh = obstaculo.alto * escY;

    return (
        ax < ox + ow &&
        ax + aw > ox &&
        ay < oy + oh &&
        ay + ah > oy
    );
}
function dibujar() {
    const escX = canvas.width / 1000;
    const escY = canvas.height / 1000;
    if (!fondoCargado || !autoCargado) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Fondo
    ctx.drawImage(fondo, 0, 0, canvas.width, canvas.height);

    // Auto
    let imgAuto;
    if (autoState.dir === 'up') imgAuto = autoArriba;
    else if (autoState.dir === 'down') imgAuto = autoAbajo;
    else imgAuto = auto;

    ctx.drawImage(
        
        imgAuto,
        autoState.x * escX,
        autoState.y * escY,
        autoState.ancho * escX,
        autoState.alto * escY
    );

    // Obstáculos
    for (const obs of obstaculos) {
        ctx.drawImage(
            obs.img,
            obs.x * escX,
            obs.y * escY,
            obs.ancho * escX,
            obs.alto * escY
        );
    }
}
function Juegoterminado() {
    juego.style.display = 'none';  // ocultar juego
    musica.pause();
    alert("¡Fin del juego! Has perdido todas tus vidas, si desea volver a jugar por favor presione F5");
}

function actualizarMarcador() {
    puntosElem.textContent = puntos;
    vidasElem.textContent = vidas;
    playerNameDisplay.textContent = playerNombre;
}