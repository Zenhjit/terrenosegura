// Configuración - Cambia esta contraseña por la que quieras
const ADMIN_PASSWORD = "admin123";

// Cargar datos al iniciar
$(document).ready(function() {
    cargarDatos();
});

// Validar login
function validarLogin() {
    const password = $('#password').val();
    if (password === ADMIN_PASSWORD) {
        $('#login-form').hide();
        $('#admin-content').show();
        cargarDatosAdmin();
    } else {
        alert('Contraseña incorrecta');
    }
    return false;
}

function cerrarSesion() {
    $('#login-form').show();
    $('#admin-content').hide();
    $('#password').val('');
}

// Cargar datos para el panel admin
function cargarDatosAdmin() {
    $.getJSON('datos.json', function(data) {
        // Mostrar terrenos
        let terrenosHtml = '';
        data.terrenos.forEach((terreno, index) => {
            terrenosHtml += `
                <div class="admin-item">
                    <div class="admin-item-info">
                        <h4>${terreno.titulo}</h4>
                        <p>${terreno.ubicacion} - ${terreno.precio}</p>
                        <small><i class="fas fa-images"></i> ${terreno.imagenes.length} imágenes</small>
                    </div>
                    <div class="admin-item-actions">
                        <button class="btn-editar" onclick="editarTerreno(${index})">
                            <i class="fas fa-edit"></i> Editar
                        </button>
                        <button class="btn-eliminar" onclick="eliminarTerreno(${index})">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </div>
                </div>
            `;
        });
        $('#terrenos-list').html(terrenosHtml);

        // Cargar datos de contacto
        $('#contacto-nombre').val(data.contacto.nombre);
        $('#contacto-telefono').val(data.contacto.telefono);
        $('#contacto-whatsapp').val(data.contacto.whatsapp);
        $('#contacto-email').val(data.contacto.email);
        $('#contacto-horario').val(data.contacto.horario);
    });
}

// Funciones para terrenos
function agregarTerreno() {
    $('#modal-titulo').text('Agregar Nuevo Terreno');
    $('#terreno-id').val('');
    $('#terreno-form')[0].reset();
    $('#terreno-modal').show();
}

function editarTerreno(index) {
    $.getJSON('datos.json', function(data) {
        const terreno = data.terrenos[index];
        $('#modal-titulo').text('Editar Terreno');
        $('#terreno-id').val(index);
        $('#terreno-titulo').val(terreno.titulo);
        $('#terreno-ubicacion').val(terreno.ubicacion);
        $('#terreno-descripcion').val(terreno.descripcion);
        $('#terreno-medidas').val(terreno.medidas);
        $('#terreno-precio').val(terreno.precio);
        $('#terreno-imagenes').val(terreno.imagenes.join('\n'));
        $('#terreno-modal').show();
    });
}

function eliminarTerreno(index) {
    if (confirm('¿Estás seguro de eliminar este terreno?')) {
        $.getJSON('datos.json', function(data) {
            data.terrenos.splice(index, 1);
            guardarDatos(data);
            cargarDatosAdmin();
        });
    }
}

// Guardar terreno (nuevo o editado)
$('#terreno-form').submit(function(e) {
    e.preventDefault();
    
    $.getJSON('datos.json', function(data) {
        // Procesar las URLs de las imágenes (separadas por líneas)
        const imagenesText = $('#terreno-imagenes').val();
        const imagenes = imagenesText.split('\n')
            .map(url => url.trim())
            .filter(url => url.length > 0);
        
        // Validar que el precio tenga el formato correcto
        let precio = $('#terreno-precio').val();
        if (!precio.includes('USD')) {
            // Si no tiene USD, agregarlo
            precio = precio.replace(/[^0-9,]/g, '');
            precio = `$${precio} USD`;
        }
        
        const terreno = {
            titulo: $('#terreno-titulo').val(),
            ubicacion: $('#terreno-ubicacion').val(),
            descripcion: $('#terreno-descripcion').val(),
            medidas: $('#terreno-medidas').val(),
            precio: precio,
            imagenes: imagenes
        };

        const id = $('#terreno-id').val();
        if (id === '') {
            // Agregar nuevo
            data.terrenos.push(terreno);
        } else {
            // Editar existente
            data.terrenos[id] = terreno;
        }

        guardarDatos(data);
        cerrarModal();
        cargarDatosAdmin();
    });
});

// Función para guardar datos en localStorage (en lugar de archivo JSON)
function guardarDatos(data) {
    // Guardar en localStorage del navegador
    localStorage.setItem('terrenosData', JSON.stringify(data));
    alert('Datos guardados en el navegador. En producción, esto requeriría backend.');
    cargarDatosAdmin();
}

// Modificar la carga inicial para usar localStorage si existe
$(document).ready(function() {
    const datosGuardados = localStorage.getItem('terrenosData');
    if (datosGuardados) {
        cargarDatosConLocalStorage(JSON.parse(datosGuardados));
    } else {
        cargarDatos();
    }
});

// Cerrar modal si se hace clic fuera de él
$(window).click(function(event) {
    if ($(event.target).hasClass('modal')) {
        cerrarModal();
    }
});