/* ==============================
      LJ PIZZAS
      SISTEMA DEL CARRITO
============================== */

let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
function guardarCarrito(){

    localStorage.setItem(
        "carrito",
        JSON.stringify(carrito)
    );

}
function obtenerCarrito(){

    return carrito;

}
function vaciarCarrito(){

    carrito = [];

    guardarCarrito();

    actualizarContador();

}
function totalProductos(){

    let total = 0;

    carrito.forEach(producto=>{

        total += producto.cantidad;

    });

    return total;

}
function totalCompra(){

    let total = 0;

    carrito.forEach(producto=>{

        total += producto.precio * producto.cantidad;

    });

    return total;

}
function agregarProducto(producto){

    // SEGURIDAD: NO AGREGAR PRODUCTOS AGOTADOS
    if(producto.esgotado === true){

        alert("Desculpe! Este produto está esgotado.");

        return false;
    }

    const existente = carrito.find(item=>{

        return item.nombre === producto.nombre;

    });

    if(existente){

        existente.cantidad++;

    } else {

        carrito.push(producto);

    }

    guardarCarrito();


localStorage.setItem("carritoUltimaActividad", Date.now());

    return true;
   
}


function eliminarProducto(indice){

    carrito.splice(indice,1);

    guardarCarrito();

}

function eliminarProductoPorNombre(nombre){

    carrito = carrito.filter(producto => producto.nombre !== nombre);

    guardarCarrito();

}
function aumentarCantidad(indice){

    const carrito = obtenerCarrito();

    carrito[indice].cantidad++;

    guardarCarrito(carrito);

}
function diminuirCantidad(indice){

    const carrito = obtenerCarrito();

    carrito[indice].cantidad--;

    if(carrito[indice].cantidad <= 0){
        carrito.splice(indice,1);
    }

    guardarCarrito(carrito);

}

function actualizarContador(){

    const contador = document.getElementById("contador");

    if(!contador) return;

    contador.textContent = totalProductos();

}
document.addEventListener("DOMContentLoaded", function(){

    actualizarContador();

});

// =============================================
// LJ PIZZAS - REGISTRAR PEDIDOS EN GOOGLE FORMS
// =============================================

async function registrarPedidoGoogleForms() {

    const carrito = obtenerCarrito();

    if (!carrito || carrito.length === 0) {
        console.log("No hay productos para registrar.");
        return false;
    }

    // Datos del cliente
    const nome =
        localStorage.getItem("nomeCliente") || "";

    const telefone =
        localStorage.getItem("telefoneCliente") || "";

    const cep =
        localStorage.getItem("cepCliente") || "";

    const bairro =
        localStorage.getItem("bairroCliente") || "";

    const tipoEntrega =
        localStorage.getItem("tipoEntrega") || "";

    // Identificar forma de entrega
    let entrega = "Não informado";

    if (tipoEntrega === "delivery") {
        entrega = "Delivery";
    }

    if (tipoEntrega === "retirada") {
        entrega = "Retirar no local";
    }

    // Crear número de pedido
    const idPedido =
        "LJ-" + Date.now();

    // Fecha y hora
    const dataHora =
        new Date().toLocaleString("pt-BR", {
            timeZone: "America/Sao_Paulo"
        });

    // Crear descripción del pedido
    let pedido = "";
    let total = 0;

    carrito.forEach(function (produto) {

        const quantidade =
            Number(produto.cantidad) || 0;

        const preco =
            Number(produto.precio) || 0;

        const subtotal =
            quantidade * preco;

        pedido +=
            quantidade + "x " +
            produto.nombre +
            " - R$ " +
            subtotal.toFixed(2) +
            "\n";

        total += subtotal;
    });

    // Preparar los campos de Google Forms
    const dados = new URLSearchParams();

    dados.append("entry.775329763", idPedido);
    dados.append("entry.1183547447", dataHora);
    dados.append("entry.1441440783", nome);
    dados.append("entry.511000280", telefone);
    dados.append("entry.2084137634", cep);
    dados.append("entry.1923952782", bairro);
    dados.append("entry.2035763168", entrega);
    dados.append("entry.1327465048", pedido);
    dados.append(
        "entry.417815626",
        "R$ " + total.toFixed(2)
    );

    // Enviar a Google Forms
    const url =
        "https://docs.google.com/forms/d/e/" +
        "1FAIpQLSc_5WKLi-PRC67T1ZGX39TObt4mYAf_fk_mqDfpxbw8f4rZHQ/" +
        "formResponse";

    try {

        await fetch(url, {
            method: "POST",
            mode: "no-cors",
            body: dados
        });

        console.log(
            "Solicitud de registro enviada a Google Forms.",
            idPedido
        );

        return true;

    } catch (error) {

        console.error(
            "Error al enviar el registro a Google Forms:",
            error
        );

        return false;
    }
}


/* ==========================================
   LJ PIZZAS
   SISTEMA INTELIGENTE DE PEDIDOS
   HORARIO BRASIL
========================================== */

(function(){

"use strict";

const FUSO = "America/Sao_Paulo";


// ==========================================
// HORA OFICIAL DE BRASIL
// ==========================================

function obterHorarioBrasil(){

    const partes = new Intl.DateTimeFormat(
        "en-GB",
        {
            timeZone:FUSO,
            year:"numeric",
            month:"2-digit",
            day:"2-digit",
            hour:"2-digit",
            minute:"2-digit",
            second:"2-digit",
            hourCycle:"h23"
        }
    ).formatToParts(new Date());

    const obter = tipo =>

        Number(
            partes.find(p => p.type === tipo).value
        );

    return {

        ano:obter("year"),

        mes:obter("month"),

        dia:obter("day"),

        hora:obter("hour"),

        minuto:obter("minute")

    };

}


// ==========================================
// FECHA BRASILEÑA
// ==========================================

function formatarData(data){

    return (

        String(data.dia).padStart(2,"0") +

        "/" +

        String(data.mes).padStart(2,"0") +

        "/" +

        data.ano

    );

}


// ==========================================
// DÍA DE LA SEMANA
// ==========================================

function obterDia(data){

    return new Date(

        Date.UTC(
            data.ano,
            data.mes - 1,
            data.dia
        )

    ).getUTCDay();

}


// ==========================================
// HORARIOS DE FUNCIONAMIENTO
// ==========================================

function funcionamento(data){

    const dia = obterDia(data);

    // LUNES CERRADO

    if(dia === 1){

        return null;

    }

    // MARTES A VIERNES

    if(dia >= 2 && dia <= 5){

        return {

            abertura:600,

            fechamento:1320

        };

    }

    // SÁBADO Y DOMINGO

    return {

        abertura:600,

        fechamento:1380

    };

}


// ==========================================
// IDENTIFICAR CATEGORÍAS
// ==========================================

function identificarCategoria(produto){

    const nome = (

        produto.nombre ||

        produto.nome ||

        produto.name ||

        ""

    ).toLowerCase();

    if(nome.includes("pizza")){

        return "pizza";

    }

    if(/hamburg|burger/.test(nome)){

        return "hamburguesa";

    }

    if(/hot.?dog|cachorro.?quente/.test(nome)){

        return "hotdog";

    }

    if(/bebida|refrigerante|suco|agua|água/.test(nome)){

        return "bebida";

    }

    if(/aderezo|molho|maionese/.test(nome)){

        return "aderezo";

    }

    return "outro";

}


// ==========================================
// CALCULAR TIEMPO DE PREPARACIÓN
// ==========================================

function calcularTempoPreparacao(){

    if(typeof obtenerCarrito !== "function"){

        return 0;

    }

    const produtos = obtenerCarrito();

    if(!produtos || produtos.length === 0){

        return 0;

    }

    const grupos = {

        pizza:0,

        hamburguesa:0,

        hotdog:0,

        bebida:0,

        aderezo:0,

        outro:0

    };

    produtos.forEach(produto => {

        const categoria = identificarCategoria(produto);

        const quantidade = Number(produto.cantidad) || 1;

        grupos[categoria] += quantidade;

    });

    const tempos = {

        pizza:15,

        hamburguesa:10,

        hotdog:10,

        bebida:1,

        aderezo:5,

        outro:5

    };

    let maiorTempo = 0;

    Object.keys(grupos).forEach(categoria => {

        const quantidade = grupos[categoria];

        if(quantidade <= 0){

            return;

        }

        let tempo = tempos[categoria];

        if(quantidade > 2){

            tempo += Math.ceil(
                (quantidade - 2) / 2
            ) * 5;

        }

        maiorTempo = Math.max(
            maiorTempo,
            tempo
        );

    });

    return maiorTempo;

}


// ==========================================
// PRÓXIMO DIA
// ==========================================

function proximoDia(data){

    const novaData = new Date(

        Date.UTC(
            data.ano,
            data.mes - 1,
            data.dia + 1
        )

    );

    return {

        ano:novaData.getUTCFullYear(),

        mes:novaData.getUTCMonth() + 1,

        dia:novaData.getUTCDate()

    };

}


// ==========================================
// GERAR HORARIOS INTELIGENTES
// ==========================================

function gerarHorariosRetirada(){

    const campo = document.getElementById("horaRetirada");

    const dataCampo = document.getElementById("dataRetirada");

    if(!campo || !dataCampo){

        return;

    }

    const agora = obterHorarioBrasil();

    const tempoPreparacao = calcularTempoPreparacao();

    const minutosAtuais =

        agora.hora * 60 +

        agora.minuto;

    let data = {

        ano:agora.ano,

        mes:agora.mes,

        dia:agora.dia

    };

    let horario = funcionamento(data);

    let primeiroHorario;

    // ENCONTRAR PRÓXIMO HORARIO DISPONÍVEL

    for(let tentativa = 0; tentativa < 15; tentativa++){

        if(horario){

            primeiroHorario = Math.ceil(

                Math.max(

                    horario.abertura,

                    minutosAtuais + tempoPreparacao

                ) / 15

            ) * 15;

            if(

                primeiroHorario <=

                horario.fechamento - 15

            ){

                break;

            }

        }

        data = proximoDia(data);

        horario = funcionamento(data);

    }

    if(!horario){

        campo.innerHTML =

            '<option value="">Sem horários disponíveis</option>';

        return;

    }

    // ATUALIZAR DATA

    dataCampo.value = formatarData(data);

    // LIMPAR OPÇÕES

    campo.innerHTML =

        '<option value="">Escolha o horário</option>';

    // GERAR HORÁRIOS

    for(

        let minutos = primeiroHorario;

        minutos <= horario.fechamento - 15;

        minutos += 15

    ){

        const h = Math.floor(minutos / 60);

        const m = minutos % 60;

        const hora =

            String(h).padStart(2,"0") +

            ":" +

            String(m).padStart(2,"0");

        const option = document.createElement("option");

        option.value = hora;

        option.textContent = hora;

        campo.appendChild(option);

    }

    // RECUPERAR HORÁRIO SALVO

    const horarioGuardado =

        localStorage.getItem("horarioRetirada");

    if(horarioGuardado){

        const existe = Array.from(campo.options).some(

            option => option.value === horarioGuardado

        );

        if(existe){

            campo.value = horarioGuardado;

        }else{

            localStorage.removeItem("horarioRetirada");

        }

    }

}


// ==========================================
// MOSTRAR TEMPO ESTIMADO
// ==========================================

function atualizarTempoEstimado(){

    const campo = document.getElementById("tempoEstimado");

    if(!campo){

        return;

    }

    const tempo = calcularTempoPreparacao();

    if(tempo === 0){

        campo.textContent =

            "Adicione produtos para calcular o tempo.";

        return;

    }

    campo.textContent =

        "⏱️ Tempo aproximado de preparação: " +

        tempo +

        " minutos.";

}


// ==========================================
// MEMÓRIA DO CLIENTE
// ==========================================

function iniciarMemoria(){

    const campos = [

        "nomeCliente",

        "cepCliente",

        "enderecoCliente",

        "numeroCliente",

        "bairroCliente",

        "complementoCliente"

    ];

    campos.forEach(id => {

        const campo = document.getElementById(id);

        if(!campo){

            return;

        }

        const salvo = localStorage.getItem(id);

        if(salvo !== null){

            campo.value = salvo;

        }

        campo.addEventListener("input",function(){

            localStorage.setItem(

                id,

                campo.value

            );

        });

    });

    // TIPO DE ENTREGA

    const tipo = localStorage.getItem("tipoEntrega");

    if(

        tipo === "retirada" ||

        tipo === "delivery"

    ){

        selecionarEntrega(tipo);

    }

    // HORÁRIO

    const campoHorario = document.getElementById("horaRetirada");

    if(campoHorario){

        campoHorario.addEventListener("change",function(){

            localStorage.setItem(

                "horarioRetirada",

                campoHorario.value

            );

        });

    }

}


// ==========================================
// SELECIONAR ENTREGA
// ==========================================

window.selecionarEntrega = function(tipo){

    const retirada = document.getElementById("retiradaLocal");

    const delivery = document.getElementById("delivery");

    const infoRetirada = document.getElementById("infoRetirada");

    const formDelivery = document.getElementById("formDelivery");

    if(!retirada || !delivery){

        return;

    }

    if(tipo === "retirada"){

        retirada.classList.add("selecionado");

        delivery.classList.remove("selecionado");

        infoRetirada.style.display = "block";

        formDelivery.style.display = "none";

    }

    if(tipo === "delivery"){

        delivery.classList.add("selecionado");

        retirada.classList.remove("selecionado");

        infoRetirada.style.display = "none";

        formDelivery.style.display = "block";

    }

    localStorage.setItem("tipoEntrega",tipo);

};


// ==========================================
// CEP AUTOMÁTICO
// ==========================================

function iniciarCEP(){

    const campo = document.getElementById("cepCliente");

    if(!campo){

        return;

    }

    campo.addEventListener("input",function(){

        let cep = campo.value.replace(/\D/g,"").substring(0,8);

        if(cep.length > 5){

            cep = cep.substring(0,5) + "-" + cep.substring(5);

        }

        campo.value = cep;

        localStorage.setItem("cepCliente",cep);

        const limpo = cep.replace(/\D/g,"");

        if(limpo.length !== 8){

            return;

        }

        if(/^(\d)\1{7}$/.test(limpo)){

            return;

        }

        fetch("https://viacep.com.br/ws/" + limpo + "/json/")

        .then(resposta => resposta.json())

        .then(dados => {

            if(dados.erro){

                alert("CEP não encontrado.");

                return;

            }

            const endereco = document.getElementById("enderecoCliente");

            const bairro = document.getElementById("bairroCliente");

            endereco.value = dados.logradouro || "";

            bairro.value = dados.bairro || "";

            localStorage.setItem("enderecoCliente",endereco.value);

            localStorage.setItem("bairroCliente",bairro.value);

        })

        .catch(error => {

            console.error("Erro CEP:",error);

        });

    });

}


// ==========================================
// INICIAR SISTEMA
// ==========================================

function iniciar(){

    iniciarMemoria();

    iniciarCEP();

    gerarHorariosRetirada();

    atualizarTempoEstimado();

    const horario = document.getElementById("horaRetirada");

    if(horario){

        horario.addEventListener("change",function(){

            localStorage.setItem(

                "horarioRetirada",

                horario.value

            );

        });

    }

    // ATUALIZAR AO MUDAR O CARRINHO

    const lista = document.getElementById("listaProdutos");

    if(lista){

        new MutationObserver(function(){

            gerarHorariosRetirada();

            atualizarTempoEstimado();

        }).observe(lista,{

            childList:true,

            subtree:true

        });

    }

    // ATUALIZAR DATA E DISPONIBILIDADE PERIODICAMENTE

    setInterval(function(){

        gerarHorariosRetirada();

        atualizarTempoEstimado();

    },60000);

}

if(document.readyState === "loading"){

    document.addEventListener("DOMContentLoaded",iniciar);

}else{

    iniciar();

}

})();

// ==========================================
// DATA AUTOMÁTICA - HORÁRIO DE BRASÍLIA
// ==========================================

function atualizarDataBrasil(){

    const campo = document.getElementById("dataRetirada");

    if(!campo) return;

    const agora = new Date();

    const dataBrasil = new Intl.DateTimeFormat(
        "pt-BR",
        {
            timeZone: "America/Sao_Paulo",
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    ).format(agora);

    campo.value = dataBrasil;

}



// ==========================================
// VALIDAR FORMULARIO DE RETIRADA
// ==========================================

function validarRetirada(){

    const nombre = document.getElementById("nomeCliente");

    const data = document.getElementById("dataRetirada");

    const horario = document.getElementById("horaRetirada");

    if(!nombre || !data || !horario){

        alert("Erro ao verificar os dados do pedido.");

        return false;

    }

    if(!nombre.value.trim()){

        alert("Por favor, informe seu nome completo.");

        nombre.focus();

        return false;

    }

    if(!data.value.trim()){

        alert("A data de retirada não foi identificada.");

        return false;

    }

    if(!horario.value){

        alert("Por favor, escolha o horário de retirada.");

        horario.focus();

        return false;

    }

    return true;

}


// ==========================================
// VALIDAR FORMULARIOS ANTES DE WHATSAPP
// ==========================================

window.validarAntesWhatsApp = function(){

    const tipo = localStorage.getItem("tipoEntrega");

    if(!tipo){

        alert("Por favor, escolha retirada ou delivery.");

        return false;

    }

    // ==================================
    // VALIDAR RETIRADA NO LOCAL
    // ==================================

    if(tipo === "retirada"){

        const nome = document.getElementById("nomeCliente");
        const data = document.getElementById("dataRetirada");
        const horario = document.getElementById("horaRetirada");

        if(!nome.value.trim()){

            alert("Por favor, informe seu nome completo.");

            nome.focus();

            return false;

        }

        if(!data.value.trim()){

            alert("A data de retirada não foi identificada.");

            return false;

        }

        if(!horario.value){

            alert("Por favor, escolha o horário de retirada.");

            horario.focus();

            return false;

        }

    }

    // ==================================
    // VALIDAR DELIVERY
    // ==================================

    if(tipo === "delivery"){

        const campos = [

            {
                id:"nomeCliente",
                mensagem:"Por favor, informe seu nome completo."
            },

            {
                id:"cepCliente",
                mensagem:"Por favor, informe seu CEP."
            },

            {
                id:"enderecoCliente",
                mensagem:"Por favor, informe seu endereço."
            },

            {
                id:"numeroCliente",
                mensagem:"Por favor, informe o número do endereço."
            },

            {
                id:"bairroCliente",
                mensagem:"Por favor, informe seu bairro."
            }

        ];

        for(const item of campos){

            const campo = document.getElementById(item.id);

            if(!campo || !campo.value.trim()){

                alert(item.mensagem);

                if(campo){

                    campo.focus();

                }

                return false;

            }

        }

        // VALIDAR CEP COM 8 DÍGITOS

        const cep = document
            .getElementById("cepCliente")
            .value
            .replace(/\D/g,"");

        if(cep.length !== 8){

            alert("Por favor, informe um CEP válido.");

            document.getElementById("cepCliente").focus();

            return false;

        }

    }

    // ==================================
    // TODOS OS CAMPOS ESTÃO CORRETOS
    // ==================================

    enviarWhatsApp();

    return true;

};

// ==========================================
// LJ PIZZAS - CANCELAR PEDIDO COMPLETO
// ==========================================

function cancelarPedidoCompleto(){

    const confirmar = confirm(
        "Deseja realmente cancelar seu pedido?\n\n" +
        "Todos os produtos e informações serão apagados."
    );

    if(!confirmar){

        return;

    }

    // ==================================
    // 1. VACIAR CARRITO
    // ==================================

    localStorage.removeItem("carrito");


    // ==================================
    // 2. LIMPIAR TIPO DE ENTREGA
    // ==================================

    localStorage.removeItem("tipoEntrega");


    // ==================================
    // 3. LIMPIAR FORMA DE PAGO
    // ==================================

    localStorage.removeItem("formaPagamento");


    // ==================================
    // 4. LIMPIAR SELECCIONES VISUALES
    // ==================================

    localStorage.removeItem("seleccionadas");


    // ==================================
    // 5. LIMPIAR FECHA Y HORA
    // ==================================

    localStorage.removeItem("dataRetirada");

    localStorage.removeItem("horaRetirada");


    // ==================================
    // 6. LIMPIAR DATOS DEL CLIENTE
    // ==================================

    localStorage.removeItem("nomeCliente");

    localStorage.removeItem("cepCliente");

    localStorage.removeItem("enderecoCliente");

    localStorage.removeItem("numeroCliente");

    localStorage.removeItem("bairroCliente");

    localStorage.removeItem("complementoCliente");


    // ==================================
    // 7. MENSAJE DE CONFIRMACIÓN
    // ==================================

    alert("Seu pedido foi cancelado com sucesso!");


    // ==================================
    // 8. VOLVER AL MENÚ PRINCIPAL
    // ==================================

    window.location.href = "index.html";

}

// =====================================
// VENCIMIENTO AUTOMÁTICO DEL CARRITO
// LJ PIZZAS - 24 HORAS
// =====================================

const TIEMPO_EXPIRACION = 24 * 60 * 60 * 1000;

function controlarExpiracionCarrito() {

    const carrito = localStorage.getItem("carrito");

    if (!carrito || carrito === "[]") {
        localStorage.removeItem("carritoUltimaActividad");
        return;
    }

    let ultimaActividad = localStorage.getItem(
        "carritoUltimaActividad"
    );

    // Para carritos antiguos sin fecha registrada
    if (!ultimaActividad) {

        localStorage.setItem(
            "carritoUltimaActividad",
            Date.now()
        );

        return;
    }

    const tiempoTranscurrido =
        Date.now() - Number(ultimaActividad);

    if (tiempoTranscurrido >= TIEMPO_EXPIRACION) {

        localStorage.removeItem("carrito");

        localStorage.removeItem("tipoEntrega");
        localStorage.removeItem("formaPagamento");
        localStorage.removeItem("formaPago");

        localStorage.removeItem("dataRetirada");
        localStorage.removeItem("horaRetirada");

        localStorage.removeItem("nomeCliente");
        localStorage.removeItem("cepCliente");
        localStorage.removeItem("enderecoCliente");
        localStorage.removeItem("numeroCliente");
        localStorage.removeItem("bairroCliente");
        localStorage.removeItem("complementoCliente");

        localStorage.removeItem("carritoUltimaActividad");

        console.log("Pedido pendiente vencido y eliminado.");
    }
}

// Ejecutar al cargar la página
controlarExpiracionCarrito();