// CRUD para crear cliente

document.addEventListener('DOMContentLoaded', function() {
    const btnCreate = document.querySelector('.btn-create');
    const btnUpdate = document.querySelector('.btn-update');
    const form = document.getElementById('form-cliente');

    // Crear cliente
    btnCreate.addEventListener('click', async function() {
        const cliente = {
            nombre: document.getElementById('nombre-cliente').value.trim(),
            apellido: document.getElementById('apellido-cliente').value.trim(),
            email: document.getElementById('email-cliente').value.trim(),
            celular: document.getElementById('celular-cliente').value.trim(),
            direccion: document.getElementById('direccion-cliente').value.trim(),
            direccion2: document.getElementById('direccion2-cliente').value.trim(),
            descripcion: document.getElementById('descripcion-cliente').value.trim()
        };
        // Validación básica
        if (!cliente.nombre || !cliente.apellido || !cliente.email || !cliente.celular || !cliente.direccion) {
            alert('Completa todos los campos obligatorios');
            return;
        }
        try {
            const resp = await fetch('http://localhost/backend-apiCrud/clientes?url=clientes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cliente)
            });
            const data = await resp.json();
            if (resp.ok) {
                alert('Cliente creado con éxito');
                window.location.href = 'listado-clientes.html';
            } else {
                alert(data.message || 'Error al crear cliente');
            }
        } catch (error) {
            alert('Error al crear cliente');
        }
    });

    // Si hay parámetro id en la URL, cargar datos y mostrar botón actualizar
    const params = new URLSearchParams(window.location.search);
    if (params.has('id')) {
        const id = params.get('id');
        btnCreate.classList.add('d-none');
        btnUpdate.classList.remove('d-none');
        fetch(`http://localhost/backend-apiCrud/clientes?url=clientes&id=${id}`)
            .then(resp => resp.json())
            .then(cliente => {
                document.getElementById('nombre-cliente').value = cliente.nombre;
                document.getElementById('apellido-cliente').value = cliente.apellido;
                document.getElementById('email-cliente').value = cliente.email;
                document.getElementById('celular-cliente').value = cliente.celular;
                document.getElementById('direccion-cliente').value = cliente.direccion;
                document.getElementById('direccion2-cliente').value = cliente.direccion2 || '';
                document.getElementById('descripcion-cliente').value = cliente.descripcion || '';
            });
        // Actualizar cliente
        btnUpdate.addEventListener('click', async function() {
            const cliente = {
                id: id,
                nombre: document.getElementById('nombre-cliente').value.trim(),
                apellido: document.getElementById('apellido-cliente').value.trim(),
                email: document.getElementById('email-cliente').value.trim(),
                celular: document.getElementById('celular-cliente').value.trim(),
                direccion: document.getElementById('direccion-cliente').value.trim(),
                direccion2: document.getElementById('direccion2-cliente').value.trim(),
                descripcion: document.getElementById('descripcion-cliente').value.trim()
            };
            if (!cliente.nombre || !cliente.apellido || !cliente.email || !cliente.celular || !cliente.direccion) {
                alert('Completa todos los campos obligatorios');
                return;
            }
            try {
                const resp = await fetch('http://localhost/backend-apiCrud/clientes?url=clientes', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(cliente)
                });
                const data = await resp.json();
                if (resp.ok) {
                    alert('Cliente actualizado con éxito');
                    window.location.href = 'listado-clientes.html';
                } else {
                    alert(data.message || 'Error al actualizar cliente');
                }
            } catch (error) {
                alert('Error al actualizar cliente');
            }
        });
    }
});
