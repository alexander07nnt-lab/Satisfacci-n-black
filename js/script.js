  document.addEventListener("DOMContentLoaded", ()=>{

    // ================= LOADER =================
    setTimeout(()=>{
      const loader = document.getElementById("loaderOverlay");
      if(loader){
        loader.classList.add("zoomOut");
        setTimeout(()=> loader.remove(),1000);
      }
    },1500);

    // 🟢 CREAR CÓDIGO ÚNICO FIJO DESDE EL INICIO (NUEVO)
    obtenerCodigoBase();

  // ================= CONTROL DE INTENTOS (MAX 3) =================
  const intentos = parseInt(localStorage.getItem("mdo_intentos") || "0");

  if(intentos >= 3){
    showAlreadyDone();
    return;
  }

    initIntroScreen();
    
  });

  // ================= PREGUNTAS =================
  const questions = [
    {
      scale: "1. ¿Qué tan satisfecho(a) se encuentra con el diplomado de Ortodoncia en MDO?",
      text: "¿Cuáles fueron los principales factores que influyeron en su calificación?"
    },
    {
      scale: "2. ¿Qué tan probable es que califique como excelente la calidad de la enseñanza recibida (docentes, metodología y contenidos)?",
      text: "¿Qué aspectos considera que se deberían fortalecer o mejorar?"
    },
    {
      scale: "3. ¿Qué tanto considera que el diplomado ha cumplido con sus expectativas iniciales como profesional odontólogo?",
      text: "¿Por qué? (Respuesta breve)"
    },
    {
      scale: "4. ¿Qué tan satisfecho(a) está con las instalaciones, equipamiento y recursos clínicos (Limpieza, Unidades y Tecnología) de MDO?",
      text: "¿Qué mejoras considera necesarias?"
    },
    {
      scale: "5. ¿Qué tan probable es que recomiende MDO a un colega o amigo?",
      text: "¿Cuál es la razón principal de su respuesta?"
    }
  ];


  // ================= VARIABLES =================
  let selectedSede = "";
  let selectedGrupo = "";
  let selectedTipo = "";
  let selectedPrograma = "";
  let generatedID = "";
  let current = 0;
  let answers = [];
  let selected = null;

  // ================= CÓDIGO ÚNICO FIJO POR USUARIO =================
  function obtenerCodigoBase(){

    // Si ya existe, reutilizarlo (NO cambia nunca)
    let codigo = localStorage.getItem("mdo_codigo_base");

    if(codigo){
      return codigo;
    }

    // Generar 3 números aleatorios (100-999)
    const numeros = Math.floor(100 + Math.random() * 900);

    // Generar 3 letras aleatorias (AAA-ZZZ)
    const letras = Array.from({length:3}, () =>
      String.fromCharCode(65 + Math.floor(Math.random() * 26))
    ).join("");

    codigo = `${numeros}${letras}`;

    // Guardar para que se mantenga SIEMPRE en ese dispositivo
    localStorage.setItem("mdo_codigo_base", codigo);

    return codigo;
  }

  const scale = document.getElementById("scale");
  const value = document.getElementById("value");
  const questionText = document.getElementById("questionText");
  const textQuestion = document.getElementById("textQuestion");
  const textAnswer = document.getElementById("textAnswer");
  const circles = document.querySelectorAll(".circle");
  const nextBtn = document.getElementById("nextBtn");


  // ================= CARGAR PREGUNTA =================
  function loadQuestion(){

    questionText.innerText = questions[current].scale;
    textQuestion.innerHTML = `${questions[current].text}
    <span class="opcional">(Opcional)</span>
  `;
    textAnswer.value = "";
    selected = null;

    scale.innerHTML = "";

    for(let n=0;n<=10;n++){
      scale.innerHTML += `
        <input type="radio" name="nps" id="nps_${n}" value="${n}">
        <label for="nps_${n}">${n}</label>
      `;
    }

    value.innerText = "Seleccionado: -";

    scale.onchange = e=>{
      selected = e.target.value;
      value.innerText = "Seleccionado: " + selected;
    }
  }


  // ================= BOTÓN SIGUIENTE =================
  nextBtn.onclick = ()=>{

    if(selected === null){
      alert("Seleccione una opción");
      return;
    }

    answers.push({
      question: questions[current].scale,
      scale: selected,
      text: textAnswer.value || ""
    });

    current++;

    if(current < questions.length){

      circles[current-1].classList.add("done");
      loadQuestion();

    } else {

      document.querySelector(".right").innerHTML = `
    <div class="agradecimiento animado-final">
      <h1 class="titulo-final">¡Gracias por confiar en MDO 💙!</h1>

      <div class="mensaje-dinamico">
        <p id="mensajeSecuencial" class="mensaje-final visible"></p>
      </div>

      <button class="send-btn boton-final" onclick="sendData()">
        Enviar Resultados
      </button>
    </div>
  `;

  iniciarMensajesSecuenciales();
    }
  };

  // ================= ENVIAR DATOS =================
  function sendData(){

    const boton = document.querySelector(".send-btn");

    /* ===== ESTADO LOADING ===== */
    boton.classList.add("loading-activo");
    boton.disabled = true;

    boton.innerHTML = `
      <div class="btn-loading">
        <div class="spinner"></div>
        <span>Cargando...</span>
      </div>
    `;
    /* =========================== */

    let params = new URLSearchParams();
    params.append("fecha", new Date().toLocaleString());
    params.append("ID", generatedID);
    params.append("GRUPO", selectedGrupo);
    params.append("SEDE", selectedSede);
    params.append("TIPO", selectedTipo);
    params.append("PROGRAMA", selectedPrograma);

    answers.forEach((ans, index)=>{
      params.append("p"+(index+1)+"_escala", ans.scale);
      params.append("p"+(index+1)+"_texto", ans.text);
    });

    fetch("https://script.google.com/macros/s/AKfycbyxP9cAoS-mmZdl6tpDBEGciVt8LRngupoTDDqhVHx3L3SI9hhEyGR0w2xCO-Z5jqws/exec",{
      method:"POST",
      body:params
    })
    .then(res=>res.text())
    .then(()=>{
      let intentos = parseInt(localStorage.getItem("mdo_intentos") || "0");
      intentos++;
      localStorage.setItem("mdo_intentos", intentos);

      activarAnimacionEnvio();
  })
    .catch(err=>{
      alert("Error al enviar datos");
      console.error(err);

      /* Si falla, restauramos botón */
      boton.classList.remove("loading-activo");
      boton.disabled = false;
      boton.innerHTML = "Enviar Resultados";
    });
  }

  // ================= ANIMACIÓN ENVÍO =================
  function activarAnimacionEnvio(){

    const contenedor = document.querySelector(".agradecimiento");

    contenedor.classList.add("subir-agradecimiento");

    const boton = document.querySelector(".send-btn");
    boton.style.display = "none";

    const mensaje = document.createElement("div");
    mensaje.classList.add("mensaje-exito");

    mensaje.innerHTML = `
      <div class="check-container">
        <svg viewBox="0 0 52 52" class="checkmark">
          <circle class="checkmark__circle" cx="26" cy="26" r="25" fill="none"/>
          <path class="checkmark__check" fill="none" d="M14 27l7 7 16-16"/>
        </svg>
      </div>
      <h2>Resultados enviados</h2>
      <p style="margin-top:15px;">ID de registro: <strong>${generatedID}</strong></p>

    `;

    contenedor.appendChild(mensaje);
  }
  function iniciarMensajesSecuenciales(){

    const mensajes = [
      "Tu opinión nos ayuda a seguir mejorando y ofrecerte una formación de excelencia",
      "Síguenos en nuestras redes para estar al día con contenido, novedades y experiencias",
      "No olvides compartir MDO con tus colegas para que también formen parte de nuestra comunidad"
    ];

    const contenedor = document.getElementById("mensajeSecuencial");

    let index = 0;

    function mostrarMensaje(){
      contenedor.classList.remove("visible");
      contenedor.classList.add("oculto");

      setTimeout(()=>{
        contenedor.textContent = mensajes[index];
        contenedor.classList.remove("oculto");
        contenedor.classList.add("visible");

        if(index < mensajes.length - 1){
          index++;
          setTimeout(mostrarMensaje, 2000);
        }

      },500);
    }

    // Mostrar el primero inmediatamente
    contenedor.textContent = mensajes[0];

    setTimeout(()=>{
      index = 1;
      mostrarMensaje();
    },2000);
  }


  // ================= PANTALLA BLOQUEADO (SOLO AL REFRESCAR) =================
  function showAlreadyDone(){

    const idGuardado = localStorage.getItem("mdo_id_generado") || "";

    document.querySelector(".right").innerHTML = `
      <div id="lockScreen" class="lock-screen">
        <h1 class="lock-title">Usted ya realizó el cuestionario</h1>
        <p class="lock-text">
          Nuestro sistema registra una única participación por usuario.
        </p>
        <p class="lock-id"><strong>ID:</strong> ${idGuardado}</p>
      </div>
    `;
  }


  function initIntroScreen(){

    const sedeBtns = document.querySelectorAll("#sedeGroup button");
    const tipoBtns = document.querySelectorAll("#tipoGroup button");
    const opcionesDiv = document.getElementById("opcionesDinamicas");
    const continueBtn = document.getElementById("continueBtn");
    const grupoInput = document.getElementById("grupoInput");

    grupoInput.oninput = ()=>{
      selectedGrupo = grupoInput.value.trim();
      validar();
    };

    sedeBtns.forEach(btn=>{
      btn.onclick = ()=>{
        sedeBtns.forEach(b=>b.classList.remove("activo"));
        btn.classList.add("activo");
        selectedSede = btn.dataset.sede;
        validar();
      };
    });

    tipoBtns.forEach(btn=>{
      btn.onclick = ()=>{
        tipoBtns.forEach(b=>b.classList.remove("activo"));
        btn.classList.add("activo");
        selectedTipo = btn.dataset.tipo;
        renderOpciones(selectedTipo);
      };
    });

    function renderOpciones(tipo){

      selectedPrograma = "";
      opcionesDiv.innerHTML = "";

      if(tipo === "DPLO"){
        opcionesDiv.innerHTML = `
          <select id="programaSelect">
            <option value="">Seleccione Diplomado</option>
            <option value="EST-DENT">Estética Dental</option>
            <option value="IMPL-OR">Implantología Oral</option>
            <option value="ORTO">Ortodoncia</option>
            <option value="REH-OR-EST">Rehabilitación Oral Estético Funcional</option>
            <option value="ENDO-ROT">Endodoncia con sistemas rotacionales</option>
            <option value="CIR-OR-GEN">Cirugía Oral para el Odontólogo General</option>
            
          </select>
        `;
      }

      if(tipo === "ESP"){
        opcionesDiv.innerHTML = `
          <select id="programaSelect">
            <option value="">Seleccione Especialidad</option>
            <option value="EST-DENT">Estética Dental</option>
            <option value="IMPL-OR">Implantología Oral</option>
            <option value="ORTO-OM">Ortodoncia y Ortopedia Maxilar</option>
            <option value="REH-OR">Rehabilitación Oral</option>
            <option value="ENDO-CAR">Endodoncia y Cariología</option>
            <option value="ODPED">Odontopediatría</option>
          </select>
        `;
      }

      if(tipo === "FLLD"){
        opcionesDiv.innerHTML = `
          <input type="text" id="programaInput" class="input-full" placeholder="Tema del Full Day">
        `;
      }

      const select = document.getElementById("programaSelect");
      const input = document.getElementById("programaInput");

      if(select){
        select.onchange = ()=>{
          selectedPrograma = select.value;
          validar();
        };
      }

      if(input){
        input.oninput = ()=>{
          selectedPrograma = input.value.trim().toUpperCase();
          validar();
        };
      }
    }

    function validar(){
      if(selectedSede && selectedTipo && selectedPrograma && selectedGrupo){
        continueBtn.style.display = "block";
      }
    }

  continueBtn.onclick = ()=>{

    // Obtener código fijo del usuario (3 números + 3 letras)
    const codigoBase = obtenerCodigoBase();

    if(selectedTipo === "FLLD"){
      generatedID = `${selectedSede}-${selectedTipo}-${selectedPrograma}-${codigoBase}`;
    }else{
      generatedID = `${selectedSede}-${selectedTipo}-${selectedPrograma}-${selectedGrupo}-${codigoBase}`;
    }

    // Guardar el ID completo actual
    localStorage.setItem("mdo_id_generado", generatedID);

    document.getElementById("introScreen").style.display = "none";
    document.getElementById("quizContent").style.display = "block";

    loadQuestion();
  };


  }
