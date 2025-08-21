// CRUD para crear y actualizar pedidos

document.addEventListener('DOMContentLoaded', async function() {
    const btnCreate = document.querySelector('.btn-create');
    const btnUpdate = document.querySelector('.btn-update');
    const form = document.getElementById('form-pedido');
    const clienteSelect = document.getElementById('cliente-select');
    const productoSelect = document.getElementById('producto-select');
    const productosPedido = document.getElementById('productos-pedido');
    const totalPedidoSpan = document.getElementById('total-pedido');
    let productos = [];

    // Cargar clientes reales
    try {
        const respClientes = await fetch('http://localhost/backend-apiCrud/clientes?url=clientes');
        const clientes = await respClientes.json();
        clienteSelect.innerHTML = '<option value="">Seleccionar Cliente</option>';
        clientes.forEach(c => {
            clienteSelect.innerHTML += `<option value="${c.id_cliente}">${c.nombre} ${c.apellido}</option>`;
        });
    } catch (error) {
        // Si falla, deja los de ejemplo
    }

    // Cargar productos reales
    try {
        const respProductos = await fetch('http://localhost/backend-apiCrud/productos?url=productos');
        const productosBD = await respProductos.json();
        productoSelect.innerHTML = '<option value="">Seleccionar Producto</option>';
        productosBD.forEach(p => {
            productoSelect.innerHTML += `<option value="${p.id}" data-precio="${p.precio}">${p.nombre} - $${p.precio.toLocaleString()}</option>`;
        });
    } catch (error) {
        // Si falla, deja los de ejemplo
    }

    // Agregar producto al pedido
    document.getElementById('btn-agregar-producto').addEventListener('click', function() {
        const prodId = parseInt(productoSelect.value);
        const prodText = productoSelect.options[productoSelect.selectedIndex].text;
        const prodPrecio = parseInt(productoSelect.options[productoSelect.selectedIndex].getAttribute('data-precio')) || 0;
        const cantidad = parseInt(document.getElementById('cantidad').value) || 1;
        if (!prodId || isNaN(prodId) || cantidad < 1) {
            alert('Selecciona producto y cantidad válida');
            return;
        }
        // Si ya está, suma cantidad
        const existente = productos.find(p => p.id === prodId);
        if (existente) {
            existente.cantidad += cantidad;
            existente.subtotal = existente.cantidad * existente.precio;
        } else {
            productos.push({
                id: prodId,
                nombre: prodText.split(' - ')[0],
                precio: prodPrecio,
                cantidad: cantidad,
                subtotal: cantidad * prodPrecio
            });
        }
        renderProductos();
    });

    function renderProductos() {
        productosPedido.innerHTML = '';
        let total = 0;
        productos.forEach((p, i) => {
            productosPedido.innerHTML += `
                <tr>
                    <td>${p.nombre}</td>
                    <td>$${p.precio.toLocaleString()}</td>
                    <td>${p.cantidad}</td>
                    <td>$${p.subtotal.toLocaleString()}</td>
                    <td><button type="button" class="btn btn-danger btn-sm btn-remove" data-index="${i}"><i class="fas fa-trash"></i></button></td>
                </tr>
            `;
            total += p.subtotal;
        });
        totalPedidoSpan.textContent = total.toLocaleString();
        // Eliminar producto
        document.querySelectorAll('.btn-remove').forEach(btn => {
            btn.addEventListener('click', function() {
                const idx = this.getAttribute('data-index');
                productos.splice(idx, 1);
                renderProductos();
            });
        });
    }

    // Crear pedido
    btnCreate.addEventListener('click', async function() {
        const pedido = {
            id_cliente: clienteSelect.value,
            metodo_pago: document.getElementById('metodo-pago').value,
            descuento: parseInt(document.getElementById('descuento').value) || 0,
            aumento: parseInt(document.getElementById('aumento').value) || 0,
            productos: productos.map(p => ({
                id: parseInt(p.id),
                nombre: p.nombre,
                precio: p.precio,
                cantidad: p.cantidad,
                subtotal: p.subtotal
            }))
        };
        if (!pedido.id_cliente || !pedido.metodo_pago || pedido.productos.length === 0) {
            alert('Completa todos los campos y agrega al menos un producto');
            return;
        }
        try {
            const resp = await fetch('http://localhost/backend-apiCrud/pedidos?url=pedidos', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(pedido)
            });
            const data = await resp.json();
            if (resp.ok) {
                alert('Pedido creado con éxito');
                window.location.href = 'listado-pedidos.html';
            } else {
                alert(data.message || 'Error al crear pedido');
            }
        } catch (error) {
            alert('Error al crear pedido');
        }
    });

    // Si hay parámetro id en la URL, cargar datos y mostrar botón actualizar
    const params = new URLSearchParams(window.location.search);
    if (params.has('id')) {
        const id = params.get('id');
        btnCreate.classList.add('d-none');
        btnUpdate.classList.remove('d-none');
        fetch(`http://localhost/backend-apiCrud/pedidos?url=pedidos&id=${id}`)
            .then(resp => resp.json())
            .then(pedido => {
                clienteSelect.value = pedido.id_cliente;
                document.getElementById('metodo-pago').value = pedido.metodo_pago;
                document.getElementById('descuento').value = pedido.descuento;
                document.getElementById('aumento').value = pedido.aumento;
                productos = Array.isArray(pedido.productos) ? pedido.productos.map(p => ({
                    id: p.id,
                    nombre: p.nombre,
                    precio: p.precio,
                    cantidad: p.cantidad,
                    subtotal: p.subtotal
                })) : [];
                renderProductos();
            });
        // Actualizar pedido
        btnUpdate.addEventListener('click', async function() {
            const pedido = {
                id: id,
                id_cliente: clienteSelect.value,
                metodo_pago: document.getElementById('metodo-pago').value,
                descuento: parseInt(document.getElementById('descuento').value) || 0,
                aumento: parseInt(document.getElementById('aumento').value) || 0,
                productos: productos.map(p => ({
                    id: parseInt(p.id),
                    nombre: p.nombre,
                    precio: p.precio,
                    cantidad: p.cantidad,
                    subtotal: p.subtotal
                }))
            };
            if (!pedido.id_cliente || !pedido.metodo_pago || pedido.productos.length === 0) {
                alert('Completa todos los campos y agrega al menos un producto');
                return;
            }
            try {
                const resp = await fetch('http://localhost/backend-apiCrud/pedidos?url=pedidos', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(pedido)
                });
                const data = await resp.json();
                if (resp.ok) {
                    alert('Pedido actualizado con éxito');
                    window.location.href = 'listado-pedidos.html';
                } else {
                    alert(data.message || 'Error al actualizar pedido');
                }
            } catch (error) {
                alert('Error al actualizar pedido');
            }
        });
    }
});
