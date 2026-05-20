<<<<<<< HEAD
from products.models import Producto, Dimensiones, Categoria, Usuario
=======
from products.models import Producto, Dimensiones, Categoria
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
from datetime import datetime
import json

with open('products.json') as archivo:
    productos = json.load(archivo)['products']

with open('categories.json') as archivo:
    categorias_json = json.load(archivo)

<<<<<<< HEAD
# Crear o reutilizar un usuario por defecto para los productos
usuario_por_defecto, creado = Usuario.objects.get_or_create(
    username='admin',
    defaults={'email': 'admin@example.com'}
)
if creado:
    usuario_por_defecto.set_password('admin123')
    usuario_por_defecto.save()

categorias = {}
for categoria in categorias_json:
    categoria_obj = Categoria.objects.filter(nombre=categoria['name']).first()
    if not categoria_obj:
        categoria_obj = Categoria.objects.create(nombre=categoria['name'], descripcion='')
    categorias[categoria['slug']] = categoria_obj.pk
=======
categorias = {}

for categoria in categorias_json:
    categorias[categoria['slug']] = Categoria.objects.get(nombre=categoria['name']).pk
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595

del categorias_json

for producto in productos:
    dimensiones = producto.get('dimensions')
    resenas = producto.get('reviews')
<<<<<<< HEAD
    imagen_principal = ''
    if producto.get('images'):
        imagen_principal = producto['images'][0]
    elif producto.get('thumbnail'):
        imagen_principal = producto['thumbnail']

    nuevo = Producto(
        usuario=usuario_por_defecto,
        titulo=producto['title'],
        descripcion=producto['description'],
        precio=producto['price'],
        descuento=producto.get('discountPercentage'),
        stock=producto['stock'],
        categoria_id=categorias[producto['category']],
        marca=producto.get('brand', ''),
        imagen=imagen_principal,
        dimensiones=Dimensiones.objects.create(
            ancho=dimensiones['width'],
            alto=dimensiones['height'],
            profundidad=dimensiones['depth'],
            peso=producto['weight']
        ) if dimensiones is not None else None,
        estado_disponibilidad=producto.get('availabilityStatus', ''),
        politica_devolucion=producto.get('returnPolicy', ''),
        cantidad_minima=producto.get('minimumOrderQuantity', 0),
        sku=producto['sku']
    )
    nuevo.save()

    for resena in resenas or []:
        nuevo.resenas.create(
            calificacion=resena['rating'],
            comentario=resena['comment'],
            fecha=datetime.fromisoformat(resena['date']),
            nombre_usuario=resena['reviewerName'],
            email_usuario=resena['reviewerEmail']
=======
    nuevo = Producto(
        titulo = producto['title'],
        descripcion = producto['description'],
        precio = producto['price'],
        descuento = producto.get('discountPercentage'),
        stock = producto['stock'],
        categoria_id = categorias[producto['category']],
        marca = producto.get('brand', ''),
        dimensiones = Dimensiones.objects.create(
            ancho = dimensiones['width'],
            alto = dimensiones['height'],
            profundidad = dimensiones['depth'],
            peso = producto['weight']
        ) if dimensiones is not None else None,
        estado_disponibilidad = producto.get('availabilityStatus', ''),
        politica_devolucion = producto.get('returnPolicy', ''),
        cantidad_minima = producto.get('minimumOrderQuantity', 0),
        sku = producto['sku']
    )
    nuevo.save()
    if resenas is None: break
    for resena in resenas:
        nuevo.resenas.create(
            calificacion = resena['rating'],
            comentario = resena['comment'],
            fecha = datetime.fromisoformat(resena['date']),
            nombre_usuario = resena['reviewerName'],
            email_usuario = resena['reviewerEmail']
>>>>>>> 759cc207f2d847e43061831f4eb6541d61c5f595
        )
